import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import SkeletonRows from '../../components/SkeletonRows';
import { accountsApi } from '../../api/accounts';
import { useToast } from '../../context/ToastContext';
import { formatMoney, maskAccountNumber, formatDate, extractErrorMessage } from '../../utils/format';

export default function AllAccounts() {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState(null);
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalPages: 1, last: true });

  const load = useCallback(async (pageNum = 0) => {
    setLoading(true);
    try {
      const { data } = await accountsApi.getAll(pageNum, 15);
      setAccounts(data.data.content);
      setPageInfo({ totalPages: data.data.totalPages, last: data.data.last });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { load(page); }, [page, load]);

  async function handleStatusToggle(account) {
    const newStatus = account.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
    const reason = newStatus === 'FROZEN' ? 'Frozen by manager via admin panel' : undefined;
    setActioningId(account.id);
    try {
      await accountsApi.updateStatus(account.id, { status: newStatus, reason });
      showToast(`Account ${newStatus.toLowerCase()}`, 'success');
      load(page);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setActioningId(null);
    }
  }

  return (
    <>
      <PageHeader title="All accounts" subtitle="View and manage every account in the system" />

      <div className="page-body">
        <div className="card card-padded">
          {loading ? (
            <SkeletonRows rows={5} height={52} />
          ) : accounts.length === 0 ? (
            <EmptyState title="No accounts found" subtitle="Accounts opened by customers will appear here" />
          ) : (
            <>
              <table className="table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Owner UUID</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Balance</th>
                    <th>Opened</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((acc) => (
                    <tr key={acc.id}>
                      <td><span className="copy-chip">{maskAccountNumber(acc.accountNumber)}</span></td>
                      <td className="muted" style={{ fontSize: 12 }}>{acc.userUuid.slice(0, 12)}…</td>
                      <td className="muted">{acc.accountType}</td>
                      <td><StatusBadge status={acc.status} /></td>
                      <td style={{ textAlign: 'right' }} className="mono-num">
                        {formatMoney(acc.balance, acc.currency)}
                      </td>
                      <td className="muted" style={{ fontSize: 12 }}>{formatDate(acc.createdAt)}</td>
                      <td style={{ textAlign: 'right' }}>
                        {acc.status !== 'CLOSED' && (
                          <button
                            className={`btn btn-sm ${acc.status === 'ACTIVE' ? 'btn-danger' : 'btn-secondary'}`}
                            disabled={actioningId === acc.id}
                            onClick={() => handleStatusToggle(acc)}
                          >
                            {actioningId === acc.id
                              ? <span className="spinner spinner-dark" />
                              : acc.status === 'ACTIVE' ? 'Freeze' : 'Activate'
                            }
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
                <span className="muted" style={{ fontSize: 12 }}>Page {page + 1} of {pageInfo.totalPages}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Previous</button>
                  <button className="btn btn-secondary btn-sm" disabled={pageInfo.last} onClick={() => setPage((p) => p + 1)}>Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
