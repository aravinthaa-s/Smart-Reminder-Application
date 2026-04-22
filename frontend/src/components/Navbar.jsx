import { useAuth } from '../context/AuthContext';
import { LogOut, Bell, Calendar } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="navbar-logo">
            <Bell size={22} />
          </div>
          <div>
            <h1 className="navbar-title">SmartReminder</h1>
            <p className="navbar-subtitle">Schedule Manager</p>
          </div>
        </div>
        <div className="navbar-right">
          <div className="navbar-user">
            <div className="navbar-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <span className="navbar-username">{user?.name}</span>
          </div>
          <button className="btn btn-ghost navbar-logout" onClick={logout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
