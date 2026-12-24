import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import createApp from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Budget } from '../src/models/Budget.js';
import { Transaction } from '../src/models/Transaction.js';

const app = createApp();
let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
}, 60000);

beforeEach(async () => {
  await Promise.all([Transaction.deleteMany({}), Budget.deleteMany({})]);
});

afterAll(async () => {
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Health & Meta endpoints', () => {
  it('returns API health status with INR currency', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.currency).toBe('INR');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('Transactions CRUD & Validation', () => {
  it('creates, reads, updates, and deletes a transaction', async () => {
    const createRes = await request(app).post('/api/transactions').send({
      title: 'BigBasket Groceries',
      amount: 2450,
      type: 'expense',
      category: 'Food',
      date: '2026-12-10',
      notes: 'Weekly supplies',
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.title).toBe('BigBasket Groceries');
    expect(createRes.body.data.amount).toBe(2450);

    const id = createRes.body.data._id;

    const getRes = await request(app).get(`/api/transactions/${id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data._id).toBe(id);

    const updateRes = await request(app).put(`/api/transactions/${id}`).send({
      amount: 2800,
      notes: 'Updated bill',
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.amount).toBe(2800);
    expect(updateRes.body.data.notes).toBe('Updated bill');

    const deleteRes = await request(app).delete(`/api/transactions/${id}`);
    expect(deleteRes.status).toBe(200);

    const missingRes = await request(app).get(`/api/transactions/${id}`);
    expect(missingRes.status).toBe(404);
  });

  it('rejects invalid payloads with 400 and field errors', async () => {
    const res = await request(app).post('/api/transactions').send({
      title: 'A',
      amount: -50,
      type: 'invalid',
      category: 'Unknown',
      date: 'not-a-date',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('rejects malformed ObjectId with 400', async () => {
    const res = await request(app).get('/api/transactions/not-a-valid-id');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects empty update body with 400', async () => {
    const created = await Transaction.create({
      title: 'Metro Pass',
      amount: 1000,
      type: 'expense',
      category: 'Transport',
      date: new Date('2026-12-05'),
    });

    const res = await request(app).put(`/api/transactions/${created._id}`).send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Filtering, Safe Search & Monthly Summary', () => {
  beforeEach(async () => {
    await Transaction.insertMany([
      {
        title: 'Monthly Salary',
        amount: 80000,
        type: 'income',
        category: 'Salary',
        date: new Date('2026-12-01'),
      },
      {
        title: 'Rent (Indiranagar)',
        amount: 18000,
        type: 'expense',
        category: 'Rent',
        date: new Date('2026-12-02'),
      },
      {
        title: 'Dinner',
        amount: 2000,
        type: 'expense',
        category: 'Food',
        date: new Date('2026-12-04'),
      },
      {
        title: 'Previous Month Expense',
        amount: 5000,
        type: 'expense',
        category: 'Food',
        date: new Date('2026-11-20'),
      },
    ]);
  });

  it('filters by month, type, category, and escapes regex characters in search', async () => {
    const monthRes = await request(app).get('/api/transactions?month=2026-12');
    expect(monthRes.status).toBe(200);
    expect(monthRes.body.count).toBe(3);

    const typeRes = await request(app).get('/api/transactions?month=2026-12&type=expense');
    expect(typeRes.body.count).toBe(2);

    const catRes = await request(app).get('/api/transactions?month=2026-12&category=Food');
    expect(catRes.body.count).toBe(1);
    expect(catRes.body.data[0].title).toBe('Dinner');

    // Special regex characters must not crash or match unintended rows
    const regexSearchRes = await request(app).get('/api/transactions?search=(Indiranagar)');
    expect(regexSearchRes.status).toBe(200);
    expect(regexSearchRes.body.count).toBe(1);
    expect(regexSearchRes.body.data[0].title).toBe('Rent (Indiranagar)');
  });

  it('computes accurate monthly summary and category breakdown', async () => {
    const res = await request(app).get('/api/transactions/summary?month=2026-12');
    expect(res.status).toBe(200);
    expect(res.body.data.totalIncome).toBe(80000);
    expect(res.body.data.totalExpense).toBe(20000);
    expect(res.body.data.netBalance).toBe(60000);
    expect(res.body.data.categoryBreakdown).toEqual([
      { category: 'Rent', total: 18000, count: 1, percentage: 90 },
      { category: 'Food', total: 2000, count: 1, percentage: 10 },
    ]);
  });

  it('returns 400 for invalid month query parameter', async () => {
    const res = await request(app).get('/api/transactions/summary?month=2026-13');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('Monthly Budgets & Alert Thresholds', () => {
  it('returns unset status when no budget is configured', async () => {
    const res = await request(app).get('/api/budgets/2026-12');
    expect(res.status).toBe(200);
    expect(res.body.data.limit).toBeNull();
    expect(res.body.data.alertStatus).toBe('unset');
  });

  it('computes safe, warning, and exceeded alert states accurately', async () => {
    await Transaction.create({
      title: 'December Rent',
      amount: 18000,
      type: 'expense',
      category: 'Rent',
      date: new Date('2026-12-03'),
    });

    // Safe: 18000 / 30000 = 60%
    const safeRes = await request(app).put('/api/budgets/2026-12').send({ limit: 30000 });
    expect(safeRes.status).toBe(200);
    expect(safeRes.body.data.alertStatus).toBe('safe');
    expect(safeRes.body.data.percentUsed).toBe(60);

    // Warning: 18000 / 20000 = 90%
    const warnRes = await request(app).put('/api/budgets/2026-12').send({ limit: 20000 });
    expect(warnRes.status).toBe(200);
    expect(warnRes.body.data.alertStatus).toBe('warning');
    expect(warnRes.body.data.remaining).toBe(2000);

    // Exceeded: 18000 / 15000 = 120%
    const overRes = await request(app).put('/api/budgets/2026-12').send({ limit: 15000 });
    expect(overRes.status).toBe(200);
    expect(overRes.body.data.alertStatus).toBe('exceeded');
    expect(overRes.body.data.remaining).toBe(-3000);
  });

  it('rejects invalid month param and non-positive limit', async () => {
    const badMonth = await request(app).put('/api/budgets/12-2026').send({ limit: 10000 });
    expect(badMonth.status).toBe(400);

    const badLimit = await request(app).put('/api/budgets/2026-12').send({ limit: 0 });
    expect(badLimit.status).toBe(400);
  });
});
