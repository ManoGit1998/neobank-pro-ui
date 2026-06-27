import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import SkeletonRows from '../components/SkeletonRows';
import { accountsApi } from '../api/accounts';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { formatMoney, maskAccountNumber, extractErrorMessage } from '../utils/format';

const ACCOUNT_TYPES = [
  { value: 'SAVINGS', label: 'Savings' },
  { value: 'CURRENT', label: 'Current' },
  { value: 'SALARY', label: 'Salary' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newAccountType, setNewAccountType] = useState('SAVINGS');

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await accountsApi.getMine();
      setAccounts(data.data);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  async function handleCreateAccount(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await accountsApi.create({ accountType: newAccountType, currency: 'INR' });
      showToast('Account created', 'success');
      setShowCreateModal(false);
      loadAccounts();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  }

  const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.firstName}`}
        subtitle="Here's where things stand across your accounts"
        action={
          <button className="btn btn-accent" onClick={() => setShowCreateModal(true)}>
            <i className="ti ti-plus" aria-hidden="true" /> New account
          </button>
        }
      />

      <div className="page-body">
        <div className="grid grid-3" style={{ marginBottom: 24 }}>
          <div className="card card-padded">
            <div className="eyebrow">Total balance</div>
            <div className="balance-figure" style={{ marginTop: 8 }}>
              {loading ? <div className="skeleton" style={{ width: 140, height: 32 }} /> : formatMoney(totalBalance)}
            </div>
          </div>
          <div className="card card-padded">
            <div className="eyebrow">Active accounts</div>
            <div className="balance-figure" style={{ marginTop: 8 }}>
              {loading ? <div className="skeleton" style={{ width: 60, height: 32 }} /> : accounts.filter(a => a.status === 'ACTIVE').length}
            </div>
          </div>
          <div className="card card-padded">
            <div className="eyebrow">Account holder</div>
            <div className="balance-figure-sm" style={{ marginTop: 11 }}>{user?.firstName} {user?.lastName}</div>
          </div>
        </div>

        <div className="card card-padded">
          <div className="card-header">
            <div>
              <div className="card-title">Your accounts</div>
              <div className="card-subtitle">Tap a row to view details</div>
            </div>
          </div>

          {loading ? (
            <SkeletonRows rows={3} height={52} />
          ) : accounts.length === 0 ? (
            <EmptyState
              title="No accounts yet"
              subtitle="Open your first account to start banking with NeoBank"
              action={
                <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
                  Open an account
                </button>
              }
            />
          ) : (
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.id} onClick={() => navigate(`/accounts/${acc.id}`)}>
                    <td>
                      <span className="copy-chip">{maskAccountNumber(acc.accountNumber)}</span>
                    </td>
                    <td className="muted">{acc.accountType}</td>
                    <td><StatusBadge status={acc.status} /></td>
                    <td style={{ textAlign: 'right' }} className="mono-num">
                      {formatMoney(acc.balance, acc.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Open a new account</div>
            <div className="modal-sub">Choose the account type that fits your needs</div>

            <form onSubmit={handleCreateAccount}>
              <div className="field">
                <label className="field-label">Account type</label>
                <select className="select" value={newAccountType} onChange={(e) => setNewAccountType(e.target.value)}>
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent" disabled={creating}>
                  {creating ? <span className="spinner" /> : 'Create account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
