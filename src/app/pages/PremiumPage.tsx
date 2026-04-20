import { useState } from 'react';
import { Star, Zap, Shield, Users, Brain, Mic, Home, MessageSquare, Check, X, ChevronRight, PartyPopper, CheckCircle, Building2 } from 'lucide-react';
import { isPremium, setPremium } from '../lib/storage';
import { useNavigate } from 'react-router';

const PREMIUM_FEATURES = [
  { icon: Brain, title: 'AI Damage Prediction', desc: 'Predicts likely damage zones based on magnitude, soil type & building density', tag: 'AI Powered', color: 'text-purple-600', bg: 'bg-purple-50' },
  { icon: Zap, title: 'Ultra-Fast Priority Alerts', desc: 'Receive alerts 2–5 seconds earlier than free users — could save your life', tag: 'Speed', color: 'text-amber-600', bg: 'bg-amber-50' },
  { icon: Users, title: 'Live Family Map Tracking', desc: 'See all family members on a live map during disasters with real-time status', tag: 'Family', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: Home, title: 'Smart Home Integration', desc: 'Auto shut-off gas, unlock doors, and turn on emergency lights via IoT', tag: 'Smart Home', color: 'text-green-600', bg: 'bg-green-50' },
  { icon: Mic, title: 'Voice Emergency Coach', desc: 'AI voice assistant guides you through every step during and after quake', tag: 'AI Voice', color: 'text-red-600', bg: 'bg-red-50' },
  { icon: Shield, title: 'Seismic Forecast — 7 Days', desc: 'Probabilistic risk forecast for your region updated twice daily', tag: 'Forecast', color: 'text-teal-600', bg: 'bg-teal-50' },
  { icon: MessageSquare, title: 'Offline Mesh Messaging', desc: 'Send messages without internet via Bluetooth mesh network to nearby users', tag: 'Offline', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { icon: Star, title: 'Ad-Free Experience', desc: 'Enjoy QuakeShield without any ads — clean and distraction-free interface', tag: 'Premium', color: 'text-pink-600', bg: 'bg-pink-50' },
];

const PLANS = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '$4.99',
    period: '/month',
    badge: null,
    color: 'border-green-200',
    selected: 'border-green-600 bg-green-50',
  },
  {
    id: 'family',
    label: 'Family Plan',
    price: '$9.99',
    period: '/month',
    badge: 'Best Value',
    color: 'border-green-200',
    selected: 'border-green-600 bg-green-50',
    note: 'Up to 5 members',
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: '$39.99',
    period: '/year',
    badge: 'Save 33%',
    color: 'border-amber-200',
    selected: 'border-amber-500 bg-amber-50',
    note: '$3.33/month',
  },
];

const FREE_VS_PREMIUM = [
  { feature: 'Earthquake Alerts', free: true, premium: true },
  { feature: 'Live Alert Map', free: true, premium: true },
  { feature: 'Safety Guides (Offline)', free: true, premium: true },
  { feature: 'Family Safety (3 members)', free: true, premium: true },
  { feature: 'Emergency SOS', free: true, premium: true },
  { feature: 'Unlimited Family Members', free: false, premium: true },
  { feature: 'AI Damage Prediction', free: false, premium: true },
  { feature: 'Priority Alerts (2-5s faster)', free: false, premium: true },
  { feature: 'Live Family Map Tracking', free: false, premium: true },
  { feature: 'Smart Home Integration', free: false, premium: true },
  { feature: 'Voice Emergency Coach', free: false, premium: true },
  { feature: '7-Day Seismic Forecast', free: false, premium: true },
  { feature: 'Ad-Free Experience', free: false, premium: true },
];

export function PremiumPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('family');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const alreadyPremium = isPremium();

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      await setPremium(true);
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error('Failed to upgrade:', err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-700 to-emerald-600 flex flex-col items-center justify-center px-8 text-center">
        <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-2xl mb-6">
          <Star size={48} className="text-amber-500" />
        </div>
        <h2 className="text-white text-3xl font-black mb-2 flex items-center justify-center gap-2">
          You're Premium! <PartyPopper size={32} className="text-amber-300" />
        </h2>
        <p className="text-green-200 text-base">All features unlocked. Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-500 px-5 pt-12 pb-6 rounded-b-3xl relative overflow-hidden">
        {/* Decorative stars */}
        {['top-3 left-4 text-white/20', 'top-8 right-6 text-white/15', 'bottom-4 left-12 text-white/10'].map((cls, i) => (
          <Star key={i} size={i === 0 ? 40 : i === 1 ? 28 : 20} className={`absolute ${cls}`} />
        ))}
        <button onClick={() => navigate(-1)} className="text-white/70 text-sm mb-4 flex items-center gap-1">
          ← Back
        </button>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30">
            <Star size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-white text-2xl font-black">QuakeShield Pro</h1>
            <p className="text-orange-200 text-sm">Maximum protection for you & family</p>
          </div>
        </div>
        {alreadyPremium && (
          <div className="bg-white/20 rounded-2xl p-3 text-center border border-white/30 flex items-center justify-center gap-2">
            <CheckCircle size={18} className="text-green-300" />
            <p className="text-white font-bold">You are already a Premium member!</p>
          </div>
        )}
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Plans */}
        {!alreadyPremium && (
          <div className="space-y-2">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Choose Your Plan</p>
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`w-full border-2 rounded-2xl p-4 text-left transition-all ${
                  selectedPlan === plan.id ? plan.selected : 'border-gray-100 bg-white'
                } shadow-sm`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-800 font-bold text-sm">{plan.label}</p>
                      {plan.badge && (
                        <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded-full">{plan.badge}</span>
                      )}
                    </div>
                    {plan.note && <p className="text-gray-400 text-[10px] mt-0.5">{plan.note}</p>}
                  </div>
                  <div className="text-right">
                    <span className="text-gray-800 font-black text-xl">{plan.price}</span>
                    <span className="text-gray-400 text-xs">{plan.period}</span>
                  </div>
                </div>
              </button>
            ))}

            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-2xl font-black text-base shadow-lg shadow-amber-200 flex items-center justify-center gap-2 hover:from-amber-600 hover:to-orange-600 transition-all active:scale-95 disabled:opacity-60 mt-1"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Star size={18} />
                  Upgrade to Pro — {PLANS.find(p => p.id === selectedPlan)?.price}
                </>
              )}
            </button>
            <p className="text-center text-gray-400 text-[10px]">
              Cancel anytime · Secure payment · 7-day free trial
            </p>
          </div>
        )}

        {/* Premium Features List */}
        <div>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Premium Features</p>
          <div className="space-y-2">
            {PREMIUM_FEATURES.map((f, i) => (
              <div key={i} className={`${f.bg} rounded-2xl p-4 flex items-start gap-3 border border-black/5 shadow-sm`}>
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                  <f.icon size={20} className={f.color} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-gray-800 font-bold text-sm">{f.title}</p>
                    <span className={`${f.color} bg-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-current/20`}>{f.tag}</span>
                  </div>
                  <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 overflow-hidden">
          <div className="grid grid-cols-3 bg-gray-50 border-b border-gray-100 p-3 text-xs font-bold text-gray-600">
            <span>Feature</span>
            <span className="text-center">Free</span>
            <span className="text-center text-amber-600">Premium</span>
          </div>
          <div className="divide-y divide-gray-50">
            {FREE_VS_PREMIUM.map((row, i) => (
              <div key={i} className="grid grid-cols-3 px-3 py-2.5 items-center">
                <span className="text-gray-700 text-xs">{row.feature}</span>
                <span className="flex justify-center">
                  {row.free ? <Check size={14} className="text-green-500" /> : <X size={14} className="text-gray-200" />}
                </span>
                <span className="flex justify-center">
                  {row.premium ? <Check size={14} className="text-amber-500" /> : <X size={14} className="text-gray-200" />}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Enterprise */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4">
          <p className="text-white font-bold text-sm flex items-center gap-2">
            <Building2 size={18} /> Government & NGO Enterprise
          </p>
          <p className="text-slate-400 text-xs mt-1 leading-relaxed">
            Large-scale deployment for government agencies, NGOs, and disaster management organizations. Custom pricing available.
          </p>
          <button className="mt-3 bg-white/10 border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-white/20 transition-colors">
            Contact Enterprise Sales <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
