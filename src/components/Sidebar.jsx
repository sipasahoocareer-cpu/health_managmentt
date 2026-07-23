import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Activity, 
  Calendar, 
  Pill, 
  FileText, 
  Utensils, 
  Dumbbell, 
  Settings,
  LogOut,
  HeartPulse
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsSidebarOpen }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Health Metrics', icon: Activity, path: '/dashboard/metrics' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Medications', icon: Pill, path: '/dashboard/medications' },
    { label: 'Medical Records', icon: FileText, path: '/dashboard/records' },
    { label: 'Diet & Nutrition', icon: Utensils, path: '/dashboard/diet' },
    { label: 'Exercise Log', icon: Dumbbell, path: '/dashboard/exercise' },
  ];

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''} z-50`}>
      <div className="sidebar-logo">
        <Link to="/dashboard" className="sidebar-logo-container" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
          <div className="sidebar-logo-icon">
            <HeartPulse size={24} color="#fff" />
          </div>
          <div>
            <div className="sidebar-logo-text">HealthSync</div>
            <div className="sidebar-logo-sub">Wellness Management</div>
          </div>
        </Link>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon"><item.icon size={18} /></div>
            {item.label}
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: '1rem' }}>Preferences</div>
        <NavLink to="/dashboard/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <div className="nav-icon"><Settings size={18} /></div>
          Settings
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <div className="user-card" onClick={logout}>
          <div className="user-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-email" style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <LogOut size={12} /> Logout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
