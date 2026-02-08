import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import StaffDashboard from './pages/StaffDashboard.jsx';
import CustomerPortal from './pages/CustomerPortal.jsx';
import Analytics from './pages/Analytics.jsx';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="nav">
          <div className="brand">CarRent</div>
          <div className="nav-links">
            <NavLink
              to="/staff"
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              Для сотрудников
            </NavLink>
            <NavLink
              to="/client"
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              Для клиентов
            </NavLink>
            <NavLink
              to="/analytics"
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              Аналитика
            </NavLink>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<StaffDashboard />} />
          <Route path="/staff" element={<StaffDashboard />} />
          <Route path="/client" element={<CustomerPortal />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
