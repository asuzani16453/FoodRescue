import { isCustomer } from '../utils/roles';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useAllOrders } from '../hooks/useAllOrders';
import { formatDate, STATUS_LABELS } from '../utils/orderHelpers';
import {
    getCollectionInterval,
    isOutsideWindow,
    findConflicts,
    getCollectionSequence
} from '../utils/pickupPlannerHelpers';

function CustomerPlanner({ userId }) {
    const { orders, loading, error } = useAllOrders(userId);

    const storageKey = `foodrescue-pickup-plans-${userId}`;

    const [plans, setPlans] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(storageKey)) || {};
        } catch {
            return {};
        }
    });

    const [storageError, setStorageError] = useState('');

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(plans));
            setStorageError('');
        } catch {
            setStorageError('Your plans could not be saved.');
        }
    }, [plans, storageKey]);

    const reservations = orders.filter(
        order =>
            order.consumerId === userId &&
            ['confirmed', 'in_progress'].includes(order.status)
    );

    const openReservations = reservations.filter(
        order =>
            Date.now() < new Date(order.listingSnapshot.endAt).getTime()
    );

    const conflicts = findConflicts(openReservations, plans);

    const sequence = getCollectionSequence(openReservations, plans);

    function updatePlan(orderId, field, value) {
        setPlans(previous => ({
            ...previous,
            [orderId]: {
                time: '',
                duration: 15,
                ...previous[orderId],
                [field]: value
            }
        }));
    }

    function removePlan(orderId) {
        setPlans(previous => {
            const updated = { ...previous };
            delete updated[orderId];
            return updated;
        });
    }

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
                All times are shown in Baku time.
            </p>

            {storageError && (
                <p role="alert">{storageError}</p>
            )}

            {reservations.length === 0 ? (
                <div className="planner-empty">
                    <h2>No reservations to plan</h2>

                    <p>
                        Your confirmed and ready-for-pickup reservations
                        will appear here.
                    </p>

                    <Link to="/orders" className="secondary-button">
                        View My Orders
                    </Link>
                </div>
            ) : (
                <>
                    <div className="planner-grid">
                        {reservations.map(order => {
                            const plan = plans[order.id] || {
                                time: '',
                                duration: 15
                            };

                            const expired =
                                Date.now() >=
                                new Date(order.listingSnapshot.endAt).getTime();

                            const outsideWindow = isOutsideWindow(order, plan);
                            const hasConflict = conflicts.has(order.id);
                            const interval = getCollectionInterval(plan);

                            const pastTime =
                                interval && interval.start < Date.now();

                            return (
                                <article
                                    className="planner-card"
                                    key={order.id}
                                >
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

                                        <p>
                                            Location: {order.listingSnapshot.pickupLocation}
                                        </p>

                                        <p>Packages: {order.quantity}</p>
                                    </div>

                                    {expired && (
                                        <p className="planner-warning">
                                            This pickup window has expired.
                                        </p>
                                    )}

                                    <div className="planner-form">
                                        <label htmlFor={`time-${order.id}`}>
                                            Planned collection time
                                        </label>

                                        <input
                                            id={`time-${order.id}`}
                                            type="datetime-local"
                                            value={plan.time}
                                            disabled={expired}
                                            onChange={event =>
                                                updatePlan(
                                                    order.id,
                                                    'time',
                                                    event.target.value
                                                )
                                            }
                                        />

                                        <label htmlFor={`duration-${order.id}`}>
                                            Estimated collection duration
                                        </label>

                                        <select
                                            id={`duration-${order.id}`}
                                            value={plan.duration}
                                            disabled={expired}
                                            onChange={event =>
                                                updatePlan(
                                                    order.id,
                                                    'duration',
                                                    Number(event.target.value)
                                                )
                                            }
                                        >
                                            <option value={5}>5 minutes</option>
                                            <option value={10}>10 minutes</option>
                                            <option value={15}>15 minutes</option>
                                            <option value={20}>20 minutes</option>
                                            <option value={30}>30 minutes</option>
                                            <option value={60}>60 minutes</option>
                                        </select>
                                    </div>

                                    {outsideWindow && !expired && (
                                        <p className="planner-warning" role="alert">
                                            Your planned collection is outside the
                                            permitted pickup window.
                                        </p>
                                    )}

                                    {hasConflict && (
                                        <p className="planner-warning" role="alert">
                                            This collection overlaps with another
                                            planned pickup.
                                        </p>
                                    )}

                                    {pastTime && !expired && (
                                        <p className="planner-warning" role="alert">
                                            Your planned collection time is in the past.
                                        </p>
                                    )}

                                    {interval &&
                                        !outsideWindow &&
                                        !hasConflict &&
                                        !expired &&
                                        !pastTime && (
                                            <p className="planner-success">
                                                Collection time is valid.
                                            </p>
                                        )}

                                    <div className="planner-actions">
                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="secondary-button"
                                        >
                                            View reservation
                                        </Link>

                                        {plans[order.id] && (
                                            <button
                                                type="button"
                                                className="planner-remove"
                                                onClick={() => removePlan(order.id)}
                                            >
                                                Clear plan
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    <section className="planner-sequence">
                        <h2>Collection sequence</h2>

                        {sequence.length === 0 ? (
                            <p>
                                Choose collection times to create your pickup schedule.
                            </p>
                        ) : (
                            <ol className="planner-sequence-list">
                                {sequence.map(order => {
                                    const interval = getCollectionInterval(
                                        plans[order.id]
                                    );

                                    const invalid =
                                        conflicts.has(order.id) ||
                                        isOutsideWindow(order, plans[order.id]) ||
                                        interval.start < Date.now() ||
                                        Date.now() >=
                                        new Date(order.listingSnapshot.endAt).getTime();

                                    return (
                                        <li key={order.id}>
                                            <h3>{order.listingSnapshot.title}</h3>

                                            <p>
                                                {formatDate(interval.start)} –{' '}
                                                {formatDate(interval.end)}
                                            </p>

                                            <p>{order.listingSnapshot.pickupLocation}</p>

                                            <span
                                                className={
                                                    invalid
                                                        ? 'planner-warning'
                                                        : 'planner-success'
                                                }
                                            >
                                                {invalid ? 'Needs attention' : 'Scheduled'}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

function PickupPlanner() {
    const { activeUser, activeUserId } = useUser();

    if (!activeUser) {
        return <p>Please select a user.</p>;
    }
    if (!isCustomer(activeUser)) {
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