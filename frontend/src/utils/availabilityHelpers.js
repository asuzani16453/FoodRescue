export function getWindowState(pickupWindow) {
  if (pickupWindow.expired) return 'Expired';
  if (pickupWindow.status === 'inactive') return 'Inactive';
  if (pickupWindow.availableQuantity === 0) return 'Sold out';
  return 'Open';
}

export function sumQuantity(reservations, statuses) {
  return reservations
    .filter(row => statuses.includes(row.status))
    .reduce((total, row) => total + row.quantity, 0);
}
