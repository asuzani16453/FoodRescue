export function isBusiness(user) {
    return Boolean(user?.roles?.includes('provider'));
}

export function isCustomer(user) {
    return Boolean(user?.roles?.includes('consumer')) && !isBusiness(user);
}