import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const navItems = [
    { path: '/home', name: 'Home', icon: '🏠', desc: 'Dashboard' },
    { path: '/weather', name: 'Weather', icon: '🌦️', desc: 'Live Monitor' },
    { path: '/claims', name: 'Claims', icon: '📋', desc: 'Auto Trigger' },
    { path: '/profile', name: 'Profile', icon: '👤', desc: 'My Account' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-white text-gray-800 shadow-xl z-50 flex flex-col border-r border-gray-200">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-1">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-lg" style={{ backgroundColor: '#7AAACE' }}>
            <span className="text-white">🛡️</span>
          </div>
          <div>
            <h1 className="text-lg font-bold" style={{ color: '#355872' }}>
              GigShield AI
            </h1>
            <p className="text-gray-600 text-xs mt-1">Parametric Insurance</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-3 rounded-xl p-3" style={{ backgroundColor: '#F7F8F0' }}>
          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 text-white" style={{ backgroundColor: '#7AAACE' }}>
            {getInitials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate" style={{ color: '#355872' }}>{user.name || 'User'}</p>
            <p className="text-gray-600 text-xs truncate">{user.city || 'Location'}</p>
          </div>
          <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0 animate-pulse"></div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-3 mb-3">Navigation</p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'text-white shadow-lg'
                  : 'text-gray-600 hover:text-white'
              }`}
              style={isActive ? { backgroundColor: '#7AAACE' } : {}}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = '#9CD5FF';
                  e.target.style.color = 'white';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.target.style.backgroundColor = '';
                  e.target.style.color = '';
                }
              }}
            >
              <span className="text-xl mr-3 group-hover:scale-110 transition-transform duration-200">
                {item.icon}
              </span>
              <div>
                <p className="font-semibold text-sm">{item.name}</p>
                <p className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>{item.desc}</p>
              </div>
              {isActive && (
                <div className="ml-auto w-1.5 h-6 bg-white/60 rounded-full"></div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <div className="flex items-center justify-between px-3 py-2 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-700 text-xs font-medium">Live Monitoring</span>
          </div>
          <span className="text-green-600 text-xs">ON</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center px-4 py-2.5 bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 text-red-600 hover:text-red-700 rounded-xl transition-all duration-200 text-sm font-medium"
        >
          <span className="mr-2">🚪</span>
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;