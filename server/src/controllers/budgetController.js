import { Budget } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { computeBudgetStats, getMonthDateRange } from '../utils/helpers.js';

async function getMonthlyExpenseTotal(month) {
  const { start, end } = getMonthDateRange(month);
  const result = await Transaction.aggregate([
    { $match: { date: { $gte: start, $lt: end }, type: 'expense' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function getBudgetByMonth(req, res, next) {
  try {
    const { month } = req.params;
    const [budget, totalSpent] = await Promise.all([
      Budget.findOne({ month }).lean(),
      getMonthlyExpenseTotal(month),
    ]);

    return res.json({
      success: true,
      data: computeBudgetStats(month, budget ? budget.limit : null, totalSpent),
    });
  } catch (err) {
    return next(err);
  }
}

export async function upsertBudget(req, res, next) {
  try {
    const { month } = req.params;
    const { limit } = req.validatedBody;

    const [budget, totalSpent] = await Promise.all([
      Budget.findOneAndUpdate(
        { month },
        { $set: { month, limit } },
        { new: true, upsert: true, runValidators: true }
      ).lean(),
      getMonthlyExpenseTotal(month),
    ]);

    return res.json({
      success: true,
      message: 'Monthly budget saved successfully',
      data: computeBudgetStats(month, budget.limit, totalSpent),
    });
  } catch (err) {
    return next(err);
  }
}
