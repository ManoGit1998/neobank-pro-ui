const STATUS_STYLES = {
  // Account statuses
  ACTIVE: 'badge-green',
  FROZEN: 'badge-amber',
  CLOSED: 'badge-red',
  // Transaction statuses
  SUCCESS: 'badge-green',
  PENDING: 'badge-amber',
  FAILED: 'badge-red',
  REVERSED: 'badge-ink',
  // Loan statuses
  APPROVED: 'badge-green',
  REJECTED: 'badge-red',
  DISBURSED: 'badge-green',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'badge-ink';
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}
