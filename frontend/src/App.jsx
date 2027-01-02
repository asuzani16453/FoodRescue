import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { FavoritesProvider } from './context/FavoritesContext';

import Layout from './components/Layout';
import Home from './pages/Home';
import Explore from './pages/Explore';
import FoodDetails from './pages/FoodDetails';
import Favorites from './pages/Favorites';
import Dashboard from './pages/Dashboard';
import PickupPlanner from './pages/PickupPlanner';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import PublicProfile from './pages/PublicProfile';
import Users from './pages/Users';
import MyListings from './pages/MyListings';
import ListingEditor from './pages/ListingEditor';
import PickupWindow from './pages/PickupWindow';
import './App.css';

function App() {
  return (
    <UserProvider>
      <FavoritesProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="explore" element={<Explore />} />
              <Route path="listings/:id" element={<FoodDetails />} />
              <Route path="favorites" element={<Favorites />} />
              <Route path="my-listings" element={<MyListings />} />
              <Route path="my-listings/new" element={<ListingEditor />} />
              <Route path="my-listings/:id/edit" element={<ListingEditor />} />
              <Route path="my-listings/:id/availability" element={<PickupWindow />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="pickup-planner" element={<PickupPlanner />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetails />} />
              <Route path="profile" element={<Profile />} />
              <Route path="users" element={<Users />} />
              <Route path="users/:id" element={<PublicProfile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </FavoritesProvider>
    </UserProvider>
  );
}

export default App;
