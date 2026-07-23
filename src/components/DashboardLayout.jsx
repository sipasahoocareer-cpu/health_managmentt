import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Close sidebar on mobile when navigating
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-layout relative">
      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <div 
          className="sidebar-backdrop md:hidden absolute inset-0 z-40 bg-black/40 backdrop-blur-sm" 
          onClick={() => setIsSidebarOpen(false)}
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      )}
      
      <Sidebar isOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      
      <div className="main-content w-full md:w-auto">
        <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
        <div className="page-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
