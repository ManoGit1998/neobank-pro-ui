import { useState, useEffect } from 'react';
import PageHeader from '../components/PageHeader';
import { accountsApi } from '../api/accounts';
import { transactionsApi, generateIdempotencyKey } from '../api/transactions';
import { useToast } from '../context/ToastContext';
import { formatMoney, maskAccountNumber, extractErrorMessage } from '../utils/format';

export default function Transfer() {
  const { showToast } = useToast();

  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Generated ONCE when the form is freshly opened/reset — not on every
  // render and not inside handleSubmit. This is exactly the idempotency
  // pattern Transaction Service's README describes: the key represents
  // "this specific transfer attempt", so if the user's request times out
  // and the browser silently retries, or if they double-click submit, the
  // SAME key goes out both times and the backend recognizes the duplicate.
  const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey());

  useEffect(() => {
    accountsApi.getMine()
      .then(({ data }) => setAccounts(data.data.filter((a) => a.status === 'ACTIVE')))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoadingAccounts(false));
  }, [showToast]);

  function resetForm() {
    setFromAccount('');
    setToAccount('');
    setAmount('');
    setResult(null);
    setError('');
    setIdempotencyKey(generateIdempotencyKey());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await transactionsApi.transfer(
        { fromAccount, toAccount, amount: Number(amount), currency: 'INR' },
        idempotencyKey
      );
      setResult(data.data);
      showToast('Transfer complete', 'success');
      accountsApi.getMine().then(({ data }) => setAccounts(data.data.filter((a) => a.status === 'ACTIVE')));
    } catch (err) {
      setError(extractErrorMessage(err));
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const fromAccountObj = accounts.find((a) => a.accountNumber === fromAccount);
  const canSubmit = fromAccount && toAccount && fromAccount !== toAccount && Number(amount) > 0;

  return (
    <>
      <PageHeader title="Transfer funds" subtitle="Move money between your accounts or to someone else's" />

      <div className="page-body" style={{ maxWidth: 560 }}>
        {result ? (
          <div className="card card-padded">
            <div style={{ textAlign: 'center', padding: '12px 0 20px' }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%', background: 'var(--green-50)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
              }}>
                <i className="ti ti-check" style={{ fontSize: 22, color: 'var(--green-600)' }} aria-hidden="true" />
              </div>
              <div className="balance-figure">{formatMoney(result.amount, result.currency)}</div>
              <div className="muted" style={{ marginTop: 4, fontSize: 13 }}>sent successfully</div>
            </div>

            <hr className="divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">Reference</span>
                <span className="copy-chip">{result.transactionRef.slice(0, 8)}…</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">From</span>
                <span className="mono-num">{maskAccountNumber(result.fromAccount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">To</span>
                <span className="mono-num">{maskAccountNumber(result.toAccount)}</span>
              </div>
            </div>

            <button className="btn btn-primary btn-block" style={{ marginTop: 22 }} onClick={resetForm}>
              Make another transfer
            </button>
          </div>
        ) : (
          <form className="card card-padded" onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">From account</label>
              <select className="select" value={fromAccount} onChange={(e) => setFromAccount(e.target.value)} required>
                <option value="" disabled>{loadingAccounts ? 'Loading…' : 'Select an account'}</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.accountNumber}>
                    {maskAccountNumber(a.accountNumber)} — {a.accountType} ({formatMoney(a.balance, a.currency)})
                  </option>
                ))}
              </select>
              {fromAccountObj && (
                <div className="field-hint">Available: {formatMoney(fromAccountObj.balance, fromAccountObj.currency)}</div>
              )}
            </div>

            <div className="field">
              <label className="field-label">To account number</label>
              <input
                className="input"
                placeholder="Enter recipient's account number"
                value={toAccount}
                onChange={(e) => setToAccount(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label">Amount</label>
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && <div className="field-error" style={{ marginBottom: 14 }}>{error}</div>}

            <div style={{
              fontSize: 11.5, color: 'var(--ink-500)', background: 'var(--ink-50)',
              borderRadius: 8, padding: '8px 10px', marginBottom: 16, display: 'flex', gap: 6,
            }}>
              <i className="ti ti-shield-check" style={{ fontSize: 14 }} aria-hidden="true" />
              <span>Protected by an idempotency key — safe to retry if your connection drops</span>
            </div>

            <button type="submit" className="btn btn-accent btn-block" disabled={!canSubmit || submitting}>
              {submitting ? <span className="spinner" /> : 'Send transfer'}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
