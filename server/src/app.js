import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import budgetRoutes from './routes/budgetRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import { CATEGORIES } from './utils/helpers.js';

export function createApp() {
  const app = express();

  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      service: 'spendwise-api',
      currency: 'INR',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/meta', (req, res) => {
    res.json({
      success: true,
      data: {
        currency: 'INR',
        symbol: '₹',
        categories: CATEGORIES,
      },
    });
  });

  app.use('/api/transactions', transactionRoutes);
  app.use('/api/budgets', budgetRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
