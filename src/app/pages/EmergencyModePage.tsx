import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AlertTriangle, X, Volume2 } from 'lucide-react';

const STEPS = ['DROP', 'COVER', 'HOLD ON'];
const STEP_ICONS = ['🪂', '🛡️', '✊'];
const STEP_DESCRIPTIONS = [
  'Drop to your hands and knees immediately. This protects you from being knocked down.',
  'Cover your head and neck with your arms. Get under a sturdy table if possible.',
  'Hold on until the shaking stops. Stay in place and protect yourself.',
];

const INSTRUCTIONS = [
  '⚠️ Move away from windows and exterior walls',
  '🚪 Do NOT use elevators or run outside',
  '🛋️ If in bed, stay there and protect your head with a pillow',
  '🚗 If driving, pull over safely and stay inside the vehicle',
  '🏙️ If outdoors, move away from buildings and power lines',
];

export function EmergencyModePage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [countdown, setCountdown] = useState(30);
  const [phase, setPhase] = useState<'shaking' | 'after'>('shaking');
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const countdownTimer = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(countdownTimer);
          setPhase('after');
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    const stepTimer = setInterval(() => {
      setCurrentStep(s => (s + 1) % 3);
    }, 3000);

    const pulseTimer = setInterval(() => {
      setPulse(p => !p);
    }, 800);

    return () => {
      clearInterval(countdownTimer);
      clearInterval(stepTimer);
      clearInterval(pulseTimer);
    };
  }, []);

  if (phase === 'after') {
    return (
      <div className="min-h-screen bg-amber-600 flex flex-col px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-white text-2xl font-black">After Shaking</h1>
            <p className="text-amber-200 text-sm">Follow these steps carefully</p>
          </div>
          <button
            onClick={() => navigate('/sos')}
            className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30"
          >
            <X size={18} className="text-white" />
          </button>
        </div>

        <div className="flex-1 space-y-3">
          {[
            { step: '1', action: 'Check yourself for injuries', detail: 'Do not attempt to move if seriously injured' },
            { step: '2', action: 'Look for hazards', detail: 'Gas leaks, electrical damage, structural damage' },
            { step: '3', action: 'Move to safe open area', detail: 'Away from buildings, power lines & trees' },
            { step: '4', action: 'Notify family members', detail: 'Send "I\'m Safe" signal via QuakeShield' },
            { step: '5', action: 'Listen for official guidance', detail: 'Emergency broadcast on radio/TV' },
            { step: '6', action: 'Expect aftershocks', detail: 'Be prepared to DROP, COVER, HOLD again' },
          ].map(item => (
            <div key={item.step} className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/20 flex items-start gap-3">
              <div className="w-8 h-8 bg-white/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <span className="text-white font-black text-sm">{item.step}</span>
              </div>
              <div>
                <p className="text-white font-bold text-sm">{item.action}</p>
                <p className="text-amber-200 text-xs mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={() => navigate('/sos')}
            className="w-full bg-red-600 text-white py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-xl"
          >
            <AlertTriangle size={20} /> Send SOS Alert
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-white text-amber-700 py-4 rounded-2xl font-black text-base"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${pulse ? 'bg-red-600' : 'bg-red-700'}`}>
      {/* Top Warning Banner */}
      <div className="bg-red-900 px-5 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${pulse ? 'bg-red-300' : 'bg-red-500'} animate-pulse`} />
            <span className="text-red-200 text-sm font-bold uppercase tracking-wider">EARTHQUAKE DETECTED</span>
          </div>
          <button
            onClick={() => navigate('/sos')}
            className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center"
          >
            <X size={16} className="text-white" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-4">
          <div className="bg-white/20 rounded-2xl px-4 py-2 text-center">
            <p className="text-white/60 text-[9px] uppercase">Magnitude</p>
            <p className="text-white font-black text-3xl">6.2</p>
          </div>
          <div className="bg-white/20 rounded-2xl px-4 py-2 text-center">
            <p className="text-white/60 text-[9px] uppercase">Depth</p>
            <p className="text-white font-black text-3xl">35<span className="text-lg">km</span></p>
          </div>
          <div className="bg-white/20 rounded-2xl px-4 py-2 text-center flex-1">
            <p className="text-white/60 text-[9px] uppercase">Shaking Ends In</p>
            <p className={`font-black text-3xl ${countdown <= 10 ? 'text-yellow-300' : 'text-white'}`}>
              {countdown}s
            </p>
          </div>
        </div>
      </div>

      {/* Main Action */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-6">
        {/* Step indicator */}
        <div className="flex gap-2 mb-6">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i === currentStep ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>

        {/* Big step icon */}
        <div className={`w-36 h-36 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-6 border-2 border-white/30 shadow-2xl transition-all duration-500 ${pulse ? 'scale-105' : 'scale-100'}`}>
          <span className="text-7xl">{STEP_ICONS[currentStep]}</span>
        </div>

        <h2 className="text-white text-5xl font-black tracking-widest mb-3">
          {STEPS[currentStep]}
        </h2>
        <p className="text-red-200 text-base leading-relaxed max-w-xs">
          {STEP_DESCRIPTIONS[currentStep]}
        </p>

        {/* Countdown ring */}
        <div className="mt-8 relative">
          <svg width="80" height="80" className="rotate-[-90deg]">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
            <circle
              cx="40" cy="40" r="34"
              fill="none"
              stroke="white"
              strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - countdown / 30)}`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-black text-xl">{countdown}</span>
          </div>
        </div>
      </div>

      {/* Bottom Instructions */}
      <div className="px-5 pb-6 space-y-2">
        <p className="text-white/60 text-xs font-bold uppercase tracking-wider text-center mb-3">⚡ Critical Instructions</p>
        <div className="space-y-1.5">
          {INSTRUCTIONS.slice(0, 3).map((inst, i) => (
            <div key={i} className="bg-white/15 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/10">
              <p className="text-white text-xs">{inst}</p>
            </div>
          ))}
        </div>

        {/* Quick action buttons */}
        <div className="flex gap-2 pt-2">
          <button className="flex-1 bg-white/20 border border-white/30 text-white py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5">
            <Volume2 size={14} /> Siren On
          </button>
          <button
            onClick={() => navigate('/sos')}
            className="flex-1 bg-white text-red-700 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <AlertTriangle size={14} /> SOS
          </button>
        </div>
      </div>
    </div>
  );
}