import { useState, useEffect } from 'react';
import {
  Settings, Bell, Volume2, Vibrate, MapPin, Radio,
  ChevronRight, LogOut, Shield, Star, User, Globe,
  Info, Moon, Sliders
} from 'lucide-react';
import { getUser, getSettings, updateSettings, saveUser, clearUser, isPremium } from '../lib/storage';
import { useNavigate } from 'react-router';
import type { User as UserType, AppSettings } from '../lib/types';

interface ToggleProps {
  enabled: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ enabled, onChange }: ToggleProps) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative w-12 h-6 rounded-full transition-all duration-300 ${enabled ? 'bg-green-500' : 'bg-gray-200'}`}
    >
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${enabled ? 'translate-x-6' : 'translate-x-0'}`} />
    </button>
  );
}

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  right: React.ReactNode;
}

function SettingRow({ icon, label, description, right }: SettingRowProps) {
  return (
    <div className="flex items-center gap-3 py-3.5 px-4">
      <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0 text-green-600">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-gray-800 font-semibold text-sm">{label}</p>
        {description && <p className="text-gray-400 text-[10px] mt-0.5">{description}</p>}
      </div>
      {right}
    </div>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserType | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [premium, setPremiumState] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  useEffect(() => {
    setUser(getUser());
    setSettings(getSettings());
    setPremiumState(isPremium());
  }, []);

  const update = (key: keyof AppSettings, val: any) => {
    updateSettings({ [key]: val });
    setSettings(getSettings());
  };

  const handleSaveName = () => {
    if (user && nameInput.trim()) {
      const updated = { ...user, name: nameInput.trim() };
      saveUser(updated);
      setUser(updated);
    }
    setEditingName(false);
  };

  const handleLogout = () => {
    clearUser();
    navigate('/login');
  };

  if (!settings) return null;

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-5 rounded-b-3xl">
        <h1 className="text-white text-2xl font-black mb-1 flex items-center gap-2">
          <Settings size={22} /> Settings
        </h1>
        <p className="text-green-200 text-sm">Customize QuakeShield for your safety</p>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-md">
              <span className="text-white font-black text-2xl">{user?.name?.[0] || 'U'}</span>
            </div>
            <div className="flex-1">
              {editingName ? (
                <div className="flex gap-2">
                  <input
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    className="flex-1 border border-green-200 rounded-xl px-3 py-1.5 text-sm outline-none"
                    autoFocus
                  />
                  <button onClick={handleSaveName} className="bg-green-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold">
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="text-gray-800 font-bold">{user?.name}</p>
                  <button
                    onClick={() => { setEditingName(true); setNameInput(user?.name || ''); }}
                    className="text-gray-400 hover:text-green-600"
                  >
                    <Settings size={13} />
                  </button>
                </div>
              )}
              <p className="text-gray-500 text-xs mt-0.5">{user?.email || 'Guest Mode'}</p>
              <div className="flex items-center gap-1 text-gray-400 text-[10px] mt-0.5">
                <MapPin size={9} />
                <span>{user?.location}</span>
              </div>
            </div>
            {premium ? (
              <div className="bg-amber-100 text-amber-700 px-2 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1">
                <Star size={10} /> PRO
              </div>
            ) : (
              <button
                onClick={() => navigate('/premium')}
                className="bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded-xl text-[10px] font-bold"
              >
                Upgrade
              </button>
            )}
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-50">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Notifications</p>
          </div>
          <div className="divide-y divide-gray-50">
            <SettingRow
              icon={<Bell size={16} />}
              label="Push Notifications"
              description="Receive earthquake alerts"
              right={<Toggle enabled={settings.notifications} onChange={v => update('notifications', v)} />}
            />
            <SettingRow
              icon={<Volume2 size={16} />}
              label="Sound Alerts"
              description="Play siren on major events"
              right={<Toggle enabled={settings.soundAlerts} onChange={v => update('soundAlerts', v)} />}
            />
            <SettingRow
              icon={<Vibrate size={16} />}
              label="Vibration"
              description="Vibrate on alerts"
              right={<Toggle enabled={settings.vibration} onChange={v => update('vibration', v)} />}
            />
            <SettingRow
              icon={<Shield size={16} />}
              label="Auto Emergency Mode"
              description="Trigger on M5+ nearby quake"
              right={<Toggle enabled={settings.autoEmergencyMode} onChange={v => update('autoEmergencyMode', v)} />}
            />
          </div>
        </div>

        {/* Location & Privacy */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-50">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Location & Privacy</p>
          </div>
          <div className="divide-y divide-gray-50">
            <SettingRow
              icon={<MapPin size={16} />}
              label="Location Sharing"
              description="Share with family during emergencies"
              right={<Toggle enabled={settings.locationSharing} onChange={v => update('locationSharing', v)} />}
            />
            <SettingRow
              icon={<Radio size={16} />}
              label="Family Check-In"
              description="Auto-send status to family"
              right={<Toggle enabled={settings.familyCheckIn} onChange={v => update('familyCheckIn', v)} />}
            />
          </div>
        </div>

        {/* Alert Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-50">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Alert Preferences</p>
          </div>
          <div className="px-4 py-3 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-700 font-semibold text-sm">Alert Radius</p>
                <span className="text-green-600 font-black text-sm">{settings.alertRadius} km</span>
              </div>
              <input
                type="range"
                min={100}
                max={2000}
                step={100}
                value={settings.alertRadius}
                onChange={e => update('alertRadius', parseInt(e.target.value))}
                className="w-full accent-green-600"
              />
              <div className="flex justify-between text-gray-300 text-[10px]">
                <span>100 km</span><span>500 km</span><span>1000 km</span><span>2000 km</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-gray-700 font-semibold text-sm">Min. Magnitude</p>
                <span className="text-green-600 font-black text-sm">M{settings.minMagnitude}</span>
              </div>
              <input
                type="range"
                min={2}
                max={7}
                step={0.5}
                value={settings.minMagnitude}
                onChange={e => update('minMagnitude', parseFloat(e.target.value))}
                className="w-full accent-green-600"
              />
              <div className="flex justify-between text-gray-300 text-[10px]">
                <span>M2</span><span>M3.5</span><span>M5</span><span>M7</span>
              </div>
            </div>
          </div>
        </div>

        {/* App Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-50 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-50">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">App</p>
          </div>
          <div className="divide-y divide-gray-50">
            <SettingRow
              icon={<Globe size={16} />}
              label="Language"
              description="English"
              right={<ChevronRight size={16} className="text-gray-300" />}
            />
            <SettingRow
              icon={<Info size={16} />}
              label="About QuakeShield"
              description="Version 2.1.0"
              right={<ChevronRight size={16} className="text-gray-300" />}
            />
            <button
              onClick={() => navigate('/premium')}
              className="w-full"
            >
              <SettingRow
                icon={<Star size={16} />}
                label="Premium Features"
                description="Upgrade for AI-powered tools"
                right={<ChevronRight size={16} className="text-amber-400" />}
              />
            </button>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full bg-red-50 border border-red-200 text-red-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors active:scale-95"
        >
          <LogOut size={18} /> Sign Out
        </button>

        <div className="text-center text-gray-300 text-[10px] pb-2">
          QuakeShield v2.1.0 · Data from USGS & EMSC<br />
          Your safety data is stored locally on this device
        </div>
      </div>
    </div>
  );
}
