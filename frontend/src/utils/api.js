const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed (${res.status})`);
  }

  return res.json();
}

export const fetchTransactions = () => request('/transactions');

export const createTransaction = (payload) =>
  request('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateTransaction = (id, payload) =>
  request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteTransaction = (id) =>
  request(`/transactions/${id}`, { method: 'DELETE' });

export const fetchBudget = () => request('/budget');

export const saveBudgetApi = (monthly_budget) =>
  request('/budget', {
    method: 'PUT',
    body: JSON.stringify({ monthly_budget }),
  });