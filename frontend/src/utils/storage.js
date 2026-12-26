const STORAGE_KEY = 'expense_tracker_pro_v1';
const BUDGET_KEY = 'expense_tracker_budget_pro_v1';

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTransactions(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBudget() {
  try {
    const raw = localStorage.getItem(BUDGET_KEY);
    return raw ? Number(raw) : 300;
  } catch {
    return 300;
  }
}

export function saveBudget(amount) {
  try {
    localStorage.setItem(BUDGET_KEY, String(amount));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportTransactionsCsv(list, filename) {
  if (!list.length) return;
  const rows = [
    ['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'],
    ...list.map((t) => [
      t.date,
      `"${String(t.title).replace(/"/g, '""')}"`,
      t.type,
      t.category,
      Number(t.amount).toFixed(2),
      `"${String(t.note || '').replace(/"/g, '""')}"`,
    ]),
  ];
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportJsonBackup(transactions, monthlyBudget) {
  const payload = { version: 1, exportedAt: new Date().toISOString(), monthlyBudget, transactions };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expense-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}