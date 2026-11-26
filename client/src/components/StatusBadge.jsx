const TONES = {
  Pending: 'warning', Found: 'success', found: 'success', lost: 'danger',
  Submitted: 'secondary', 'In Progress': 'primary', Resolved: 'success', Registered: 'info',
};
export default function StatusBadge({ status }) {
  return <span className={`pill pill-${TONES[status] || 'secondary'}`}>{status}</span>;
}
