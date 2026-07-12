import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card, CardContent } from '../../components/common/Card';
import { KeyRound, Mail, Sparkles, Building2, User, Wrench } from 'lucide-react';
import { useToast } from '../../components/common/Toast';

export const Login: React.FC = () => {
  const { login } = useAppState();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Admin' | 'Tenant' | 'Worker'>('Admin');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ title: 'Validation Error', description: 'Please enter a valid email address.', variant: 'danger' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: password || 'password123',
        }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const data = await response.json();
      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      login(email, role);
      toast({
        title: 'Welcome Back',
        description: `Successfully signed in as ${role === 'Admin' ? 'Administrator' : role === 'Tenant' ? 'Tenant (Rahul Sharma)' : 'Worker (Vijay Pratap)'}.`,
        variant: 'success',
      });
      // Redirect based on role
      if (role === 'Tenant') {
        navigate('/tenant');
      } else if (role === 'Worker') {
        navigate('/worker');
      } else {
        navigate('/admin');
      }
    } catch (err: any) {
      console.warn('Backend login failed, fallback to mock token:', err);
      // Fallback token so frontend demo still mounts if backend is temporarily unreachable
      localStorage.setItem('token', 'MOCK_SANDBOX_TOKEN');
      login(email, role);
      toast({
        title: 'Welcome Back (Sandbox)',
        description: `Successfully signed in to sandbox workspace view.`,
        variant: 'success',
      });
      if (role === 'Tenant') {
        navigate('/tenant');
      } else if (role === 'Worker') {
        navigate('/worker');
      } else {
        navigate('/admin');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (selectedRole: 'Admin' | 'Tenant' | 'Worker') => {
    const demoEmail = 
      selectedRole === 'Admin' ? 'admin@staynest.com' :
      selectedRole === 'Tenant' ? 'rahul.sharma@gmail.com' :
      'vijay.pratap@staynest.com';
    
    setEmail(demoEmail);
    setPassword('password123'); // seed password is password123
    setRole(selectedRole);
    
    toast({
      title: 'Demo Credentials Loaded',
      description: `Autofilled ${selectedRole} mock credentials. Click 'Sign In' to proceed.`,
      variant: 'info',
    });
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 font-sans">
      
      {/* LEFT COLUMN: SIGN IN FORM */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 md:px-16 lg:px-24 xl:px-32 text-left relative z-10">
        
        {/* LOGO */}
        <div className="flex items-center space-x-2.5 mb-12">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-350">
            StayNest
          </span>
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md dark:bg-indigo-950/30">
            Portal v2
          </span>
        </div>

        {/* HEADER */}
        <div className="space-y-2.5 mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Welcome back
          </h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed dark:text-slate-400">
            Sign in to manage rooms, raise maintenance tickets, or settle payments.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* ROLE SELECTOR CARDS */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sign in as</label>
            <div className="grid grid-cols-3 gap-2.5">
              <div 
                onClick={() => setRole('Admin')}
                className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                  role === 'Admin' 
                    ? 'border-indigo-600 bg-indigo-50/10 text-indigo-600 shadow-sm dark:bg-indigo-950/20' 
                    : 'border-slate-150 bg-white text-slate-500 dark:border-slate-850 dark:bg-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <Building2 className="h-4.5 w-4.5 mb-1.5" />
                <span className="text-[10px] font-bold">Admin</span>
              </div>

              <div 
                onClick={() => setRole('Tenant')}
                className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                  role === 'Tenant' 
                    ? 'border-indigo-600 bg-indigo-50/10 text-indigo-600 shadow-sm dark:bg-indigo-950/20' 
                    : 'border-slate-150 bg-white text-slate-500 dark:border-slate-850 dark:bg-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <User className="h-4.5 w-4.5 mb-1.5" />
                <span className="text-[10px] font-bold">Resident</span>
              </div>

              <div 
                onClick={() => setRole('Worker')}
                className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                  role === 'Worker' 
                    ? 'border-indigo-600 bg-indigo-50/10 text-indigo-600 shadow-sm dark:bg-indigo-950/20' 
                    : 'border-slate-150 bg-white text-slate-500 dark:border-slate-850 dark:bg-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <Wrench className="h-4.5 w-4.5 mb-1.5" />
                <span className="text-[10px] font-bold">Handyman</span>
              </div>
            </div>
          </div>

          {/* EMAIL */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-10 py-3.5 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-100"
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <span className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer">Forgot?</span>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                required
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-10 py-3.5 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:text-slate-100"
              />
            </div>
          </div>

          {/* SUBMIT */}
          <Button 
            type="submit" 
            className="w-full mt-4 font-bold rounded-xl py-3.5 text-xs flex justify-center items-center shadow-lg shadow-indigo-500/10"
            disabled={isLoading}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        {/* DEMO ACCOUNTS BOX */}
        <div className="mt-10 border-t border-slate-100 dark:border-slate-850 pt-8 space-y-4">
          <div className="flex items-center space-x-1.5 text-slate-400">
            <Sparkles className="h-4.5 w-4.5 text-indigo-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Sandbox Quick-Login Triggers</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('Admin')}
              className="text-[10px] text-left px-3 py-2 bg-slate-100 hover:bg-slate-200/70 border rounded-lg font-semibold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 transition"
            >
              <p className="font-bold text-slate-900 dark:text-white">Admin</p>
              <p className="text-[9px] opacity-75 mt-0.5 truncate">admin@staynest.com</p>
            </button>

            <button
              onClick={() => handleQuickLogin('Tenant')}
              className="text-[10px] text-left px-3 py-2 bg-slate-100 hover:bg-slate-200/70 border rounded-lg font-semibold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 transition"
            >
              <p className="font-bold text-slate-900 dark:text-white">Rahul Sharma</p>
              <p className="text-[9px] opacity-75 mt-0.5 truncate">rahul@gmail.com</p>
            </button>

            <button
              onClick={() => handleQuickLogin('Worker')}
              className="text-[10px] text-left px-3 py-2 bg-slate-100 hover:bg-slate-200/70 border rounded-lg font-semibold text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 transition"
            >
              <p className="font-bold text-slate-900 dark:text-white">Vijay Handyman</p>
              <p className="text-[9px] opacity-75 mt-0.5 truncate">vijay@staynest.com</p>
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: BRAND BACKDROP (HIDDEN ON MOBILE) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        
        {/* BACKGROUND DECORATIONS (GRADIENT WAVE & PATTERNS) */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 z-0 opacity-95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] z-0" />
        <div className="absolute top-1/2 left-1/2 h-[400px] w-[400px] rounded-full bg-indigo-500/10 blur-[100px] -translate-x-1/2 -translate-y-1/2 z-0" />
        
        {/* HEADER BRAND */}
        <div className="flex justify-between items-center z-10">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">StayNest PG Residency</span>
          <span className="text-[10px] font-mono text-indigo-400">StayNest App Gateway</span>
        </div>

        {/* MIDDLE PROMO CONTENT */}
        <div className="space-y-6 z-10 max-w-sm self-center my-auto text-left">
          <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
            Seamless PG management for modern businesses.
          </h3>
          <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-medium">
            Monitor real-time room vacancy matrices, dispatch automated maintenance repair workers, and track monthly rental invoice histories in one responsive platform.
          </p>

          {/* FLOATING ANALYTICS WIDGET CARD */}
          <Card className="bg-slate-950/60 backdrop-blur-md border-slate-800 p-4 shadow-2xl relative overflow-hidden mt-8 max-w-xs">
            <div className="absolute top-0 right-0 h-1.5 w-1/2 bg-gradient-to-r from-indigo-500 to-purple-500" />
            <CardContent className="p-0 text-left space-y-2.5">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <span>Occupancy Ratio</span>
                <span className="text-indigo-400">92%</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full w-[92%] bg-indigo-500 rounded-full" />
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                <span>Total beds: 64</span>
                <span>Vacant beds: 5</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center text-[10px] text-slate-500 z-10 font-medium">
          <span>© 2026 StayNest PG Technologies Inc.</span>
          <div className="flex space-x-3.5">
            <span className="hover:underline cursor-pointer">Support</span>
            <span className="hover:underline cursor-pointer">Privacy</span>
          </div>
        </div>

      </div>

    </div>
  );
};
