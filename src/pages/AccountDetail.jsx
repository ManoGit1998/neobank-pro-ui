import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import SkeletonRows from '../components/SkeletonRows';
import { accountsApi } from '../api/accounts';
import { useToast } from '../context/ToastContext';
import { formatMoney, formatDate, extractErrorMessage } from '../utils/format';

export default function AccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    accountsApi.getById(id)
      .then(({ data }) => setAccount(data.data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  return (
    <>
      <PageHeader
        title="Account details"
        subtitle="Account-level information and current standing"
        action={
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
            <i className="ti ti-arrow-left" aria-hidden="true" /> Back
          </button>
        }
      />

      <div className="page-body" style={{ maxWidth: 560 }}>
        {loading ? (
          <div className="card card-padded"><SkeletonRows rows={4} /></div>
        ) : !account ? (
          <div className="card card-padded">Account not found.</div>
        ) : (
          <div className="card card-padded">
            <div className="eyebrow">Current balance</div>
            <div className="balance-figure" style={{ margin: '8px 0 20px' }}>
              {formatMoney(account.balance, account.currency)}
            </div>

            <hr className="divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Row label="Account number" value={account.accountNumber} mono />
              <Row label="Type" value={account.accountType} />
              <Row label="Status" value={<StatusBadge status={account.status} />} />
              <Row label="Currency" value={account.currency} />
              <Row label="Opened" value={formatDate(account.createdAt)} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Row({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
      <span className="muted">{label}</span>
      <span className={mono ? 'mono-num' : ''}>{value}</span>
    </div>
  );
}
