import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  createTransaction,
  deleteTransaction,
  getBudget,
  getMonthlySummary,
  getTransactions,
  updateTransaction,
  upsertBudget,
} from './api/client';
import BudgetCard from './components/BudgetCard';
import CategoryBreakdown from './components/CategoryBreakdown';
import ConfirmModal from './components/ConfirmModal';
import Navbar from './components/Navbar';
import SummaryCards from './components/SummaryCards';
import Toast from './components/Toast';
import TransactionFilters from './components/TransactionFilters';
import TransactionList from './components/TransactionList';
import TransactionModal from './components/TransactionModal';
import { formatMonthLabel, getCurrentMonth, shiftMonth } from './utils/format';

export default function App() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingTx, setSavingTx] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [deletingTx, setDeletingTx] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(id);
  }, [search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [txRes, summaryRes, budgetRes] = await Promise.all([
        getTransactions({
          month,
          type: typeFilter,
          category: categoryFilter,
          search: debouncedSearch,
        }),
        getMonthlySummary(month),
        getBudget(month),
      ]);
      setTransactions(txRes.data || []);
      setSummary(summaryRes.data || null);
      setBudget(budgetRes.data || null);
    } catch (err) {
      setError(err.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, [month, typeFilter, categoryFilter, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreate = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const handleSaveTransaction = async (payload) => {
    setSavingTx(true);
    try {
      if (editingTx) {
        await updateTransaction(editingTx._id, payload);
        showToast('Entry updated.');
      } else {
        await createTransaction(payload);
        showToast('Entry added to ledger.');
      }
      setModalOpen(false);
      setEditingTx(null);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not save entry.', 'error');
    } finally {
      setSavingTx(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingTx(true);
    try {
      await deleteTransaction(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Entry deleted.');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not delete entry.', 'error');
    } finally {
      setDeletingTx(false);
    }
  };

  const handleSaveBudget = async (limit) => {
    setSavingBudget(true);
    try {
      const res = await upsertBudget(month, limit);
      setBudget(res.data || null);
      showToast('Monthly budget updated.');
      return true;
    } catch (err) {
      showToast(err.message || 'Could not save budget.', 'error');
      return false;
    } finally {
      setSavingBudget(false);
    }
  };

  const hasActiveFilters =
    search.trim().length > 0 || typeFilter !== 'all' || categoryFilter !== 'all';

  const handleClearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="app-shell">
      <Navbar
        month={month}
        onPrevMonth={() => setMonth((m) => shiftMonth(m, -1))}
        onNextMonth={() => setMonth((m) => shiftMonth(m, 1))}
        onAddClick={handleOpenCreate}
      />

      <main className="main">
        <div className="container">
          <div className="page-header animate-in">
            <div>
              <h2 className="page-title">Financial Overview</h2>
              <p className="page-subtitle">
                Income, spending, and budget tracking for {formatMonthLabel(month)}
              </p>
            </div>
          </div>

          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
                <RefreshCw size={13} />
                Retry
              </button>
            </div>
          )}

          <SummaryCards summary={summary} loading={loading && !summary} />

          <section className="insights-grid" aria-label="Budget and category insights">
            <BudgetCard budget={budget} onSaveBudget={handleSaveBudget} saving={savingBudget} />
            <CategoryBreakdown breakdown={summary?.categoryBreakdown || []} />
          </section>

          <section className="card animate-in delay-4" aria-label="Transactions ledger">
            <div className="card-header">
              <h2 className="card-title">Transactions Ledger</h2>
              <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }} className="tabular">
                {transactions.length} {transactions.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            <TransactionFilters
              search={search}
              onSearchChange={setSearch}
              type={typeFilter}
              onTypeChange={setTypeFilter}
              category={categoryFilter}
              onCategoryChange={setCategoryFilter}
            />

            <TransactionList
              transactions={transactions}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onEdit={handleOpenEdit}
              onDelete={setDeleteTarget}
              onAddClick={handleOpenCreate}
              onClearFilters={handleClearFilters}
            />
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          SpendWise · Built with MongoDB, Express, React &amp; Node.js · All amounts in INR (₹)
        </div>
      </footer>

      <TransactionModal
        open={modalOpen}
        initialData={editingTx}
        defaultMonth={month}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
        saving={savingTx}
      />

      <ConfirmModal
        transaction={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        deleting={deletingTx}
      />

      <Toast toast={toast} />
    </div>
  );
}
