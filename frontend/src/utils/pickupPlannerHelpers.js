export function getCollectionInterval(plan) {
    if (!plan?.time || !plan.duration) {
        return null;
    }

    const start = new Date(`${plan.time}+04:00`).getTime();
    const duration = Number(plan.duration);

    if (!Number.isFinite(start) || !Number.isFinite(duration) || duration <= 0) {
        return null;
    }

    return {
        start,
        end: start + duration * 60 * 1000
    };
}

export function isOutsideWindow(order, plan) {
    const interval = getCollectionInterval(plan);

    if (!interval) {
        return false;
    }

    const windowStart = new Date(order.listingSnapshot.startAt).getTime();
    const windowEnd = new Date(order.listingSnapshot.endAt).getTime();

    return interval.start < windowStart || interval.end > windowEnd;
}

export function findConflicts(reservations, plans) {
    const conflicts = new Set();

    for (let i = 0; i < reservations.length; i++) {
        for (let j = i + 1; j < reservations.length; j++) {
            const first = reservations[i];
            const second = reservations[j];

            const a = getCollectionInterval(plans[first.id]);
            const b = getCollectionInterval(plans[second.id]);

            if (a && b && a.start < b.end && b.start < a.end) {
                conflicts.add(first.id);
                conflicts.add(second.id);
            }
        }
    }

    return conflicts;
}

export function getCollectionSequence(reservations, plans) {
    return reservations
        .filter(order => getCollectionInterval(plans[order.id]))
        .sort((a, b) =>
            getCollectionInterval(plans[a.id]).start -
            getCollectionInterval(plans[b.id]).start
        );
}