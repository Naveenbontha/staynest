import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Home,
  Users,
  Wrench,
  CreditCard,
  UserCheck,
  Package,
  HardHat,
  Bell,
  BarChart3,
  Settings,
  Search,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  X,
  LogOut,
} from 'lucide-react';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, setCurrentUser, darkMode, setDarkMode, notices, complaints, logout } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const sidebarItems: SidebarItem[] = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: 'Rooms', path: '/admin/rooms', icon: <Home className="h-5 w-5" /> },
    { name: 'Tenants', path: '/admin/tenants', icon: <Users className="h-5 w-5" /> },
    { name: 'Maintenance', path: '/admin/maintenance', icon: <Wrench className="h-5 w-5" /> },
    { name: 'Payments', path: '/admin/payments', icon: <CreditCard className="h-5 w-5" /> },
    { name: 'Visitors', path: '/admin/visitors', icon: <UserCheck className="h-5 w-5" /> },
    { name: 'Inventory', path: '/admin/inventory', icon: <Package className="h-5 w-5" /> },
    { name: 'Workers', path: '/admin/workers', icon: <HardHat className="h-5 w-5" /> },
    { name: 'Notices', path: '/admin/notices', icon: <Bell className="h-5 w-5" /> },
    { name: 'Reports', path: '/admin/reports', icon: <BarChart3 className="h-5 w-5" /> },
    { name: 'Settings', path: '/admin/settings', icon: <Settings className="h-5 w-5" /> },
  ];

  const handleRoleChange = (role: 'Admin' | 'Tenant' | 'Worker') => {
    setProfileDropdownOpen(false);
    if (role === 'Tenant') {
      setCurrentUser({ name: 'Rahul Sharma', role: 'Tenant' });
      navigate('/tenant');
    } else if (role === 'Worker') {
      setCurrentUser({ name: 'Vijay Pratap', role: 'Worker' });
      navigate('/worker');
    } else {
      setCurrentUser({ name: 'Admin', role: 'Admin' });
      navigate('/admin');
    }
  };

  const pendingComplaintsCount = complaints.filter(c => c.status === 'New' || c.status === 'Assigned').length;

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 px-6 py-5 border-b border-slate-800">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-600/30">
            S
          </div>
          <div>
            <h1 className="font-extrabold text-base text-white tracking-wide">StayNest</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Hostel Admin</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'hover:bg-slate-800/60 hover:text-white text-slate-400'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
                {item.name === 'Maintenance' && pendingComplaintsCount > 0 && (
                  <span className="ml-auto bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {pendingComplaintsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer/Logout switcher */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/40">
            <div className="flex items-center space-x-2">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
                alt="Admin avatar"
                className="h-8 w-8 rounded-lg object-cover"
              />
              <div className="text-left">
                <p className="text-xs font-bold text-white">Super Admin</p>
                <p className="text-[10px] text-slate-500">StayNest Admin</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE MENU PANEL (Overlay) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative flex flex-col w-64 max-w-sm bg-slate-900 text-slate-300 border-r border-slate-800 p-5 h-full animate-slide-in">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold">S</div>
                  <span className="font-bold text-white">StayNest</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-6 w-6" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {sidebarItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* MAIN VIEW CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* NAVBAR */}
        <header className="glass-navbar sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-6 shrink-0">
          {/* Left: Mobile hamburger & Search bar */}
          <div className="flex items-center space-x-4 flex-1">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900"
            >
              <Menu className="h-5.5 w-5.5" />
            </button>

            {/* Search Bar */}
            <div className="hidden sm:flex items-center relative w-64">
              <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search rooms, tenants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 placeholder-slate-400 text-sm pl-10 pr-4 py-2 rounded-xl border border-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition dark:bg-slate-900 dark:border-slate-800/80 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>
          </div>

          {/* Right: Notifications, Dark mode, User Avatar & Role Switcher */}
          <div className="flex items-center space-x-3.5">
            {/* Dark Mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition"
              >
                <Bell className="h-5 w-5" />
                {notices.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-950" />
                )}
              </button>
              {notifDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2.5 w-80 bg-white rounded-2xl border border-slate-100 shadow-premium p-4 z-40 dark:bg-slate-950 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-50 pb-2 dark:border-slate-900">
                      <span className="font-bold text-sm text-slate-800 dark:text-slate-200">Alerts & Notices</span>
                      <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full dark:bg-indigo-950 dark:text-indigo-400">
                        {notices.length} New
                      </span>
                    </div>
                    <div className="space-y-2.5 max-h-64 overflow-y-auto">
                      {notices.map((n) => (
                        <div key={n.id} className="text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/60 transition">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{n.title}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{n.content}</p>
                          <span className="text-[8px] font-bold text-slate-400 mt-1 block">{n.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown & Role switcher */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2.5 p-1 px-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition"
              >
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
                  alt="Admin avatar"
                  className="h-8.5 w-8.5 rounded-lg object-cover ring-2 ring-indigo-600/10"
                />
                <div className="hidden md:block text-left">
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Admin</p>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">Super Admin</p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {profileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2.5 w-52 bg-white rounded-2xl border border-slate-100 shadow-premium p-2.5 z-40 dark:bg-slate-950 dark:border-slate-800">
                    <div className="px-3 py-2 border-b border-slate-50 mb-1.5 dark:border-slate-900">
                      <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Switch Workspace View</p>
                      <p className="text-[10px] text-slate-400">Select active sandbox role:</p>
                    </div>
                    <button
                      onClick={() => handleRoleChange('Admin')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
                        currentUser.role === 'Admin' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                      <span>Admin Dashboard</span>
                    </button>
                    <button
                      onClick={() => handleRoleChange('Tenant')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
                        currentUser.role === 'Tenant' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Tenant (Rahul S.)</span>
                    </button>
                    <button
                      onClick={() => handleRoleChange('Worker')}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
                        currentUser.role === 'Worker' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      <span>Worker (Vijay P.)</span>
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

        {/* CONTENT PORTAL */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
};
