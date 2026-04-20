import { NavLink, Outlet, useNavigate, useLocation } from 'react-router';
import { Home, Bell, Map, Users, AlertTriangle, Siren, X, Zap } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { fetchEarthquakes } from '../lib/api';
import type { Earthquake } from '../lib/types';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/map', icon: Map, label: 'Map' },
  { to: '/family', icon: Users, label: 'Family' },
  { to: '/sos', icon: AlertTriangle, label: 'SOS' },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // States for Global Alerts
  const [hasAlert, setHasAlert] = useState(false);
  const [emergency, setEmergency] = useState<Earthquake | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  // Global Alert Monitor
  useEffect(() => {
    let isMounted = true;
    
    const monitorEarthquakes = async () => {
      try {
        const earthquakes = await fetchEarthquakes(10);
        if (!isMounted) return;

        const latest = earthquakes[0];
        if (latest && latest.severity === 'red' && latest.magnitude >= 5.5) {
          // If it's a major event and we haven't shown it yet
          setEmergency(latest);
          setHasAlert(true);
        }
      } catch (err) {
        console.error('Global monitor failed:', err);
      }
    };

    monitorEarthquakes();
    const interval = setInterval(monitorEarthquakes, 60000); // 1 minute check
    
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f0fdf4] flex flex-col max-w-[430px] mx-auto relative shadow-2xl overflow-hidden">
      {/* Content area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto pb-20 scroll-smooth">
        <Outlet />
      </div>

      {/* Global Emergency Siren Overlay */}
      {emergency && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-none">
          <div className="absolute inset-0 bg-red-600/20 backdrop-blur-md animate-pulse"></div>
          <div className="bg-white rounded-3xl w-full shadow-2xl border-4 border-red-500 p-6 pointer-events-auto transform animate-bounce">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200">
                <Siren size={24} className="text-white animate-spin" />
              </div>
              <button 
                onClick={() => setEmergency(null)}
                className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"
              >
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            
            <h2 className="text-red-600 font-black text-2xl mb-1 flex items-center gap-2">
              <Zap size={24} className="text-yellow-400" /> CRITICAL ALERT
            </h2>
            <p className="text-gray-800 font-bold text-lg mb-4">
              M{emergency.magnitude} Earthquakes detected near {emergency.location}
            </p>
            
            <div className="space-y-3">
              <button 
                onClick={() => { setEmergency(null); navigate('/sos'); }}
                className="w-full bg-red-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-red-200 flex items-center justify-center gap-3 active:scale-95 transition-all"
              >
                ENTER EMERGENCY SOS
              </button>
              <button 
                onClick={() => setEmergency(null)}
                className="w-full bg-gray-100 text-gray-500 py-3 rounded-2xl font-bold text-sm"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-green-100 shadow-lg z-50">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map(({ to, icon: Icon, label }) => {
            const isSOS = label === 'SOS';
            const isAlerts = label === 'Alerts';
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-200 relative ${
                    isSOS
                      ? 'bg-red-500 text-white rounded-2xl px-4 py-2 shadow-lg shadow-red-200 -mt-4'
                      : isActive
                      ? 'text-green-600'
                      : 'text-gray-400 hover:text-green-500'
                  }`
                }
              >
                <span className="relative">
                  <Icon size={isSOS ? 22 : 20} strokeWidth={isSOS ? 2.5 : 2} />
                  {isAlerts && hasAlert && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full animate-pulse" />
                  )}
                </span>
                <span className={`text-[10px] font-semibold tracking-wide ${isSOS ? 'text-white' : ''}`}>
                  {label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
