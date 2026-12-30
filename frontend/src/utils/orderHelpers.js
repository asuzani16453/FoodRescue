export const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'Ready for pickup',
  completed: 'Collected',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  cancelled: 'Cancelled'
};

export function formatMoney(qepik) {
  return `${(qepik / 100).toFixed(2)} AZN`;
}

export function formatDate(date) {
  return new Date(date).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Baku'
  });
}

export function getOrderActions(order, userId) {
  const isProvider = order.providerId === userId;
  const isConsumer = order.consumerId === userId;

  const now = new Date();
  const pickupStarted = now >= new Date(order.listingSnapshot.startAt);
  const pickupEnded = now >= new Date(order.listingSnapshot.endAt);

  const actions = [];

  if (order.status === 'pending') {
    if (isProvider && !pickupEnded) {
      actions.push({ status: 'confirmed', label: 'Confirm' });
    }

    if (isProvider) {
      actions.push({ status: 'rejected', label: 'Reject', needsForm: true });
    }

    if (isConsumer) {
      actions.push({ status: 'withdrawn', label: 'Withdraw', needsForm: true });
    }
  }

  if (order.status === 'confirmed') {
    if (isProvider && !pickupEnded) {
      actions.push({ status: 'in_progress', label: 'Mark as ready' });
    }

    if (isProvider || isConsumer) {
      actions.push({ status: 'cancelled', label: 'Cancel order', needsForm: true });
    }
  }

  if (order.status === 'in_progress') {
    if (isProvider && pickupStarted) {
      actions.push({ status: 'completed', label: 'Mark as collected' });
    }
    if (isProvider && pickupEnded) {
      actions.push({
        status: 'cancelled',
        label: 'Cancel (not collected)',
        needsForm: true,
        reasonRequired: true
      });
    }
  }

  return actions;
}

//turns backend error codes into messages that are easy to understand
export function getOrderErrorMessage(error) {
  if (error.code === 'INSUFFICIENT_CAPACITY') {
    const available = error.details?.availableQuantity;

    if (available !== undefined) {
      return `Not enough packages left. Only ${available} available now.`;
    }

    return 'Not enough packages left.';
  }

  if (error.code === 'INVALID_STATUS_TRANSITION') {
    return 'This order was already changed. The latest status is shown now.';
  }

  if (error.code === 'INVALID_TRANSACTION_TIME') {
    return 'This action is not allowed at this time. Check the pickup window.';
  }

  if (error.code === 'FORBIDDEN') {
    return 'You do not have permission for this action.';
  }

  return error.message;
}
