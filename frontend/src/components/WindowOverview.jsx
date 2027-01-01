import { formatDate } from '../utils/orderHelpers';
import { getWindowState, sumQuantity } from '../utils/availabilityHelpers';

function WindowOverview({ pickupWindow, reservations }) {
  return (
    <dl className="window-overview">
      <dt>Status</dt>
      <dd>{getWindowState(pickupWindow)}</dd>
      <dt>Pickup window</dt>
      <dd>
        {formatDate(pickupWindow.startAt)} – {formatDate(pickupWindow.endAt)}
      </dd>
      <dt>Batch quantity</dt>
      <dd>{pickupWindow.capacity}</dd>
      <dt>Reserved</dt>
      <dd>{sumQuantity(reservations, ['confirmed', 'in_progress'])}</dd>
      <dt>Collected</dt>
      <dd>{sumQuantity(reservations, ['completed'])}</dd>
      <dt>Available</dt>
      <dd>{pickupWindow.availableQuantity}</dd>
    </dl>
  );
}

export default WindowOverview;
