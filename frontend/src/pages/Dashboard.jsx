import {useState} from 'react';
import {useUser} from '../context/UserContext';
import {useAllOrders} from '../hooks/useAllOrders';
import StatCard from '../components/StatCard';
import DashboardOrderList from '../components/DashboardOrderList';
import {STATUS_LABELS} from '../utils/orderHelpers';
import {HISTORY_STATUSES,getActiveOrders,getHistory,getPendingOrders,getStatistics} from '../utils/dashboardHelpers';
import './Orders.css';
import './Dashboard.css';

function Dashboard() {
  const {activeUser, loading, error} = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }
  if (error) {
    return <section className="page">Error: {error}</section>;
  }
  if (!activeUser) {
    return (
      <section className="page">
        <h1>Dashboard</h1>
        <p>Please select a user from the navigation bar.</p>
      </section>
    );
  }
  return <DashboardContent key={activeUser.id} user={activeUser} />;
}
function DashboardContent({user}) {
  const isProvider = user.roles.includes('provider');
  const isConsumer = user.roles.includes('consumer');

  const [role, setRole] = useState(isProvider ? 'provider' : 'consumer');
  const [historyStatus, setHistoryStatus] = useState('');
  const [sortOption, setSortOption] = useState('newest');

  const {orders, loading, error} = useAllOrders(user.id);

  if (loading) {
    return <section className="page">Loading dashboard...</section>;
  }

  if (error) {
    return (
      <section className="page">
        <h1>Dashboard</h1>
        <p role="alert">{error}</p>
      </section>
    );
  }
  const roleOrders = orders.filter(order => {
    if (role === 'provider') {
      return order.providerId === user.id;
    }
    return order.consumerId === user.id;
  });
//these values are calculated from roleOrders, so they do not need useState
  const statistics = getStatistics(roleOrders, role);
  const pendingOrders = getPendingOrders(roleOrders);
  const activeOrders = getActiveOrders(roleOrders);
  const history = getHistory(roleOrders, historyStatus, sortOption);

  return (
    <section className="page">
      <h1>Dashboard</h1>
      <p>Welcome, {user.name}! Here is a summary of your activity.</p>

      {isProvider && isConsumer && (
        <div className="order-toolbar">
          <button type="button" className={role === 'provider' ? 'primary-button' : 'secondary-button'}
            aria-pressed={role === 'provider'}
            onClick={() => setRole('provider')}>As a business</button>

          <button type="button" className={role === 'consumer' ? 'primary-button' : 'secondary-button'}
            aria-pressed={role === 'consumer'}
            onClick={() => setRole('consumer')}>As a customer</button>
        </div>
      )}

      <div className="stat-grid">
        {statistics.map(stat => (<StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>
      <p className="stat-note">
        Only collected orders are counted. Collection rate = collected /
        (collected + cancelled).
      </p>

      <article className="order-card">
        <h2>
          {role === 'provider' ? 'Requests waiting for your answer' : 'Waiting for confirmation'}{' '}
          ({pendingOrders.length})
        </h2>
        <DashboardOrderList orders={pendingOrders} emptyText="There are no pending requests."/>
      </article>

      <article className="order-card">
        <h2>Active and upcoming orders ({activeOrders.length})</h2>
        <DashboardOrderList orders={activeOrders} emptyText="There are no active orders."/>
      </article>

      <article className="order-card">
        <h2>History ({history.length})</h2>

        <div className="order-toolbar">
          <label>
            Status:{' '}
            <select value={historyStatus} onChange={event => setHistoryStatus(event.target.value)}>
              <option value="">All</option>
                {HISTORY_STATUSES.map(status => (<option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label>
            Sort by:{' '}
            <select value={sortOption} onChange={event => setSortOption(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="price">Highest price</option>
            </select>
          </label>
        </div>

        <DashboardOrderList orders={history} emptyText="No orders found in the history."/>
      </article>
    </section>
  );
}
export default Dashboard;
