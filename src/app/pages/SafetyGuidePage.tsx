import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Wifi, WifiOff, Search, CheckCircle, Lightbulb, Target, Radio } from 'lucide-react';
import { SURVIVAL_GUIDES } from '../lib/mockData';

const COLOR_MAP: Record<string, { bg: string; light: string; border: string; text: string; badge: string }> = {
  red: { bg: 'bg-red-500', light: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', badge: 'bg-red-100 text-red-700' },
  orange: { bg: 'bg-orange-500', light: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600', badge: 'bg-orange-100 text-orange-700' },
  green: { bg: 'bg-green-500', light: 'bg-green-50', border: 'border-green-200', text: 'text-green-600', badge: 'bg-green-100 text-green-700' },
  yellow: { bg: 'bg-yellow-500', light: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-600', badge: 'bg-yellow-100 text-yellow-700' },
  blue: { bg: 'bg-blue-500', light: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
  purple: { bg: 'bg-purple-500', light: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-700' },
};

interface GuideCardProps {
  guide: typeof SURVIVAL_GUIDES[0];
}

function GuideCard({ guide }: GuideCardProps) {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const cfg = COLOR_MAP[guide.color];

  const toggleStep = (i: number) => {
    setCompleted(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);
  };

  return (
    <div className={`${cfg.light} border ${cfg.border} rounded-2xl overflow-hidden transition-all shadow-sm`}>
      <button
        className="w-full flex items-center gap-4 p-4 text-left"
        onClick={() => setOpen(!open)}
      >
        <div className={`w-14 h-14 ${cfg.bg} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md`}>
          <guide.icon size={28} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-gray-800 font-bold text-sm">{guide.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {guide.steps.length} steps
            </span>
            <span className="flex items-center gap-1 text-[10px] text-gray-400">
              <WifiOff size={9} /> Works offline
            </span>
            {completed.length > 0 && (
              <span className="text-[10px] text-green-600 font-semibold">
                {completed.length}/{guide.steps.length} done
              </span>
            )}
          </div>
        </div>
        <div className={cfg.text}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-black/5 pt-3">
          {/* Progress bar */}
          {completed.length > 0 && (
            <div className="mb-3">
              <div className="h-1.5 bg-white rounded-full overflow-hidden">
                <div
                  className={`h-full ${cfg.bg} rounded-full transition-all`}
                  style={{ width: `${(completed.length / guide.steps.length) * 100}%` }}
                />
              </div>
            </div>
          )}
          <div className="space-y-2">
            {guide.steps.map((step, i) => (
              <button
                key={i}
                onClick={() => toggleStep(i)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all ${
                  completed.includes(i) ? 'bg-green-100 border border-green-200' : 'bg-white border border-gray-100'
                } shadow-sm`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  completed.includes(i) ? 'bg-green-500' : cfg.bg + ' opacity-80'
                }`}>
                  {completed.includes(i) ? (
                    <CheckCircle size={14} className="text-white" />
                  ) : (
                    <span className="text-white text-[10px] font-bold">{i + 1}</span>
                  )}
                </div>
                <p className={`text-sm leading-relaxed ${completed.includes(i) ? 'text-green-700 line-through opacity-70' : 'text-gray-700'}`}>
                  {step}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SafetyGuidePage() {
  const [search, setSearch] = useState('');

  const filtered = SURVIVAL_GUIDES.filter(g =>
    g.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-5 rounded-b-3xl">
        <h1 className="text-white text-2xl font-black mb-1 flex items-center gap-2">
          <BookOpen size={24} /> Survival Guide
        </h1>
        <p className="text-green-200 text-sm mb-4">All guides work offline — no internet needed</p>

        {/* Offline badge */}
        <div className="bg-white/20 rounded-2xl p-3 flex items-center gap-3 backdrop-blur-sm border border-white/30">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <WifiOff size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm flex items-center gap-2">
              Offline Ready <CheckCircle size={14} className="text-green-300" />
            </p>
            <p className="text-green-200 text-xs">All {SURVIVAL_GUIDES.length} guides cached locally</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search guides..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white rounded-2xl border border-green-100 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none text-gray-800 text-sm shadow-sm"
          />
        </div>

        {/* Quick tip */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-3">
          <Lightbulb size={24} className="text-amber-500 mt-1 flex-shrink-0" />
          <p className="text-amber-700 text-xs leading-relaxed">
            <strong>Pro Tip:</strong> Tap any guide to expand it. Check off steps as you practice them. Guides work without internet connection.
          </p>
        </div>

        {/* Guide Cards */}
        {filtered.map(guide => (
          <GuideCard key={guide.id} guide={guide} />
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p>No guides found</p>
          </div>
        )}

        {/* Emergency Action Plan */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-50">
          <h3 className="text-gray-800 font-bold text-sm mb-3 flex items-center gap-2">
          <span className="flex items-center gap-2">
            <Target size={18} className="text-green-600" />
            Emergency Action Plan
          </span>
          </h3>
          <div className="space-y-2">
            {[
              { step: '1', action: 'DROP, COVER, HOLD ON', color: 'bg-red-500' },
              { step: '2', action: 'Wait for shaking to stop', color: 'bg-orange-500' },
              { step: '3', action: 'Check yourself for injuries', color: 'bg-yellow-500' },
              { step: '4', action: 'Move to safe open area', color: 'bg-green-500' },
              { step: '5', action: 'Contact family — send safe signal', color: 'bg-blue-500' },
              { step: '6', action: 'Tune to emergency broadcast', color: 'bg-purple-500' },
            ].map(item => (
              <div key={item.step} className="flex items-center gap-3">
                <div className={`w-7 h-7 ${item.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white font-black text-xs">{item.step}</span>
                </div>
                <p className="text-gray-700 text-sm">{item.action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* USGS Info Box */}
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <p className="text-green-800 font-bold text-sm mb-1 flex items-center gap-2">
            <Radio size={16} /> Data Sources
          </p>
          <p className="text-green-600 text-xs leading-relaxed">
            Safety guidelines compiled from USGS, WHO, Red Cross Bangladesh, and NDMA India. Last updated: April 2026.
          </p>
        </div>
      </div>
    </div>
  );
}
