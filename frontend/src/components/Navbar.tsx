import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Bell, Cpu, Calendar } from 'lucide-react';

interface NavbarProps {
  title: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title }) => {
  const { user } = useAuth();
  
  // Format current local date
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="w-full py-4 px-8 border-b border-gray-800 bg-background/50 backdrop-blur-md flex items-center justify-between sticky top-0 z-40">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white font-sans">{title}</h2>
        <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
          <Calendar className="h-3 w-3" />
          {dateStr}
        </p>
      </div>

      <div className="flex items-center gap-6">
        {/* Model Indicator */}
        {user?.preferred_model && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cardbg border border-gray-800 text-xs text-gray-400">
            <Cpu className="h-3.5 w-3.5 text-secondary" />
            <span>Active Model: <span className="font-semibold text-white capitalize">{user.preferred_model}</span></span>
          </div>
        )}

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-all">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary animate-pulse"></span>
        </button>
      </div>
    </header>
  );
};
export default Navbar;
