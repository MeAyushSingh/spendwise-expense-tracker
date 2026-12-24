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

export const CATEGORY_COLORS = {
  Food: '#1F5F4A',
  Transport: '#3B6E8C',
  Rent: '#6E5075',
  Shopping: '#B8731A',
  Bills: '#52606D',
  Health: '#2E7D6B',
  Entertainment: '#9E3A32',
  Salary: '#1B5E3F',
  Freelance: '#3A7D5C',
  Investment: '#4A6FA5',
  Other: '#7C7A74',
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatINR(amount = 0) {
  return inrFormatter.format(Number(amount) || 0);
}

export function getCurrentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftMonth(monthStr, delta) {
  const [year, month] = monthStr.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toInputDate(dateStr) {
  if (!dateStr) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }
  return new Date(dateStr).toISOString().slice(0, 10);
}
