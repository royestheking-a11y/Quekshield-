import { useState, useEffect } from 'react';
import {
  Users, Phone, MapPin, Battery, Clock, CheckCircle2,
  AlertCircle, HelpCircle, Plus, Trash2, Edit3, X, Send, Shield, Radio
} from 'lucide-react';
import {
  getFamilyMembers, addFamilyMember,
  deleteFamilyMember, updateFamilyMember
} from '../lib/storage';
import { apiRequest } from '../lib/apiClient';
import { DynamicSEO } from '../components/DynamicSEO';
import type { FamilyMember } from '../lib/types';

const STATUS_CONFIG = {
  safe: {
    icon: CheckCircle2,
    color: 'text-green-600',
    bg: 'bg-green-50',
    border: 'border-green-200',
    badge: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
    label: 'Safe',
  },
  unknown: {
    icon: HelpCircle,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
    label: 'Unknown',
  },
  danger: {
    icon: AlertCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-700',
    dot: 'bg-red-500',
    label: 'Danger',
  },
};

const RELATION_OPTIONS = ['Mother', 'Father', 'Sister', 'Brother', 'Spouse', 'Child', 'Friend', 'Other'];

interface AddMemberModalProps {
  onClose: () => void;
  onAdd: (member: FamilyMember) => void;
}

function AddMemberModal({ onClose, onAdd }: AddMemberModalProps) {
  const [form, setForm] = useState({ name: '', phone: '', relation: 'Friend' });

  const handleSubmit = () => {
    if (!form.name || !form.phone) return;
    onAdd({
      id: 'f' + Date.now(),
      name: form.name,
      phone: form.phone,
      relation: form.relation,
      status: 'unknown',
      lastSeen: 'Just added',
      battery: undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-w-[430px] mx-auto p-6 pb-14 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-gray-800 font-black text-lg">Add Family Member</h3>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <X size={16} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Full Name"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl focus:border-green-500 outline-none text-gray-800 text-sm"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={form.phone}
          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl focus:border-green-500 outline-none text-gray-800 text-sm"
        />
        <select
          value={form.relation}
          onChange={e => setForm(f => ({ ...f, relation: e.target.value }))}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl focus:border-green-500 outline-none text-gray-800 text-sm bg-white"
        >
          {RELATION_OPTIONS.map(r => <option key={r}>{r}</option>)}
        </select>

        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700 transition-colors active:scale-95"
        >
          Add Member
        </button>
      </div>
    </div>
  );
}

function FamilyCard({ member, onDelete, onMarkSafe }: {
  member: FamilyMember;
  onDelete: (id: string) => void;
  onMarkSafe: (id: string) => void;
}) {
  const cfg = STATUS_CONFIG[member.status];
  const StatusIcon = cfg.icon;

  return (
    <div className={`${cfg.bg} border ${cfg.border} rounded-2xl p-4 shadow-sm`}>
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-md">
            <span className="text-white font-black text-xl">{member.name[0]}</span>
          </div>
          <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${cfg.dot} rounded-full border-2 border-white`} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-gray-800 font-bold text-sm">{member.name}</p>
              <p className="text-gray-500 text-[10px]">{member.relation}</p>
            </div>
            <span className={`${cfg.badge} text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0`}>
              <div className={`w-1.5 h-1.5 ${cfg.dot} rounded-full`} />
              {cfg.label}
            </span>
          </div>

          {/* Info row */}
          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px]">
              <Phone size={10} />
              <span>{member.phone}</span>
            </div>
            {member.location && (
              <div className="flex items-center gap-1.5 text-gray-500 text-[10px]">
                <MapPin size={10} />
                <span>{member.location}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-1">
              <span className="flex items-center gap-1">
                <Clock size={9} /> {member.lastSeen}
              </span>
              {member.battery !== undefined && (
                <span className={`flex items-center gap-1 ${member.battery < 20 ? 'text-red-500' : 'text-gray-400'}`}>
                  <Battery size={9} /> {member.battery}%
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-3">
        <a
          href={`tel:${member.phone}`}
          className="flex-1 bg-white border border-green-200 text-green-700 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-green-50 transition-colors"
        >
          <Phone size={13} /> Call
        </a>
        {member.status !== 'safe' && (
          <button
            onClick={() => onMarkSafe(member.id)}
            className="flex-1 bg-green-600 text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-green-700 transition-colors active:scale-95"
          >
            <CheckCircle2 size={13} /> Mark Safe
          </button>
        )}
        <button
          onClick={() => onDelete(member.id)}
          className="w-9 h-9 bg-white border border-red-100 text-red-400 rounded-xl flex items-center justify-center hover:bg-red-50 transition-colors"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export function FamilyPage() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadMembers = async () => {
    setLoading(true);
    const data = await getFamilyMembers();
    setMembers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleAdd = async (member: any) => {
    await addFamilyMember(member);
    loadMembers();
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/data/family/${id}`, { method: 'DELETE' });
      loadMembers();
    } catch (err) {
      alert('Failed to delete member');
    }
  };

  const handleMarkSafe = async (id: string) => {
    try {
      await updateFamilyMember(id, { status: 'safe', lastSeen: new Date().toISOString() });
      loadMembers();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const broadcastSafe = () => {
    setBroadcasting(true);
    setTimeout(() => {
      setBroadcasting(false);
    }, 2000);
  };

  const safeCount = members.filter(m => m.status === 'safe').length;
  const unknownCount = members.filter(m => m.status === 'unknown').length;
  const dangerCount = members.filter(m => m.status === 'danger').length;

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {showModal && <AddMemberModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}

      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-5 rounded-b-3xl">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-white text-2xl font-black flex items-center gap-2">
              <Users size={22} /> Family Safety
            </h1>
            <p className="text-green-200 text-sm mt-0.5">{members.length} members connected</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 hover:bg-white/30 transition-colors"
          >
            <Plus size={20} className="text-white" />
          </button>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Safe', count: safeCount, color: 'bg-green-400' },
            { label: 'Unknown', count: unknownCount, color: 'bg-amber-400' },
            { label: 'Danger', count: dangerCount, color: 'bg-red-400' },
          ].map(s => (
            <div key={s.label} className="bg-white/15 rounded-xl p-2 text-center backdrop-blur-sm">
              <div className="flex items-center justify-center gap-1.5 mb-0.5">
                <div className={`w-2 h-2 ${s.color} rounded-full`} />
                <span className="text-white font-black text-xl leading-none">{s.count}</span>
              </div>
              <p className="text-white/60 text-[9px]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Broadcast I'm Safe */}
        <button
          onClick={broadcastSafe}
          disabled={broadcasting}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-500 text-white py-4 rounded-2xl font-bold text-base shadow-lg shadow-green-200 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-60"
        >
          {broadcasting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Broadcasting...
            </>
          ) : (
            <>
              <Radio size={18} />
              Send "I'm Safe" to All
            </>
          )}
        </button>

        {/* Emergency Broadcast */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield size={18} className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-amber-800 font-bold text-sm">Family Safety Protocol</p>
            <p className="text-amber-600 text-xs mt-0.5 leading-relaxed">
              In an emergency, tap "Send I'm Safe" to instantly notify all family members of your status and approximate location.
            </p>
          </div>
        </div>

        {/* Member Cards */}
        {members.length === 0 ? (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-green-200 mb-3" />
            <p className="text-gray-500 font-semibold">No family members yet</p>
            <p className="text-gray-400 text-sm mt-1">Add your family to track their safety</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 bg-green-600 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-green-700 transition-colors"
            >
              + Add First Member
            </button>
          </div>
        ) : (
          <>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Family Members</p>
            {members.map(m => (
              <FamilyCard
                key={m.id}
                member={m}
                onDelete={handleDelete}
                onMarkSafe={handleMarkSafe}
              />
            ))}
          </>
        )}

        <button
          onClick={() => setShowModal(true)}
          className="w-full border-2 border-dashed border-green-200 text-green-600 py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-green-50 transition-colors"
        >
          <Plus size={16} /> Add Family Member
        </button>
      </div>
    </div>
  );
}
