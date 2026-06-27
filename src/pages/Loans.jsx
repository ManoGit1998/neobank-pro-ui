import { useState, useEffect, useCallback, useMemo } from 'react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import SkeletonRows from '../components/SkeletonRows';
import { accountsApi } from '../api/accounts';
import { loansApi } from '../api/loans';
import { useToast } from '../context/ToastContext';
import { formatMoney, formatDate, maskAccountNumber, extractErrorMessage } from '../utils/format';

const LOAN_TYPES = [
  { value: 'PERSONAL', label: 'Personal', rate: 12.5 },
  { value: 'HOME', label: 'Home', rate: 8.5 },
  { value: 'VEHICLE', label: 'Vehicle', rate: 9.5 },
  { value: 'EDUCATION', label: 'Education', rate: 7.5 },
];

// Mirrors EmiCalculator.java's reducing-balance formula, purely for an
// instant client-side preview as the user types — the backend recalculates
// authoritatively on submit, this is never trusted as the source of truth.
function previewEmi(principal, annualRatePercent, months) {
  if (!principal || !months) return 0;
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

export default function Loans() {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loanType, setLoanType] = useState('PERSONAL');
  const [principal, setPrincipal] = useState('');
  const [tenure, setTenure] = useState('12');
  const [disbursementAccount, setDisbursementAccount] = useState('');

  const loadApplications = useCallback(async () => {
    setLoadingApps(true);
    try {
      const { data } = await loansApi.getMine();
      setApplications(data.data.content);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoadingApps(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadApplications();
    accountsApi.getMine()
      .then(({ data }) => setAccounts(data.data.filter((a) => a.status === 'ACTIVE')))
      .catch(() => {});
  }, [loadApplications]);

  const selectedType = LOAN_TYPES.find((t) => t.value === loanType);
  const emiPreview = useMemo(
    () => previewEmi(Number(principal) || 0, selectedType.rate, Number(tenure) || 0),
    [principal, tenure, selectedType]
  );

  async function handleApply(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await loansApi.apply({
        loanType,
        principalAmount: Number(principal),
        tenureMonths: Number(tenure),
        disbursementAccount,
      });
      showToast('Loan application submitted', 'success');
      setShowApplyModal(false);
      setPrincipal('');
      setTenure('12');
      setDisbursementAccount('');
      loadApplications();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDisburse(ref) {
    try {
      await loansApi.disburse(ref);
      showToast('Loan disbursed', 'success');
      loadApplications();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  }

  return (
    <>
      <PageHeader
        title="Loans"
        subtitle="Apply for a loan and track its approval status"
        action={
          <button className="btn btn-accent" onClick={() => setShowApplyModal(true)}>
            <i className="ti ti-plus" aria-hidden="true" /> Apply for a loan
          </button>
        }
      />

      <div className="page-body">
        <div className="card card-padded">
          {loadingApps ? (
            <SkeletonRows rows={3} height={56} />
          ) : applications.length === 0 ? (
            <EmptyState
              title="No loan applications"
              subtitle="Apply for a personal, home, vehicle, or education loan"
              action={<button className="btn btn-primary btn-sm" onClick={() => setShowApplyModal(true)}>Apply now</button>}
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Type</th>
                  <th>Principal</th>
                  <th>EMI / month</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {applications.map((loan) => (
                  <tr key={loan.applicationRef}>
                    <td><span className="copy-chip">{loan.applicationRef.slice(0, 8)}…</span></td>
                    <td className="muted">{loan.loanType}</td>
                    <td className="mono-num">{formatMoney(loan.principalAmount)}</td>
                    <td className="mono-num">{formatMoney(loan.emiAmount)}</td>
                    <td><StatusBadge status={loan.status} /></td>
                    <td className="muted" style={{ fontSize: 12 }}>{formatDate(loan.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {loan.status === 'APPROVED' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleDisburse(loan.applicationRef)}>
                          Disburse
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showApplyModal && (
        <div className="modal-backdrop" onClick={() => setShowApplyModal(false)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Apply for a loan</div>
            <div className="modal-sub">We'll calculate your EMI instantly</div>

            <form onSubmit={handleApply}>
              <div className="field">
                <label className="field-label">Loan type</label>
                <select className="select" value={loanType} onChange={(e) => setLoanType(e.target.value)}>
                  {LOAN_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label} — {t.rate}% p.a.</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-2">
                <div className="field">
                  <label className="field-label">Principal amount</label>
                  <div className="input-prefix-wrap">
                    <span className="input-prefix">₹</span>
                    <input
                      type="number" min="1000" step="100" className="input"
                      value={principal} onChange={(e) => setPrincipal(e.target.value)} required
                    />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">Tenure (months)</label>
                  <input
                    type="number" min="1" max="360" className="input"
                    value={tenure} onChange={(e) => setTenure(e.target.value)} required
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label">Disbursement account</label>
                <select className="select" value={disbursementAccount} onChange={(e) => setDisbursementAccount(e.target.value)} required>
                  <option value="" disabled>Select an account</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.accountNumber}>{maskAccountNumber(a.accountNumber)} — {a.accountType}</option>
                  ))}
                </select>
              </div>

              {Number(principal) > 0 && (
                <div style={{ background: 'var(--amber-50)', borderRadius: 10, padding: '12px 14px', marginBottom: 16 }}>
                  <div className="eyebrow" style={{ color: 'var(--amber-700)' }}>Estimated EMI</div>
                  <div className="balance-figure-sm" style={{ marginTop: 4 }}>{formatMoney(emiPreview)}<span style={{ fontSize: 13, fontWeight: 500 }} className="muted"> / month</span></div>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowApplyModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : 'Submit application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
