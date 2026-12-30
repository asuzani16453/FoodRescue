import { STATUS_LABELS } from '../utils/orderHelpers';

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
export default StatusBadge;
