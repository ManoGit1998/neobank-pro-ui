import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import SkeletonRows from '../components/SkeletonRows';
import { transactionsApi } from '../api/transactions';
import { useToast } from '../context/ToastContext';
import { formatMoney, formatDate, maskAccountNumber, extractErrorMessage } from '../utils/format';

export default function TransactionHistory() {
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState({ totalPages: 1, last: true });

  const loadPage = useCallback(async (pageNum) => {
    setLoading(true);
    try {
      const { data } = await transactionsApi.getMine(pageNum, 10);
      setTransactions(data.data.content);
      setPageInfo({ totalPages: data.data.totalPages, last: data.data.last });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadPage(page);
  }, [page, loadPage]);

  return (
    <>
      <PageHeader title="Transaction history" subtitle="Every transfer, deposit, and withdrawal on your accounts" />

      <div className="page-body">
        <div className="card card-padded">
          {loading ? (
            <SkeletonRows rows={5} height={48} />
          ) : transactions.length === 0 ? (
            <EmptyState title="No transactions yet" subtitle="Your transfer history will show up here" />
          ) : (
            <>
              <table className="table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>From → To</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.transactionRef}>
                      <td><span className="copy-chip">{t.transactionRef.slice(0, 8)}…</span></td>
                      <td className="muted" style={{ fontSize: 12 }}>
                        {maskAccountNumber(t.fromAccount)} → {maskAccountNumber(t.toAccount)}
                      </td>
                      <td className="muted">{t.type}</td>
                      <td><StatusBadge status={t.status} /></td>
                      <td className="muted" style={{ fontSize: 12 }}>{formatDate(t.createdAt)}</td>
                      <td style={{ textAlign: 'right' }} className="mono-num">{formatMoney(t.amount, t.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
                <span className="muted" style={{ fontSize: 12 }}>Page {page + 1} of {pageInfo.totalPages}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </button>
                  <button className="btn btn-secondary btn-sm" disabled={pageInfo.last} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
