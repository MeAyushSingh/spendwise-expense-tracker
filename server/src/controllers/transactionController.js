import { Transaction } from '../models/Transaction.js';
import {
  CATEGORIES,
  MONTH_REGEX,
  TRANSACTION_TYPES,
  escapeRegex,
  getCurrentMonth,
  getMonthDateRange,
} from '../utils/helpers.js';

export async function getTransactions(req, res, next) {
  try {
    const { month, type, category, search } = req.query;
    const filter = {};

    if (month) {
      if (!MONTH_REGEX.test(month)) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter "month" must be in YYYY-MM format',
        });
      }
      const { start, end } = getMonthDateRange(month);
      filter.date = { $gte: start, $lt: end };
    }

    if (type && type !== 'all') {
      if (!TRANSACTION_TYPES.includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter "type" must be income, expense, or all',
        });
      }
      filter.type = type;
    }

    if (category && category !== 'all') {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category filter',
        });
      }
      filter.category = category;
    }

    if (search && search.trim().length > 0) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: safePattern }, { notes: safePattern }];
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).lean();

    return res.json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getTransactionById(req, res, next) {
  try {
    const transaction = await Transaction.findById(req.params.id).lean();
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }
    return res.json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createTransaction(req, res, next) {
  try {
    const payload = {
      title: req.validatedBody.title,
      amount: req.validatedBody.amount,
      type: req.validatedBody.type,
      category: req.validatedBody.category,
      date: new Date(req.validatedBody.date),
      notes: req.validatedBody.notes ?? '',
    };

    const transaction = await Transaction.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateTransaction(req, res, next) {
  try {
    const updates = { ...req.validatedBody };
    if (updates.date) {
      updates.date = new Date(updates.date);
    }

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id).lean();
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.json({
      success: true,
      message: 'Transaction deleted successfully',
      data: { id: transaction._id },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMonthlySummary(req, res, next) {
  try {
    const month = req.query.month || getCurrentMonth();
    if (!MONTH_REGEX.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter "month" must be in YYYY-MM format',
      });
    }

    const { start, end } = getMonthDateRange(month);

    const [totalsResult, categoryBreakdown] = await Promise.all([
      Transaction.aggregate([
        { $match: { date: { $gte: start, $lt: end } } },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { date: { $gte: start, $lt: end }, type: 'expense' } },
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    let transactionCount = 0;

    for (const row of totalsResult) {
      if (row._id === 'income') totalIncome = row.total;
      if (row._id === 'expense') totalExpense = row.total;
      transactionCount += row.count;
    }

    const formattedBreakdown = categoryBreakdown.map((item) => ({
      category: item._id,
      total: Number(item.total.toFixed(2)),
      count: item.count,
      percentage:
        totalExpense > 0 ? Number(((item.total / totalExpense) * 100).toFixed(1)) : 0,
    }));

    return res.json({
      success: true,
      data: {
        month,
        currency: 'INR',
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpense: Number(totalExpense.toFixed(2)),
        netBalance: Number((totalIncome - totalExpense).toFixed(2)),
        transactionCount,
        categoryBreakdown: formattedBreakdown,
      },
    });
  } catch (err) {
    return next(err);
  }
}
