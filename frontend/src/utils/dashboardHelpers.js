import { formatMoney } from './orderHelpers';
export const HISTORY_STATUSES = ['completed','rejected','withdrawn','cancelled'];

export function getStatistics(orders, role) {
  let packages = 0;
  let money = 0;
  let savings = 0;
  let completedCount = 0;
  let cancelledCount = 0;
  const customerIds = [];

  for (const order of orders) { //only collected orders count as rescued food and real money
    if (order.status === 'completed') {
      completedCount = completedCount + 1;
      packages = packages + order.quantity;
      money = money + order.totalPrice;
      savings = savings + order.savings;

      if (!customerIds.includes(order.consumerId)) {
        customerIds.push(order.consumerId);
      }
    }

    if (order.status === 'cancelled') {
      cancelledCount = cancelledCount + 1;
    }
  }
  const finishedCount = completedCount + cancelledCount;
  let collectionRate = 'No data';

  if (finishedCount > 0) {
    const percent = (completedCount / finishedCount) * 100;
    collectionRate = `${percent.toFixed(1)}%`;
  }
  if (role === 'provider') {
    return [
      { label: 'Packages rescued', value: packages },
      { label: 'Earnings', value: formatMoney(money) },
      { label: 'Customers served', value: customerIds.length },
      { label: 'Collection rate', value: collectionRate }
    ];
  }
  return [
    { label: 'Packages rescued', value: packages },
    { label: 'Money saved', value: formatMoney(savings) },
    { label: 'Money spent', value: formatMoney(money) },
    { label: 'Collection rate', value: collectionRate }
  ];
}

export function getPendingOrders(orders) {
  const pending = orders.filter(order => order.status === 'pending');
  return sortByPickup(pending);
}

export function getActiveOrders(orders) {
  const active = orders.filter(
    order => order.status === 'confirmed' || order.status === 'in_progress'
  );
  return sortByPickup(active);
}

function sortByPickup(orders) {
  return [...orders].sort(
    (a, b) =>
      new Date(a.listingSnapshot.startAt) - new Date(b.listingSnapshot.startAt)
  );
}

export function getHistory(orders, status, sortOption) {
  const history = orders.filter(order => {
    if (status) {
      return order.status === status;
    }

    return HISTORY_STATUSES.includes(order.status);
  });

  history.sort((a, b) => {
    if (sortOption === 'oldest') {
      return new Date(a.updatedAt) - new Date(b.updatedAt);
    }

    if (sortOption === 'price') {
      return b.totalPrice - a.totalPrice;
    }

    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
  return history;
}
