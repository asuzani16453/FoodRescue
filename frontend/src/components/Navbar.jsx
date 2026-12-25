
import { NavLink } from 'react-router-dom';

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/explore', label: 'Explore' },
  { path: '/favorites', label: 'Favorites' },
  { path: '/orders', label: 'My Orders' },
  { path: '/profile', label: 'Profile' },
];

function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        FoodRescue
      </NavLink>

      <nav className="nav-links" aria-label="Main navigation">
        {navLinks.map(link => (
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
    </header>
  );
}

export default Navbar;
