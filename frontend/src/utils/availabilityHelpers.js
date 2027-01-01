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

const BAKU_OFFSET = 4 * 60 * 60 * 1000;

export function toInputValue(isoDate) {
  if (!isoDate) return '';
  return new Date(Date.parse(isoDate) + BAKU_OFFSET).toISOString().slice(0, 16);
}

export function toApiDate(inputValue) {
  return `${inputValue}:00+04:00`;
}

export function validateWindow({ startAt, endAt }) {
  const errors = {};

  if (!startAt) errors.startAt = 'Choose a start time.';
  if (!endAt) {
    errors.endAt = 'Choose an end time.';
  } else if (Date.parse(toApiDate(endAt)) <= Date.now()) {
    errors.endAt = 'The window must end in the future.';
  } else if (startAt && endAt <= startAt) {
    errors.endAt = 'The end must be after the start.';
  }

  return errors;
}

export function getWindowErrorMessage(error) {
  if (error.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    return 'This window has reservations and can no longer be changed.';
  }
  if (error.code === 'AVAILABILITY_EXPIRED') {
    return 'This batch has expired. Create a new listing for a new batch.';
  }
  if (error.code === 'SCHEDULE_CONFLICT') {
    return 'This batch already has a pickup window.';
  }
  return error.message;
}
