import { useAuth } from '../context/AuthContext';
import { Bell, Search, Menu } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="page-header gap-4">
      <div className="flex items-center gap-3">
        <button 
          className="btn-icon btn-ghost md:hidden" 
          onClick={toggleSidebar}
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <div className="text-sm text-muted">{today}</div>
          <div className="font-semibold">Welcome back, {user?.name?.split(' ')[0]} 👋</div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 ml-auto">
        <div className="search-box hidden sm:block" style={{ minWidth: '250px' }}>
          <Search size={16} className="search-icon" />
          <input type="text" className="form-input" placeholder="Search..." style={{ borderRadius: '20px' }} />
        </div>
        
        <button className="btn-icon btn-ghost sm:hidden">
          <Search size={18} />
        </button>

        <button className="btn-icon btn-ghost" style={{ position: 'relative' }}>
          <Bell size={18} />
          <span style={{
            position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', 
            background: 'var(--danger)', borderRadius: '50%', boxShadow: '0 0 5px var(--danger)'
          }}></span>
        </button>
      </div>
    </div>
  );
};

export default Navbar;
