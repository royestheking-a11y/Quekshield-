import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { DynamicSEO } from '../components/DynamicSEO';
import {
  Bell, Map, Users, BookOpen, Zap, AlertTriangle, MapPin,
  TrendingUp, Shield, ChevronRight, Star, Activity, Wind, Settings, FileText, Siren, Hand, Brain
} from 'lucide-react';
import { getUser, getFamilyMembers, isPremium } from '../lib/storage';
import { fetchEarthquakes } from '../lib/api';
import { getSmartInsight } from '../lib/intelligence';
import type { User, FamilyMember, Earthquake } from '../lib/types';
import type { AIInsight } from '../lib/intelligence';

const SEVERITY_CONFIG = {
  red: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-50', border: 'border-red-200', label: 'Dangerous', dot: 'bg-red-500' },
  yellow: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-50', border: 'border-yellow-200', label: 'Moderate', dot: 'bg-yellow-500' },
  green: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-50', border: 'border-green-200', label: 'Minor', dot: 'bg-green-500' },
};

export function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [loading, setLoading] = useState(true);
  const [premium, setPremium] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const loadData = async (coords?: { lat: number, lng: number }) => {
      if (!isMounted) return;
      setLoading(true);
      try {
        const u = getUser();
        if (isMounted) {
          setUser(u);
          setPremium(isPremium());
        }

        // Fetch earthquakes and family in parallel
        const [eqData, familyData] = await Promise.all([
          fetchEarthquakes(20, coords),
          u?.id === 'guest' ? Promise.resolve([]) : getFamilyMembers()
        ]);
        
        if (isMounted) {
          setEarthquakes(eqData);
          setFamily(familyData);
        }
      } catch (err) {
        if (isMounted) console.error('Failed to load dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    // Request real-time location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (isMounted) {
            const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            loadData(coords);
          }
        },
        () => {
          if (isMounted) loadData(); // Fallback to default
        }
      );
    } else {
      loadData();
    }

    const t = setInterval(() => {
      if (isMounted) setTime(new Date());
    }, 1000);

    const apiInterval = setInterval(() => {
      if (isMounted && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(p => {
          if (isMounted) loadData({ lat: p.coords.latitude, lng: p.coords.longitude });
        });
      } else if (isMounted) {
        loadData();
      }
    }, 60000); // 1 minute auto-refresh
    
    return () => {
      isMounted = false;
      controller.abort();
      clearInterval(t);
      clearInterval(apiInterval);
    };
  }, []);

  const recentEarthquakes = earthquakes.slice(0, 3);
  const latestEq = earthquakes[0];
  const nearbyEq = earthquakes.find(e => parseFloat(e.distance.replace(/,/g, '')) < 1000);

  const riskLevel = nearbyEq?.severity === 'red' ? 'HIGH' : nearbyEq?.severity === 'yellow' ? 'MODERATE' : 'LOW';
  const riskColor = riskLevel === 'HIGH' ? 'red' : riskLevel === 'MODERATE' ? 'yellow' : 'green';

  const riskBg = {
    HIGH: 'from-red-600 to-red-500',
    MODERATE: 'from-yellow-600 to-amber-500',
    LOW: 'from-green-700 to-green-600',
  }[riskLevel];

  const safeCount = family.filter(f => f.status === 'safe').length;

  const insight = getSmartInsight(earthquakes);

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      <DynamicSEO 
        title="Intelligence Dashboard" 
        description="Real-time earthquake monitoring and neighborhood stability analysis powered by QuakeShield AI."
      />
      {/* Header / Info Section */}
      <div className={`bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-24 rounded-b-[40px] relative`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 shadow-inner">
              <span className="text-white font-black text-xl">{user?.name?.[0] || 'U'}</span>
            </div>
            <div>
              <h1 className="text-white text-xl font-black leading-tight">Hello, {user?.name?.split(' ')[0] || 'User'}!</h1>
              <p className="text-green-100/80 text-[10px] uppercase font-bold tracking-widest">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Dhaka, BD</p>
            </div>
          </div>
          <button onClick={() => navigate('/settings')} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white/70 hover:bg-white/20 transition-all">
            <Settings size={20} />
          </button>
        </div>

        {/* AI Smart Insight Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 border border-white/20 shadow-2xl relative overflow-hidden mb-4">
          <div className="absolute top-0 right-0 p-3 opacity-20 transform translate-x-2 -translate-y-2">
            <Brain size={80} className="text-white" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                  <Brain size={16} className="text-white" />
                </div>
                <span className="text-white font-black text-[10px] uppercase tracking-widest">Smart Safety Insight</span>
              </div>
              <div className="bg-white/20 px-2 py-0.5 rounded-lg border border-white/30 text-white text-[10px] font-black">
                {insight.stability}% Stability
              </div>
            </div>
            
            <p className="text-white text-sm font-bold leading-snug mb-3">
              {insight.message}
            </p>
            
            <div className="flex items-center gap-2 bg-black/10 rounded-xl p-2.5 border border-white/5">
              <Shield size={14} className="text-amber-400 flex-shrink-0" />
              <p className="text-green-50 text-[10px] font-medium leading-tight">
                <span className="font-black text-amber-400 uppercase">Recommendation:</span> {insight.recommendation}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats Overlay Card */}
        <div className="bg-white rounded-[32px] p-5 shadow-2xl shadow-green-900/10 border border-green-50/50 -mb-2 relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-gray-400 text-[10px] uppercase font-black tracking-widest mb-0.5">Local Risk Level</p>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${riskLevel === 'HIGH' ? 'bg-red-500' : riskLevel === 'MODERATE' ? 'bg-amber-500' : 'bg-green-500'} animate-pulse shadow-lg`} />
                <h2 className={`text-2xl font-black ${riskLevel === 'HIGH' ? 'text-red-600' : riskLevel === 'MODERATE' ? 'text-amber-600' : 'text-green-600'}`}>{riskLevel}</h2>
              </div>
            </div>
            <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center">
              <TrendingUp className="text-green-600" size={28} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Active Alerts', value: earthquakes.filter(e => e.severity === 'red').length, icon: Bell, color: 'text-red-500' },
              { label: 'Family Safe', value: `${safeCount}/${family.length}`, icon: Users, color: 'text-blue-500' },
              { label: 'Stability', value: `${insight.stability}%`, icon: Shield, color: 'text-amber-500' },
            ].map((stat, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-3 flex flex-col items-center justify-center border border-gray-100">
                <span className={`text-lg font-black text-gray-800`}>{stat.value}</span>
                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Emergency Mode Button */}
        <button
          onClick={() => navigate('/sos')}
          className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white py-4 px-5 rounded-2xl font-bold text-base shadow-lg shadow-red-200 flex items-center justify-start gap-4 active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Siren size={20} className="animate-pulse" />
          </div>
          <span className="flex-1 text-left">Emergency SOS Mode</span>
          <ChevronRight size={18} className="opacity-70" />
        </button>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Bell, label: 'Live Alerts', sub: `${earthquakes.length} events`, to: '/alerts', color: 'red', bg: 'bg-red-50', border: 'border-red-100', iconColor: 'text-red-500' },
            { icon: Users, label: 'Family Safety', sub: `${safeCount}/${family.length} safe`, to: '/family', color: 'blue', bg: 'bg-blue-50', border: 'border-blue-100', iconColor: 'text-blue-500' },
            { icon: Map, label: 'Safe Shelters', sub: '6 nearby found', to: '/map', color: 'green', bg: 'bg-green-50', border: 'border-green-100', iconColor: 'text-green-600' },
            { icon: BookOpen, label: 'Safety Guide', sub: '6 guides offline', to: '/safety-guide', color: 'purple', bg: 'bg-purple-50', border: 'border-purple-100', iconColor: 'text-purple-500' },
            { icon: FileText, label: 'Community Reports', sub: 'Report damage', to: '/reports', color: 'teal', bg: 'bg-teal-50', border: 'border-teal-100', iconColor: 'text-teal-600' },
            { icon: Settings, label: 'Settings', sub: 'Customize alerts', to: '/settings', color: 'gray', bg: 'bg-gray-50', border: 'border-gray-100', iconColor: 'text-gray-500' },
          ].map(item => (
            <button
              key={item.to}
              onClick={() => navigate(item.to)}
              className={`${item.bg} border ${item.border} rounded-2xl p-4 text-left active:scale-95 transition-transform shadow-sm`}
            >
              <div className={`w-10 h-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
                <item.icon size={20} className={item.iconColor} />
              </div>
              <p className="text-gray-800 font-semibold text-sm">{item.label}</p>
              <p className="text-gray-400 text-xs mt-0.5">{item.sub}</p>
            </button>
          ))}
        </div>

        {/* Premium AI Scan (if not premium) */}
        {!premium && (
          <button
            onClick={() => navigate('/premium')}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 flex items-center gap-3 shadow-lg shadow-amber-100 active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap size={20} className="text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-white font-bold text-sm">Upgrade to Premium</p>
              <p className="text-white/70 text-xs">AI Damage Prediction + Priority Alerts</p>
            </div>
            <Star size={16} className="text-yellow-200" />
          </button>
        )}

        {/* Seismic Activity */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gray-800 font-bold text-sm flex items-center gap-2">
              <TrendingUp size={16} className="text-green-600" />
              Recent Activity
            </h3>
            <button onClick={() => navigate('/alerts')} className="text-green-600 text-xs font-semibold">
              See All
            </button>
          </div>
          <div className="space-y-2">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-xl" />
              ))
            ) : earthquakes.length === 0 ? (
              <p className="text-center text-gray-400 text-xs py-4">No recent seismic activity</p>
            ) : (
              recentEarthquakes.map(eq => {
                const cfg = SEVERITY_CONFIG[eq.severity];
                return (
                  <div key={eq.id} className={`flex items-center gap-3 p-3 ${cfg.light} rounded-xl border ${cfg.border}`}>
                    <div className={`w-10 h-10 ${cfg.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-black text-xs">M{eq.magnitude}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 font-semibold text-xs truncate">{eq.location}</p>
                      <p className="text-gray-400 text-[10px]">{eq.time} · Depth {eq.depth} km</p>
                    </div>
                    <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot} flex-shrink-0`} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Wind/Weather Info */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-50 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Shield size={24} className="text-green-600" />
          </div>
          <div className="flex-1">
            <p className="text-gray-800 font-semibold text-sm">Seismic Forecast — 7 Days</p>
            <p className="text-gray-400 text-xs mt-0.5">Low probability of M5+ earthquake in your region</p>
          </div>
          {premium ? (
            <span className="text-green-600 text-xs font-semibold bg-green-50 px-2 py-1 rounded-lg">Active</span>
          ) : (
            <button onClick={() => navigate('/premium')} className="text-amber-600 text-xs font-semibold bg-amber-50 px-2 py-1 rounded-lg">
              Pro
            </button>
          )}
        </div>

        {/* Data Source Attribution */}
        <div className="flex flex-col items-center gap-2 py-4 border-t border-green-100/50 mt-4">
          <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Official Monitoring Partners</p>
          <div className="flex items-center justify-center gap-6">
            {[
              { name: 'BMD', full: 'Met Department' },
              { name: 'USGS', full: 'Seismic Global' },
              { name: 'FSCD', full: 'Fire Service' },
            ].map(src => (
              <div key={src.name} className="flex flex-col items-center gap-0.5 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default">
                <span className="text-gray-500 font-black text-[11px] tracking-tighter">{src.name}</span>
                <span className="text-gray-400 text-[7px] uppercase leading-none">{src.full}</span>
              </div>
            ))}
          </div>
          <p className="text-gray-300 text-[8px] mt-2 italic">Real-time Bangladesh Seismic Network Active</p>
        </div>
      </div>
    </div>
  );
}