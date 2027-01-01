import { NavLink } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { isBusiness, isCustomer } from '../utils/roles';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/explore', label: 'Explore' },
  { path: '/favorites', label: 'Favorites' },
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/orders', label: 'My Orders' },
  { path: '/users', label: 'Browse Users' },
  { path: '/profile', label: 'Profile' },
];

function Navbar() {
  const {
    users,
    activeUser,
    activeUserId,
    setActiveUserId,
    loading,
    error
  } = useUser();

  const links = [
    ...navLinks,
    ...(isBusiness(activeUser)
      ? [{ path: '/my-listings', label: 'My Listings' }]
      : []),
    ...(isCustomer(activeUser)
      ? [{ path: '/pickup-planner', label: 'Pickup Planner' }]
      : [])
  ];

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        FoodRescue
      </NavLink>

      <nav className="nav-links" aria-label="Main navigation">
        {links.map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="user-selector">
        <label htmlFor="active-user">Active user</label>

        <select
          id="active-user"
          value={activeUserId}
          onChange={event => setActiveUserId(event.target.value)}
          disabled={loading || !!error}
        >
          <option value="">
            {loading
              ? 'Loading users...'
              : error
                ? 'Users unavailable'
                : 'Select a user'}
          </option>

          {users.map(user => (
            <option key={user.id} value={user.id}>
              {user.name} ({isBusiness(user)
                ? 'Business'
                : isCustomer(user)
                  ? 'Customer'
                  : 'Unknown role'})
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

export default Navbar;