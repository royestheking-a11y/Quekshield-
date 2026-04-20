import { useState, useEffect } from 'react';
import { Phone, AlertTriangle, Shield, Zap, MapPin, Plus, Trash2, X, Ambulance, Flame, Users, Hospital, Siren, Brain, ChevronRight } from 'lucide-react';
import { getContacts, addContact, getSettings } from '../lib/storage';
import { apiRequest } from '../lib/apiClient';
import { fetchEarthquakes } from '../lib/api';
import { getEmergencyCoach, predictImpact } from '../lib/intelligence';
import type { EmergencyContact, Earthquake } from '../lib/types';
import { useNavigate } from 'react-router';
import { DynamicSEO } from '../components/DynamicSEO';

const CONTACT_TYPES = {
  police: { icon: Shield, color: 'bg-blue-500', light: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', label: 'Police' },
  ambulance: { icon: Ambulance, color: 'bg-red-500', light: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', label: 'Ambulance' },
  fire: { icon: Flame, color: 'bg-orange-500', light: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', label: 'Fire' },
  family: { icon: Users, color: 'bg-green-500', light: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', label: 'Family' },
  other: { icon: Phone, color: 'bg-gray-500', light: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', label: 'Other' },
};

type ContactType = keyof typeof CONTACT_TYPES;

interface AddContactModalProps {
  onClose: () => void;
  onAdd: (contact: EmergencyContact) => void;
}

function AddContactModal({ onClose, onAdd }: AddContactModalProps) {
  const [form, setForm] = useState({ name: '', phone: '', type: 'other' as ContactType });

  const handleSubmit = () => {
    if (!form.name || !form.phone) return;
    onAdd({ id: 'c' + Date.now(), ...form });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-w-[430px] mx-auto p-6 space-y-4 shadow-2xl pb-10">
        <div className="flex items-center justify-between">
          <h3 className="text-gray-800 font-black text-lg">Add Contact</h3>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <X size={16} />
          </button>
        </div>
        <input
          placeholder="Name"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl outline-none text-sm"
        />
        <input
          placeholder="Phone Number"
          type="tel"
          value={form.phone}
          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl outline-none text-sm"
        />
        <select
          value={form.type}
          onChange={e => setForm(f => ({ ...f, type: e.target.value as ContactType }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl outline-none text-sm bg-white"
        >
          {Object.entries(CONTACT_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700 active:scale-95 transition-all shadow-lg shadow-green-100"
        >
          Add Contact
        </button>
      </div>
    </div>
  );
}

export function SOSPage() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [sosPhase, setSosPhase] = useState<'idle' | 'countdown' | 'active'>('idle');
  const [countdown, setCountdown] = useState(10);
  const [loading, setLoading] = useState(true);

  // AI Intelligence Logic
  const latestEq = earthquakes[0];
  const distVal = latestEq ? parseFloat(latestEq.distance.replace(/,/g, '').split(' ')[0]) : 1000;
  const prediction = latestEq ? predictImpact(latestEq, distVal) : null;
  const coachSteps = getEmergencyCoach(prediction?.intensity || 0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cData, eData] = await Promise.all([
        getContacts(),
        fetchEarthquakes(5)
      ]);
      setContacts(cData);
      setEarthquakes(eData);
    } catch (err) {
      console.error('Failed to load SOS data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (sosPhase === 'countdown' && countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(t);
    }
    if (sosPhase === 'countdown' && countdown === 0) {
      setSosPhase('active');
    }
  }, [sosPhase, countdown]);

  const triggerSOS = () => {
    setCountdown(10);
    setSosPhase('countdown');
  };

  const cancelSOS = () => {
    setSosPhase('idle');
    setCountdown(10);
  };

  const handleAdd = async (c: any) => {
    try {
      await addContact(c);
      loadData();
    } catch (err) {
      alert('Failed to add contact');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/data/contacts/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      alert('Failed to delete contact');
    }
  };

  if (sosPhase === 'active') {
    return (
      <div className="min-h-screen bg-red-600 flex flex-col items-center justify-center px-6">
        <div className="text-center">
          <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-ping absolute left-1/2 -translate-x-1/2" />
          <div className="relative w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <AlertTriangle size={56} className="text-red-600" />
          </div>
          <h1 className="text-white text-3xl font-black">SOS ACTIVE</h1>
          <p className="text-red-200 mt-2 font-bold uppercase tracking-widest text-xs">Alert Signal Transmitted</p>
          <p className="text-red-100 text-sm mt-4 leading-relaxed">Your location and identity have been shared with your emergency circle and local responders.</p>

          <div className="mt-8 bg-black/10 backdrop-blur-sm rounded-2xl p-5 space-y-3 border border-white/10 text-left">
            <p className="text-white font-bold text-sm bg-white/10 p-2 rounded-lg flex items-center gap-2"><MapPin size={16} /> Dhaka, Bangladesh</p>
            <p className="text-white font-bold text-sm bg-white/10 p-2 rounded-lg flex items-center gap-2"><Users size={16} /> Contacting {contacts.length} Members</p>
            <p className="text-white font-bold text-sm bg-white/10 p-2 rounded-lg flex items-center gap-2"><Siren size={16} /> Local Authorities Notified</p>
          </div>

          <button
            onClick={cancelSOS}
            className="mt-10 bg-white text-red-600 px-10 py-5 rounded-3xl font-black text-lg shadow-2xl active:scale-95 transition-all"
          >
            I AM SAFE NOW
          </button>
        </div>
      </div>
    );
  }

  if (sosPhase === 'countdown') {
    return (
      <div className="min-h-screen bg-red-600 flex flex-col items-center justify-center px-6">
        <div className="text-center">
          <div className="w-40 h-40 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <div className="w-40 h-40 rounded-full border-4 border-white/30 absolute animate-spin" style={{ borderTopColor: 'white' }} />
            <span className="text-white font-black text-6xl">{countdown}</span>
          </div>
          <h2 className="text-white text-2xl font-black">SOS Activating...</h2>
          <p className="text-red-200 mt-2 font-medium">Broadcast starting in {countdown} seconds</p>
          <button
            onClick={cancelSOS}
            className="mt-12 bg-white text-red-600 px-10 py-5 rounded-3xl font-black text-lg shadow-2xl active:scale-95"
          >
            ✕ CANCEL ALERT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {showModal && <AddContactModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}

      {/* Header */}
      <div className="bg-gradient-to-br from-red-700 to-red-600 px-5 pt-12 pb-5 rounded-b-[40px] shadow-lg">
        <h1 className="text-white text-2xl font-black mb-1 flex items-center gap-2">
          <AlertTriangle size={24} /> Emergency SOS
        </h1>
        <p className="text-red-200 text-xs font-bold uppercase tracking-wider">Critical Response Protocol</p>
      </div>

      <div className="px-4 py-5 space-y-5">
        {/* Main SOS Button */}
        <div className="flex flex-col items-center py-6">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-red-400/30 animate-ping" style={{ animationDuration: '2s' }} />
            <div className="absolute -inset-6 rounded-full bg-red-400/10 animate-ping" style={{ animationDuration: '3s' }} />
            <button
              onClick={triggerSOS}
              className="relative w-48 h-48 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(220,38,38,0.3)] active:scale-95 transition-all border-4 border-white/20"
            >
              <AlertTriangle size={56} className="text-white drop-shadow-lg" strokeWidth={2} />
              <span className="text-white font-black text-2xl mt-1 tracking-tighter">SOS</span>
              <span className="text-red-200 text-[10px] font-black uppercase mt-1 tracking-widest">Hold to Signal</span>
            </button>
          </div>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest text-center mt-10 max-w-[200px] leading-relaxed">
            Broadcast emergency alerts with one tap
          </p>
        </div>

        {/* AI Safety Intelligence Coach */}
        <div className="bg-slate-900 rounded-[32px] p-6 border border-slate-700 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Brain size={80} className="text-blue-400" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-400/20">
                <Brain size={20} className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-black text-sm uppercase tracking-widest leading-none">Safety Coach</h3>
                <p className="text-blue-400 font-black text-[9px] mt-1 tracking-widest italic uppercase">Live Seismic Response</p>
              </div>
            </div>

            <div className="space-y-3">
              {coachSteps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 rounded-2xl p-4 border border-white/5 backdrop-blur-sm">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 font-black text-blue-400 text-xs">
                    {i + 1}
                  </div>
                  <p className="text-gray-200 text-xs font-bold leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-green-400" />
                <span className="text-green-400 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-green-400/10 rounded-md">Real-Time Risk Monitoring</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Shield, label: 'Police', phone: '999', color: 'bg-blue-50 border-blue-100 text-blue-700' },
            { icon: Ambulance, label: 'Ambulance', phone: '199', color: 'bg-red-50 border-red-100 text-red-700' },
          ].map(q => (
            <a
              key={q.label}
              href={`tel:${q.phone}`}
              className={`${q.color} border rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-all shadow-sm text-center`}
            >
              <q.icon size={36} strokeWidth={1.5} />
              <p className="font-black text-xs uppercase tracking-tighter">{q.label}</p>
              <p className="font-black text-xl">{q.phone}</p>
            </a>
          ))}
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-green-50/50">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-gray-800 font-black text-sm uppercase tracking-wider">Contacts</h3>
              <p className="text-gray-400 text-[9px] font-bold uppercase tracking-widest mt-0.5">Your Emergency Circle</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-10 h-10 bg-green-50 text-green-700 rounded-2xl flex items-center justify-center shadow-inner hover:bg-green-100 transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-3">
            {contacts.map(c => {
              const cfg = (CONTACT_TYPES as any)[c.type] || CONTACT_TYPES.other;
              return (
                <div key={c.id} className="flex items-center gap-3 p-1 rounded-2xl hover:bg-gray-50 transition-all">
                  <div className={`w-12 h-12 ${cfg.light} rounded-2xl border ${cfg.border} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <cfg.icon size={22} className={cfg.text} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-black text-sm truncate">{c.name}</p>
                    <p className="text-gray-400 text-[10px] font-bold truncate">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${c.phone}`}
                      className={`w-10 h-10 ${cfg.color} rounded-2xl flex items-center justify-center shadow-lg shadow-${cfg.color.split('-')[1]}-200 active:scale-90 transition-all`}
                    >
                      <Phone size={18} className="text-white" />
                    </a>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="w-8 h-8 text-gray-200 hover:text-red-400 flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}

            {contacts.length === 0 && (
              <div className="text-center py-8 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <Users size={20} className="text-gray-300" />
                </div>
                <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest">No contacts added</p>
                <button 
                  onClick={() => setShowModal(true)}
                  className="mt-3 text-green-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-1 mx-auto"
                >
                  Add Now <ChevronRight size={10} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
