export function getOpenWindows(windows) {
  return windows.filter(
    window => window.requestable && !window.expired && window.availableQuantity > 0
  );
}

export function validateQuantity(quantity, window) {
  const number = Number(quantity);

  if (!Number.isInteger(number) || number < 1) {
    return 'Enter a whole number of at least 1.';
  }
  if (number > window.availableQuantity) {
    return `Only ${window.availableQuantity} available in this pickup window.`;
  }
  return '';
}

export function calculateEstimate(food, quantity) {
  const originalPrice = food.attributes.originalPrice;

  return {
    total: food.price * quantity,
    savings: (originalPrice - food.price) * quantity
  };
}

export function getReservationErrorMessage(error) {
  if (error.code === 'INSUFFICIENT_CAPACITY') {
    const available = error.details?.availableQuantity;
    return `Not enough packages left. Only ${available ?? 0} available now.`;
  }
  if (error.code === 'AVAILABILITY_EXPIRED') {
    return 'This pickup window has already ended.';
  }
  if (error.code === 'AVAILABILITY_INACTIVE' || error.code === 'LISTING_INACTIVE') {
    return 'This package can no longer be reserved.';
  }
  if (error.code === 'FORBIDDEN') {
    return 'This account cannot reserve this package.';
  }
  return 'Could not send the reservation. Please try again.';
}
