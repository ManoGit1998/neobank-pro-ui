import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import SkeletonRows from '../../components/SkeletonRows';
import { loansApi } from '../../api/loans';
import { useToast } from '../../context/ToastContext';
import { formatMoney, formatDate, extractErrorMessage } from '../../utils/format';

export default function PendingLoans() {
  const { showToast } = useToast();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioningRef, setActioningRef] = useState(null);
  const [rejectModalRef, setRejectModalRef] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await loansApi.getPending();
      setLoans(data.data.content);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { load(); }, [load]);

  async function handleApprove(ref) {
    setActioningRef(ref);
    try {
      await loansApi.approve(ref);
      showToast('Loan approved', 'success');
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setActioningRef(null);
    }
  }

  async function handleReject(e) {
    e.preventDefault();
    setActioningRef(rejectModalRef);
    try {
      await loansApi.reject(rejectModalRef, { reason: rejectReason });
      showToast('Loan rejected', 'success');
      setRejectModalRef(null);
      setRejectReason('');
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setActioningRef(null);
    }
  }

  return (
    <>
      <PageHeader title="Review loan applications" subtitle="Oldest applications appear first — first in, first reviewed" />

      <div className="page-body">
        <div className="card card-padded">
          {loading ? (
            <SkeletonRows rows={3} height={56} />
          ) : loans.length === 0 ? (
            <EmptyState title="No applications pending review" subtitle="New applications will appear here" />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Applicant</th>
                  <th>Type</th>
                  <th>Principal</th>
                  <th>Tenure</th>
                  <th>Applied</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.applicationRef}>
                    <td><span className="copy-chip">{loan.applicationRef.slice(0, 8)}…</span></td>
                    <td className="muted" style={{ fontSize: 12 }}>{loan.applicantUuid.slice(0, 8)}…</td>
                    <td>{loan.loanType}</td>
                    <td className="mono-num">{formatMoney(loan.principalAmount)}</td>
                    <td className="muted">{loan.tenureMonths} mo</td>
                    <td className="muted" style={{ fontSize: 12 }}>{formatDate(loan.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setRejectModalRef(loan.applicationRef)}
                          disabled={actioningRef === loan.applicationRef}
                        >
                          Reject
                        </button>
                        <button
                          className="btn btn-accent btn-sm"
                          onClick={() => handleApprove(loan.applicationRef)}
                          disabled={actioningRef === loan.applicationRef}
                        >
                          {actioningRef === loan.applicationRef ? <span className="spinner" /> : 'Approve'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {rejectModalRef && (
        <div className="modal-backdrop" onClick={() => setRejectModalRef(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Reject application</div>
            <div className="modal-sub">A reason is required and will be visible to the applicant</div>

            <form onSubmit={handleReject}>
              <div className="field">
                <label className="field-label">Reason</label>
                <input
                  className="input" autoFocus required
                  placeholder="e.g. Insufficient income documentation"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setRejectModalRef(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger" disabled={actioningRef === rejectModalRef}>
                  {actioningRef === rejectModalRef ? <span className="spinner spinner-dark" /> : 'Confirm rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
