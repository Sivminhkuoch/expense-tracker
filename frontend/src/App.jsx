import { useEffect, useMemo, useState } from 'react';
import './App.css';
import {
  createTransaction,
  deleteTransaction,
  fetchBudget,
  fetchTransactions,
  saveBudgetApi,
  updateTransaction,
} from './utils/api';
import { exportTransactionsCsv } from './utils/exportCsv';

const EXPENSE_CATEGORIES = ['Food & Drink', 'Transport', 'Rent & Bills', 'Shopping', 'Skincare & Health', 'Entertainment', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Bonus', 'Other'];

const getCategoryClass = (cat) => {
  const map = {
    'Food & Drink': 'cat-food',
    Transport: 'cat-transport',
    'Rent & Bills': 'cat-rent',
    Shopping: 'cat-shopping',
    'Skincare & Health': 'cat-skincare',
    Entertainment: 'cat-entertainment',
  };
  return map[cat] || 'cat-other';
};

const getCurrentMonth = () => new Date().toISOString().slice(0, 7);
const getToday = () => new Date().toISOString().slice(0, 10);

const formatMoney = (val) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Icons = {
  Wallet: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
    </svg>
  ),
  Sparkles: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z" />
    </svg>
  ),
  ArrowUpRight: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7" /><path d="M7 7h10v10" />
    </svg>
  ),
  ArrowDownRight: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7 7 10 10" /><path d="M17 7v10H7" />
    </svg>
  ),
  Plus: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" /><path d="M12 5v14" />
    </svg>
  ),
  Download: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  ),
  Search: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  ),
  Edit: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  ),
  Trash: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  ),
  PieChart: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  ),
  List: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" x2="21" y1="6" y2="6" /><line x1="8" x2="21" y1="12" y2="12" />
      <line x1="8" x2="21" y1="18" y2="18" /><line x1="3" x2="3.01" y1="6" y2="6" />
      <line x1="3" x2="3.01" y1="12" y2="12" /><line x1="3" x2="3.01" y1="18" y2="18" />
    </svg>
  ),
  Alert: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  ),
};

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(300);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [viewMode, setViewMode] = useState('month');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);

  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('300');

  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getToday);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [txData, budgetData] = await Promise.all([
          fetchTransactions(),
          fetchBudget(),
        ]);
        setTransactions(txData.map((r) => ({ ...r, amount: Number(r.amount) })));
        setMonthlyBudget(Number(budgetData.monthly_budget));
        setBudgetInput(String(budgetData.monthly_budget));
        setApiError('');
      } catch (err) {
        setApiError(`Cannot reach API: ${err.message}. Check that php artisan serve is running.`);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    const valid = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!valid.includes(category)) setCategory(valid[0]);
  }, [type, category]);

  const selectedYear = selectedMonth.slice(0, 4);

  const periodTransactions = useMemo(() => {
    if (viewMode === 'all') return transactions;
    if (viewMode === 'year') {
      return transactions.filter((tx) => tx.tx_date.startsWith(selectedYear));
    }
    return transactions.filter((tx) => tx.tx_date.startsWith(selectedMonth));
  }, [transactions, viewMode, selectedMonth, selectedYear]);

  const { totalIncome, totalExpense, balance } = useMemo(
    () =>
      periodTransactions.reduce(
        (acc, tx) => {
          if (tx.type === 'income') acc.totalIncome += tx.amount;
          else acc.totalExpense += tx.amount;
          acc.balance = acc.totalIncome - acc.totalExpense;
          return acc;
        },
        { totalIncome: 0, totalExpense: 0, balance: 0 }
      ),
    [periodTransactions]
  );

  const categoryBreakdown = useMemo(() => {
    const map = {};
    for (const tx of periodTransactions) {
      if (tx.type !== 'expense') continue;
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [periodTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodTransactions
      .filter((tx) => (filterType === 'all' ? true : tx.type === filterType))
      .filter((tx) => (filterCategory === 'all' ? true : tx.category === filterCategory))
      .filter((tx) =>
        q ? tx.title.toLowerCase().includes(q) || (tx.note || '').toLowerCase().includes(q) : true
      )
      .sort((a, b) => new Date(b.tx_date) - new Date(a.tx_date));
  }, [periodTransactions, filterType, filterCategory, search]);

  const activeBudget = viewMode === 'year' ? monthlyBudget * 12 : monthlyBudget;
  const budgetPercent =
    activeBudget > 0 ? Math.min(100, Math.round((totalExpense / activeBudget) * 100)) : 0;
  const overBudget = viewMode !== 'all' && totalExpense > activeBudget;
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  const periodLabel =
    viewMode === 'all' ? 'All Time' : viewMode === 'year' ? selectedYear : selectedMonth;

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setType('expense');
    setCategory(EXPENSE_CATEGORIES[0]);
    setDate(getToday());
    setNote('');
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!title.trim()) return setFormError('Please enter what you spent or earned.');
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return setFormError('Please enter an amount greater than 0.');
    }

    const payload = {
      title: title.trim(),
      type,
      category,
      amount: numericAmount,
      tx_date: date,
      note: note.trim() || null,
    };

    try {
      setSaving(true);
      setFormError('');
      if (editingId) {
        const updated = await updateTransaction(editingId, payload);
        setTransactions((prev) =>
          prev.map((tx) =>
            tx.id === editingId ? { ...updated, amount: Number(updated.amount) } : tx
          )
        );
      } else {
        const created = await createTransaction(payload);
        setTransactions((prev) => [{ ...created, amount: Number(created.amount) }, ...prev]);
      }

      const txMonth = date.slice(0, 7);
      if (viewMode === 'month' && txMonth !== selectedMonth) {
        setSelectedMonth(txMonth);
      }
      resetForm();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(tx) {
    setEditingId(tx.id);
    setTitle(tx.title);
    setAmount(String(tx.amount));
    setType(tx.type);
    setCategory(tx.category);
    setDate(tx.tx_date);
    setNote(tx.note || '');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this entry?')) return;
    try {
      await deleteTransaction(id);
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleSaveBudget() {
    const val = parseFloat(budgetInput);
    if (Number.isNaN(val) || val < 0) return setEditingBudget(false);
    try {
      const res = await saveBudgetApi(val);
      setMonthlyBudget(Number(res.monthly_budget));
      setEditingBudget(false);
    } catch (err) {
      setApiError(err.message);
    }
  }

  const activeCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const allCategories = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-icon"><Icons.Wallet /></div>
          <div>
            <h1>My Money</h1>
            <p>Simple daily tracking so you always know where you stand</p>
          </div>
        </div>
        <div className="toolbar">
          <div className="tabs">
            {[
              { key: 'month', label: 'Month' },
              { key: 'year', label: `Year (${selectedYear})` },
              { key: 'all', label: 'All Time' },
            ].map((m) => (
              <button
                key={m.key}
                type="button"
                className={`tab ${viewMode === m.key ? 'active' : ''}`}
                onClick={() => setViewMode(m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>
          {viewMode !== 'all' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          )}
          <button
            type="button"
            className="btn btn-soft-teal"
            disabled={!periodTransactions.length}
            onClick={() =>
              exportTransactionsCsv(periodTransactions, `expenses-${periodLabel}.csv`)
            }
          >
            <Icons.Download />
            Save CSV
          </button>
        </div>
      </header>

      {apiError && (
        <div className="alert">
          <Icons.Alert />
          <span>{apiError}</span>
        </div>
      )}

      <section className="stats-grid">
        <div className="card stat-card balance">
          <div className="stat-top">
            <div>
              <p className="stat-label">Your Balance</p>
              <p className="stat-value text-white">{formatMoney(balance)}</p>
            </div>
            <div className="stat-icon balance"><Icons.Sparkles /></div>
          </div>
          <p className="stat-sub">
            {periodTransactions.length} entries &bull; You saved {savingsRate}%
          </p>
        </div>

        <div className="card stat-card">
          <div className="stat-top">
            <div>
              <p className="stat-label">Money In</p>
              <p className="stat-value text-green">{formatMoney(totalIncome)}</p>
            </div>
            <div className="stat-icon income"><Icons.ArrowUpRight /></div>
          </div>
          <p className="stat-sub">Showing {periodLabel}</p>
        </div>

        <div className="card stat-card">
          <div className="stat-top">
            <div>
              <p className="stat-label">Money Out</p>
              <p className={`stat-value ${overBudget ? 'text-red' : ''}`}>
                {formatMoney(totalExpense)}
              </p>
            </div>
            <div className="stat-icon expense"><Icons.ArrowDownRight /></div>
          </div>
          {viewMode !== 'all' && (
            <>
              <div className="progress-track">
                <div
                  className={`progress-fill ${overBudget ? 'over' : ''}`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
              {editingBudget ? (
                <div className="budget-inline">
                  <input
                    type="number"
                    min="0"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                  />
                  <button type="button" className="budget-link" onClick={handleSaveBudget}>
                    Save
                  </button>
                  <button
                    type="button"
                    className="budget-link"
                    style={{ color: '#64748b' }}
                    onClick={() => setEditingBudget(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <p className={`stat-sub ${overBudget ? 'text-red' : ''}`}>
                  {overBudget
                    ? `${formatMoney(totalExpense - activeBudget)} over goal`
                    : `${formatMoney(activeBudget - totalExpense)} left to spend`}{' '}
                  &bull;{' '}
                  <button
                    type="button"
                    className="budget-link"
                    onClick={() => {
                      setBudgetInput(String(monthlyBudget));
                      setEditingBudget(true);
                    }}
                  >
                    Goal: {formatMoney(activeBudget)}
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </section>

      <div className="content-grid">
        <form className="card" onSubmit={handleSubmit}>
          <div className="card-head">
            <h2>
              <Icons.Plus />
              {editingId ? 'Update Entry' : 'Add Today’s Entry'}
            </h2>
            {editingId && (
              <button type="button" className="icon-btn edit" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
          <div className="form-grid">
            <div className="field">
              <label>What was it for?</label>
              <input
                type="text"
                placeholder="e.g., Iced Latte, Room Rent"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field">
              <label>How much? (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Money in or out?</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="expense">Expense (Out)</option>
                <option value="income">Income (In)</option>
              </select>
            </div>
            <div className="field">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label>Quick note (optional)</label>
              <input
                type="text"
                placeholder="Anything to remember"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
          <div className="form-footer">
            <span className="error-msg">{formError}</span>
            <button
              type="submit"
              className={`btn ${type === 'income' ? 'btn-success' : 'btn-primary'}`}
              disabled={saving}
            >
              <Icons.Plus />
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>

        <aside className="card">
          <div className="card-head">
            <h2>
              <Icons.PieChart />
              Where Your Money Went
            </h2>
            <span className="count-badge">{periodLabel}</span>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p className="empty" style={{ padding: '28px 0' }}>
              No spending logged yet for {periodLabel}.
            </p>
          ) : (
            <ul className="breakdown-list">
              {categoryBreakdown.map(([cat, sum]) => {
                const pct = totalExpense > 0 ? Math.round((sum / totalExpense) * 100) : 0;
                return (
                  <li key={cat}>
                    <div className="breakdown-row">
                      <span>{cat}</span>
                      <span>{formatMoney(sum)} ({pct}%)</span>
                    </div>
                    <div className="progress-track" style={{ marginTop: 0 }}>
                      <div
                        className={`progress-fill ${getCategoryClass(cat)}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>

      <section className="card table-card">
        <div className="table-header">
          <h2>
            <Icons.List />
            Your Activity
            <span className="count-badge">{filteredTransactions.length}</span>
          </h2>
          <div className="toolbar">
            <div className="search-box">
              <Icons.Search />
              <input
                type="text"
                placeholder="Find an entry..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <div className="tabs">
              {['all', 'income', 'expense'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`tab ${
                    filterType === tab
                      ? tab === 'income'
                        ? 'active-in'
                        : tab === 'expense'
                        ? 'active-out'
                        : 'active'
                      : ''
                  }`}
                  onClick={() => setFilterType(tab)}
                >
                  {tab === 'all' ? 'All' : tab === 'income' ? 'In' : 'Out'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <p className="empty">Loading your activity...</p>
          ) : filteredTransactions.length === 0 ? (
            <p className="empty">No entries found for {periodLabel}. Add your first one above.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Flow</th>
                  <th className="right">Amount</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="nowrap tabular" style={{ color: '#64748b' }}>{formatDate(tx.tx_date)}</td>
                    <td>
                      <p className="tx-title">{tx.title}</p>
                      {tx.note && <p className="tx-note">{tx.note}</p>}
                    </td>
                    <td>
                      <span className={`pill ${getCategoryClass(tx.category)}`}>
                        {tx.category}
                      </span>
                    </td>
                    <td>
                      <span className={`pill ${tx.type}`}>
                        {tx.type === 'income' ? 'Money In' : 'Money Out'}
                      </span>
                    </td>
                    <td
                      className={`right nowrap tabular ${tx.type === 'income' ? 'text-green' : 'text-red'}`}
                      style={{ fontWeight: 700 }}
                    >
                      {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
                    </td>
                    <td className="right nowrap">
                      <div className="actions">
                        <button type="button" className="icon-btn edit" onClick={() => handleEdit(tx)}>
                          <Icons.Edit /> Edit
                        </button>
                        <button type="button" className="icon-btn delete" onClick={() => handleDelete(tx.id)}>
                          <Icons.Trash /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}