import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  CheckCircle,
  Star,
  ChevronDown,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react';

interface WorkerLayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const WorkerLayout: React.FC<WorkerLayoutProps> = ({ activeTab, setActiveTab, children }) => {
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
    } else if (role === 'Tenant') {
      setCurrentUser({ name: 'Rahul Sharma', role: 'Tenant' });
      navigate('/tenant');
    } else {
      setCurrentUser({ name: 'Vijay Pratap', role: 'Worker' });
      navigate('/worker');
    }
  };

  const navItems = [
    { id: 'jobs', label: 'My Jobs', icon: <ClipboardList className="h-5 w-5" /> },
    { id: 'completed', label: 'Completed', icon: <CheckCircle className="h-5 w-5" /> },
    { id: 'stats', label: 'Performance', icon: <Star className="h-5 w-5" /> },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* HEADER NAVBAR */}
      <header className="glass-navbar sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-6 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-amber-500/30">
            W
          </div>
          <div>
            <h1 className="font-extrabold text-sm text-slate-800 dark:text-white tracking-wide font-sans">StayNest Work</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Worker Workspace</p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          {/* Dark Mode */}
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
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
                alt="Vijay Pratap"
                className="h-8.5 w-8.5 rounded-full object-cover ring-2 ring-amber-500/20"
              />
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Vijay Pratap</p>
                <p className="text-[9px] text-slate-500 font-semibold">General Electrician</p>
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
                    onClick={() => handleRoleChange('Tenant')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900 transition"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Tenant Portal</span>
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

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 pb-24 overflow-y-auto">
        {children}
      </main>

      {/* BOTTOM TAB BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-2xl dark:bg-slate-950 dark:border-slate-900 py-2.5">
        <div className="max-w-2xl mx-auto flex items-center justify-around px-4">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center w-20 py-1 rounded-xl transition ${
                  isActive
                    ? 'text-amber-500'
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
