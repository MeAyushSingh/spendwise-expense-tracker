export const TRANSACTION_TYPES = ['income', 'expense'];

export const CATEGORIES = [
  'Food',
  'Transport',
  'Rent',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Salary',
  'Freelance',
  'Investment',
  'Other',
];

export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Returns the UTC start (inclusive) and end (exclusive) dates for a YYYY-MM string.
 */
export function getMonthDateRange(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  return { start, end };
}

/**
 * Returns the current UTC month formatted as YYYY-MM.
 */
export function getCurrentMonth() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Escapes special regex characters so user search strings cannot inject regex syntax.
 */
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Computes alert status for a monthly budget given spent amount and optional limit.
 */
export function computeBudgetStats(month, limit, totalSpent) {
  const spent = Number(totalSpent.toFixed(2));
  if (limit === null || limit === undefined) {
    return {
      month,
      limit: null,
      totalSpent: spent,
      remaining: null,
      percentUsed: 0,
      alertStatus: 'unset',
    };
  }

  const numericLimit = Number(limit.toFixed(2));
  const remaining = Number((numericLimit - spent).toFixed(2));
  const percentUsed = Number(((spent / numericLimit) * 100).toFixed(1));

  let alertStatus = 'safe';
  if (percentUsed >= 100) {
    alertStatus = 'exceeded';
  } else if (percentUsed >= 80) {
    alertStatus = 'warning';
  }

  return {
    month,
    limit: numericLimit,
    totalSpent: spent,
    remaining,
    percentUsed,
    alertStatus,
  };
}
