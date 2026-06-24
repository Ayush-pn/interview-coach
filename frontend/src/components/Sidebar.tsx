import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  User, 
  Settings, 
  LogOut,
  Sparkles
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Mock Interview', path: '/interview', icon: MessageSquare },
    { name: 'Resume Analyzer', path: '/resume', icon: FileText },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 h-screen glass-card flex flex-col justify-between p-4 sticky top-0">
      <div>
        {/* Brand Name */}
        <div className="flex items-center gap-3 px-3 py-6">
          <div className="bg-primary/20 p-2 rounded-lg text-primary border border-primary/20">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              InterviewCoach
            </h1>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
              SaaS Platform
            </span>
          </div>
        </div>

        {/* User Card */}
        {user && (
          <div className="mx-2 mb-6 p-3 rounded-xl bg-cardbg/50 border border-gray-800 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white uppercase shadow-lg">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold truncate text-gray-200">{user.name}</h4>
              <p className="text-[11px] text-gray-500 truncate">{user.preferred_role}</p>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-primary/10 text-primary border border-primary/20 font-semibold shadow-inner' 
                  : 'text-gray-400 hover:text-gray-100 hover:bg-cardbg/40 border border-transparent'
                }
              `}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
      >
        <LogOut className="h-5 w-5" />
        Logout
      </button>
    </aside>
  );
};
export default Sidebar;
