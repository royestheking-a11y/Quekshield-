import { useState, useEffect } from 'react';
import { FileText, Plus, Camera, MapPin, Clock, CheckCircle, AlertCircle, Loader, X, Waves, Home, Construction, OctagonX } from 'lucide-react';
import { getReports, addReport } from '../lib/storage';
import type { Report } from '../lib/types';

const REPORT_TYPES = {
  shaking: { icon: Waves, label: 'Felt Shaking', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
  damage: { icon: Home, label: 'Damage Report', color: 'bg-orange-50 border-orange-200 text-orange-700' },
  collapse: { icon: Construction, label: 'Building Collapse', color: 'bg-red-50 border-red-200 text-red-700' },
  road_blocked: { icon: OctagonX, label: 'Road Blocked', color: 'bg-blue-50 border-blue-200 text-blue-700' },
};

const STATUS_CONFIG = {
  pending: { icon: Loader, label: 'Pending', color: 'text-amber-600 bg-amber-50' },
  verified: { icon: CheckCircle, label: 'Verified', color: 'text-green-600 bg-green-50' },
  rejected: { icon: AlertCircle, label: 'Rejected', color: 'text-red-600 bg-red-50' },
};

type ReportType = keyof typeof REPORT_TYPES;

function AddReportModal({ onClose, onAdd }: { onClose: () => void; onAdd: (r: Report) => void }) {
  const [form, setForm] = useState({ type: 'shaking' as ReportType, description: '', location: 'Dhaka, Bangladesh' });

  const handleSubmit = () => {
    if (!form.description) return;
    onAdd({
      id: 'r' + Date.now(),
      type: form.type,
      description: form.description,
      location: form.location,
      time: 'Just now',
      status: 'pending',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end">
      <div className="bg-white rounded-t-3xl w-full max-w-[430px] mx-auto p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-gray-800 font-black text-lg">Submit Report</h3>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(REPORT_TYPES) as [ReportType, typeof REPORT_TYPES[ReportType]][]).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setForm(f => ({ ...f, type: key }))}
              className={`p-3 rounded-2xl border-2 text-left transition-all ${
                form.type === key ? 'border-green-500 bg-green-50' : 'border-gray-100 bg-white'
              }`}
            >
              <div className="mb-2">
                <val.icon size={24} className={form.type === key ? 'text-green-600' : 'text-gray-400'} />
              </div>
              <p className="text-gray-700 font-semibold text-xs">{val.label}</p>
            </button>
          ))}
        </div>

        <div className="relative">
          <MapPin size={15} className="absolute left-3 top-3 text-gray-400" />
          <input
            value={form.location}
            onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
            placeholder="Your location"
            className="w-full pl-9 pr-4 py-3 border border-green-100 rounded-2xl outline-none text-sm"
          />
        </div>

        <textarea
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="Describe what you observed... (damage severity, number of people affected, etc.)"
          rows={3}
          className="w-full px-4 py-3 border border-green-100 rounded-2xl outline-none text-sm resize-none"
        />

        <button className="w-full border-2 border-dashed border-green-200 text-green-600 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2">
          <Camera size={16} /> Add Photo Evidence
        </button>

        <button
          onClick={handleSubmit}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700 transition-colors active:scale-95"
        >
          Submit Report
        </button>
      </div>
    </div>
  );
}

export function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await getReports();
      setReports(data);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const load = async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await getReports();
        if (isMounted) setReports(data);
      } catch (err) {
        if (isMounted) console.error('Failed to load reports:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    const interval = setInterval(() => load(true), 30000); // 30s auto-refresh
    
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleAdd = async (r: any) => {
    try {
      await addReport(r);
      loadReports();
    } catch (err) {
      alert('Failed to submit report');
    }
  };

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {showModal && <AddReportModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}

      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-5 rounded-b-3xl">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-white text-2xl font-black flex items-center gap-2">
              <FileText size={22} /> Community Reports
            </h1>
            <p className="text-green-200 text-sm mt-0.5">Help others by reporting damage & hazards</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30"
          >
            <Plus size={20} className="text-white" />
          </button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Total Reports', value: reports.length, color: 'text-gray-700' },
            { label: 'Verified', value: reports.filter(r => r.status === 'verified').length, color: 'text-green-600' },
            { label: 'Pending', value: reports.filter(r => r.status === 'pending').length, color: 'text-amber-600' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-3 text-center shadow-sm border border-green-50">
              <p className={`font-black text-2xl ${s.color}`}>{s.value}</p>
              <p className="text-gray-400 text-[10px]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={() => setShowModal(true)}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-100 active:scale-95 transition-all"
        >
          <Plus size={18} /> Submit New Report
        </button>

        {/* Report List */}
        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Recent Reports</p>
        {reports.map(r => {
          const typeConfig = REPORT_TYPES[r.type];
          const statusConfig = STATUS_CONFIG[r.status];
          const StatusIcon = statusConfig.icon;
          return (
            <div key={r.id} className="bg-white rounded-2xl p-4 shadow-sm border border-green-50">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <typeConfig.icon size={24} className="text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-gray-800 font-bold text-sm">{typeConfig.label}</p>
                    <span className={`${statusConfig.color} text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 flex-shrink-0`}>
                      <StatusIcon size={9} />
                      {statusConfig.label}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{r.description}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-gray-400 text-[10px]">
                      <MapPin size={9} /> {r.location}
                    </span>
                    <span className="flex items-center gap-1 text-gray-400 text-[10px]">
                      <Clock size={9} /> {r.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {reports.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <FileText size={40} className="mx-auto mb-3 opacity-30" />
            <p>No reports yet</p>
            <p className="text-sm mt-1">Be the first to report!</p>
          </div>
        )}
      </div>
    </div>
  );
}
