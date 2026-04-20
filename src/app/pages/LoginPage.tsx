import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, Mail, Lock, User, Eye, EyeOff, ArrowRight, ChevronRight, Bell, MapPin, Users, Siren, BookOpen } from 'lucide-react';
import { saveUser, setOnboarded, setToken } from '../lib/storage';
import { apiRequest } from '../lib/apiClient';
import { toast } from 'sonner';

type Mode = 'welcome' | 'login' | 'register';

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('welcome');
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (mode === 'register' && !form.name) newErrors.name = 'Name is required';
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email format';
    
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Min 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      
      setToken(data.token);
      saveUser(data.user);
      setOnboarded();
      toast.success('Welcome back to QuakeShield!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      
      setToken(data.token);
      saveUser(data.user);
      setOnboarded();
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    setLoading(true);
    setTimeout(() => {
      saveUser({
        id: 'guest',
        name: 'Guest User',
        email: '',
        location: 'Dhaka, Bangladesh',
        isPremium: false,
        joinedAt: new Date().toISOString(),
      });
      setOnboarded();
      navigate('/dashboard');
    }, 800);
  };

  const handleInputChange = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) {
      setErrors(f => ({ ...f, [field]: '' }));
    }
  };

  if (mode === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 flex flex-col">
        {/* Hero */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16 pb-8">
          <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-2xl border border-white/30 mb-6">
            <Shield size={50} className="text-white" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl font-black text-white text-center tracking-tight">QuakeShield</h1>
          <p className="text-green-100 text-center mt-3 leading-relaxed">
            Your intelligent earthquake safety companion. Stay protected, stay connected.
          </p>

          <div className="flex flex-wrap gap-2 justify-center mt-8">
            {[
              { icon: Bell, label: 'Live Alerts' },
              { icon: MapPin, label: 'Shelter Finder' },
              { icon: Users, label: 'Family Safety' },
              { icon: Siren, label: 'Emergency SOS' },
              { icon: BookOpen, label: 'Survival Guide' }
            ].map(f => (
              <span key={f.label} className="bg-white/20 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/20 flex items-center gap-1.5">
                <f.icon size={13} />
                {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-6 pb-12 space-y-3">
          <button
            onClick={() => setMode('register')}
            className="w-full bg-white text-green-700 py-4 rounded-2xl font-bold text-base shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 hover:bg-green-50 transition-all active:scale-95"
          >
            Get Started — It's Free
            <ArrowRight size={18} />
          </button>
          <button
            onClick={() => setMode('login')}
            className="w-full bg-white/20 text-white py-4 rounded-2xl font-bold text-base border border-white/30 hover:bg-white/30 transition-all active:scale-95"
          >
            I Already Have an Account
          </button>
          <button
            onClick={handleGuest}
            className="w-full text-white/70 py-3 text-sm hover:text-white transition-colors flex items-center justify-center gap-1"
          >
            Continue as Guest <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0fdf4] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-6 pt-14 pb-10 rounded-b-3xl">
        <button onClick={() => setMode('welcome')} className="text-white/70 text-sm mb-6 flex items-center gap-1">
          ← Back
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Shield size={26} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-green-200 text-sm">
              {mode === 'login' ? 'Sign in to your account' : 'Join QuakeShield today'}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 pt-8 space-y-5">
        {mode === 'register' && (
          <div className="space-y-1">
            <div className="relative">
              <User size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${errors.name ? 'text-red-400' : 'text-gray-400'}`} />
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={e => handleInputChange('name', e.target.value)}
                className={`w-full pl-11 pr-4 py-4 bg-white rounded-2xl border ${errors.name ? 'border-red-200 focus:border-red-500' : 'border-green-100 focus:border-green-500'} focus:ring-2 focus:ring-green-100 outline-none text-gray-800 shadow-sm transition-all`}
              />
            </div>
            {errors.name && <p className="text-red-500 text-[10px] font-bold pl-2">{errors.name}</p>}
          </div>
        )}

        <div className="space-y-1">
          <div className="relative">
            <Mail size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${errors.email ? 'text-red-400' : 'text-gray-400'}`} />
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={e => handleInputChange('email', e.target.value)}
              className={`w-full pl-11 pr-4 py-4 bg-white rounded-2xl border ${errors.email ? 'border-red-200 focus:border-red-500' : 'border-green-100 focus:border-green-500'} focus:ring-2 focus:ring-green-100 outline-none text-gray-800 shadow-sm transition-all`}
            />
          </div>
          {errors.email && <p className="text-red-500 text-[10px] font-bold pl-2">{errors.email}</p>}
        </div>

        <div className="space-y-1">
          <div className="relative">
            <Lock size={18} className={`absolute left-4 top-1/2 -translate-y-1/2 ${errors.password ? 'text-red-400' : 'text-gray-400'}`} />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={e => handleInputChange('password', e.target.value)}
              className={`w-full pl-11 pr-12 py-4 bg-white rounded-2xl border ${errors.password ? 'border-red-200 focus:border-red-500' : 'border-green-100 focus:border-green-500'} focus:ring-2 focus:ring-green-100 outline-none text-gray-800 shadow-sm transition-all`}
            />
            <button
              onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-[10px] font-bold pl-2">{errors.password}</p>}
        </div>

        {mode === 'login' && (
          <div className="text-right">
            <button className="text-green-600 text-[11px] font-black uppercase tracking-wider">Forgot Password?</button>
          </div>
        )}

        <button
          onClick={mode === 'login' ? handleLogin : handleRegister}
          disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-base shadow-lg shadow-green-200 flex items-center justify-center gap-2 hover:bg-green-700 transition-all active:scale-95 disabled:opacity-60 mt-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              {mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-green-100" />
          <span className="text-gray-400 text-[10px] font-black uppercase">OR</span>
          <div className="flex-1 h-px bg-green-100" />
        </div>

        <button
          onClick={handleGuest}
          className="w-full border-2 border-green-200 text-green-700 py-4 rounded-2xl font-black text-[12px] uppercase tracking-widest hover:bg-green-50 transition-all active:scale-95"
        >
          Continue as Guest
        </button>

        <p className="text-center text-gray-500 text-xs font-medium pt-2">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setErrors({});
            }}
            className="text-green-600 font-extrabold"
          >
            {mode === 'login' ? 'SIGN UP' : 'SIGN IN'}
          </button>
        </p>
      </div>
    </div>
  );
}
