import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Home,
  Wrench,
  CreditCard,
  User,
  Moon,
  Sun,
  ChevronDown,
  LogOut,
} from 'lucide-react';

interface TenantLayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const TenantLayout: React.FC<TenantLayoutProps> = ({ activeTab, setActiveTab, children }) => {
  const { setCurrentUser, darkMode, setDarkMode, logout } = useAppState();
  const navigate = useNavigate();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const handleRoleChange = (role: 'Admin' | 'Tenant' | 'Worker') => {
    setProfileDropdownOpen(false);
    if (role === 'Admin') {
      setCurrentUser({ name: 'Admin', role: 'Admin' });
      navigate('/admin');
    } else if (role === 'Worker') {
      setCurrentUser({ name: 'Vijay Pratap', role: 'Worker' });
      navigate('/worker');
    } else {
      setCurrentUser({ name: 'Rahul Sharma', role: 'Tenant' });
      navigate('/tenant');
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: <Home className="h-5.5 w-5.5" /> },
    { id: 'complaints', label: 'Complaints', icon: <Wrench className="h-5.5 w-5.5" /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard className="h-5.5 w-5.5" /> },
    { id: 'notices', label: 'Notices', icon: <Bell className="h-5.5 w-5.5" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-5.5 w-5.5" /> },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* HEADER NAVBAR */}
      <header className="glass-navbar sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-6 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-600/30">
            S
          </div>
          <div>
            <h1 className="font-extrabold text-sm text-slate-800 dark:text-white tracking-wide">StayNest</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">PG Life Made Easy</p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          {/* Dark Mode toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition"
          >
            {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {/* User profile dropdown for role switcher */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center space-x-2 p-1 px-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition text-left"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop"
                alt="Rahul Sharma"
                className="h-8.5 w-8.5 rounded-full object-cover ring-2 ring-indigo-500/20"
              />
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Rahul Sharma</p>
                <p className="text-[9px] text-slate-500 font-semibold">Room 305 • bed A</p>
              </div>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            
            {profileDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)} />
                <div className="absolute right-0 mt-2.5 w-52 bg-white rounded-2xl border border-slate-100 shadow-premium p-2.5 z-40 dark:bg-slate-950 dark:border-slate-800">
                  <div className="px-3 py-2 border-b border-slate-50 mb-1.5 dark:border-slate-900">
                    <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Sandbox Control</p>
                    <p className="text-[10px] text-slate-400">Switch active preview role:</p>
                  </div>
                  <button
                    onClick={() => handleRoleChange('Admin')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900 transition"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    <span>Admin Portal</span>
                  </button>
                  <button
                    onClick={() => handleRoleChange('Worker')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900 transition"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    <span>Worker Portal</span>
                  </button>

                  <div className="border-t border-slate-100 mt-2.5 pt-2 dark:border-slate-850">
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-extrabold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition flex items-center space-x-2"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER (Centered layout, resembling high-end mobile-first UI) */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* BOTTOM TAB NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-2xl dark:bg-slate-950 dark:border-slate-900 py-2.5">
        <div className="max-w-2xl mx-auto flex items-center justify-around px-4">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-bold mt-1 tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
