import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield } from 'lucide-react';
import { isOnboarded, getToken, saveUser } from '../lib/storage';
import { apiRequest } from '../lib/apiClient';

export function SplashScreen() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => Math.min(prev + 2, 100));
    }, 40);

    const checkAuthAndNavigate = async () => {
      const token = getToken();
      
      // Wait for at least some progress for aesthetic reasons
      await new Promise(resolve => setTimeout(resolve, 2500));

      if (!token) {
        if (isOnboarded()) {
          navigate('/dashboard'); // Guest or previous session without token
        } else {
          navigate('/login');
        }
        return;
      }

      try {
        // Verify token with backend
        const user = await apiRequest('/auth/me');
        saveUser(user);
        navigate('/dashboard');
      } catch (err) {
        console.error('Session verification failed:', err);
        navigate('/login');
      }
    };

    checkAuthAndNavigate();

    return () => {
      clearInterval(interval);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-96 h-96 rounded-full border border-white/10 animate-ping" style={{ animationDuration: '3s' }} />
        <div className="absolute w-72 h-72 rounded-full border border-white/15 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
        <div className="absolute w-52 h-52 rounded-full border border-white/20 animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
      </div>

      {/* Logo */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="w-28 h-28 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-2xl border border-white/30">
          <Shield size={60} className="text-white" strokeWidth={1.5} />
        </div>
        <div className="text-center">
          <h1 className="text-5xl font-black text-white tracking-tight drop-shadow-lg">QuakeShield</h1>
          <p className="text-green-100 mt-2 tracking-widest text-sm font-medium uppercase">Earthquake Safety System</p>
        </div>

        {/* Loading bar */}
        <div className="w-48 h-1.5 bg-white/20 rounded-full overflow-hidden mt-8">
          <div
            className="h-full bg-white rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
          <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
          <div className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
        </div>
      </div>

      {/* Bottom tag */}
      <div className="absolute bottom-10 text-white/50 text-xs text-center">
        <p>Protecting lives since 2024</p>
        <p className="mt-1">Powered by USGS & EMSC Data</p>
      </div>
    </div>
  );
}
