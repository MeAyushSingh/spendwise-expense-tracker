const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, config);
  } catch {
    throw new Error('Unable to reach the server. Please verify the API is running.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.errors = data?.errors || [];
    throw err;
  }

  return data;
}

export function getTransactions({ month, type, category, search } = {}) {
  const params = new URLSearchParams();
  if (month) params.set('month', month);
  if (type && type !== 'all') params.set('type', type);
  if (category && category !== 'all') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(`/transactions${query ? `?${query}` : ''}`);
}

export function createTransaction(payload) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTransaction(id, payload) {
  return request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, {
    method: 'DELETE',
  });
}

export function getMonthlySummary(month) {
  return request(`/transactions/summary?month=${encodeURIComponent(month)}`);
}

export function getBudget(month) {
  return request(`/budgets/${encodeURIComponent(month)}`);
}

export function upsertBudget(month, limit) {
  return request(`/budgets/${encodeURIComponent(month)}`, {
    method: 'PUT',
    body: JSON.stringify({ limit }),
  });
}
