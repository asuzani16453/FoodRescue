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
