import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useAllOrders } from '../hooks/useAllOrders';
import { formatDate, STATUS_LABELS } from '../utils/orderHelpers';

function CustomerPlanner({ userId }) {
    const { orders, loading, error } = useAllOrders(userId);

    const reservations = orders.filter(
        order =>
            order.consumerId === userId &&
            ['confirmed', 'in_progress'].includes(order.status)
    );

    if (loading) {
        return <p>Loading reservations...</p>;
    }

    if (error) {
        return <p>Could not load your reservations.</p>;
    }

    return (
        <div className="pickup-planner">
            <h1>Pickup Planner</h1>

            <p>
                Organize your food collections and plan your pickup times.
            </p>

            {reservations.length === 0 ? (
                <div className="planner-empty">
                    <h2>No reservations to plan</h2>
                    <p>
                        Your confirmed and ready-for-pickup reservations will
                        appear here.
                    </p>
                    <Link to="/orders" className="secondary-button">
                        View My Orders
                    </Link>
                </div>
            ) : (
                <div className="planner-grid">
                    {reservations.map(order => (
                        <article className="planner-card" key={order.id}>
                            <h2>{order.listingSnapshot.title}</h2>

                            <p className="planner-status">
                                {STATUS_LABELS[order.status]}
                            </p>

                            <div className="planner-window">
                                <h3>Pickup window</h3>
                                <p>
                                    From: {formatDate(order.listingSnapshot.startAt)}
                                </p>
                                <p>
                                    Until: {formatDate(order.listingSnapshot.endAt)}
                                </p>
                            </div>

                            <Link
                                to={`/orders/${order.id}`}
                                className="secondary-button"
                            >
                                View reservation
                            </Link>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

function PickupPlanner() {
    const { activeUser, activeUserId } = useUser();

    if (!activeUser) {
        return <p>Please select a user.</p>;
    }

    if (!activeUser.roles.includes('consumer')) {
        return <p>The pickup planner is available for customers only.</p>;
    }

    return (
        <CustomerPlanner
            key={activeUserId}
            userId={activeUserId}
        />
    );
}

export default PickupPlanner;