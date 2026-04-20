import { useState, useEffect } from 'react';
import { RealMapView } from '../components/RealMapView';
import { DynamicSEO } from '../components/DynamicSEO';
import { Map as MapIcon, MapPin, Building2, UtensilsCrossed, Tent, Hospital, Navigation, ChevronRight, Filter, TreePine, Soup, Globe } from 'lucide-react';
import { fetchEarthquakes } from '../lib/api';
import { MOCK_SHELTERS } from '../lib/mockData';
import type { Earthquake, Shelter } from '../lib/types';

type MapTab = 'earthquakes' | 'shelters';

const SHELTER_ICONS = {
  open_space: { icon: TreePine, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', label: 'Open Space' },
  hospital: { icon: Hospital, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'Hospital' },
  camp: { icon: Tent, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Relief Camp' },
  food: { icon: Soup, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Food Point' },
};

const SEVERITY_CONFIG = {
  red: { dot: 'bg-red-500', glow: 'shadow-red-400', size: 'w-5 h-5', label: 'Dangerous' },
  yellow: { dot: 'bg-yellow-500', glow: 'shadow-yellow-400', size: 'w-3.5 h-3.5', label: 'Moderate' },
  green: { dot: 'bg-green-500', glow: 'shadow-green-400', size: 'w-2.5 h-2.5', label: 'Minor' },
};

// Convert lat/lng to percentage position on our map container
function latLngToPercent(lat: number, lng: number) {
  const x = ((lng + 180) / 360) * 100;
  const y = ((90 - lat) / 180) * 100;
  return { x, y };
}



function ShelterCard({ shelter }: { shelter: Shelter }) {
  const cfg = SHELTER_ICONS[shelter.type];
  const fillPct = ((shelter.capacity - shelter.available) / shelter.capacity) * 100;
  return (
    <div className={`bg-white border ${cfg.border} rounded-2xl p-4 shadow-sm`}>
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 ${cfg.bg} rounded-2xl flex items-center justify-center flex-shrink-0`}>
          <cfg.icon size={24} className={cfg.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-gray-800 font-bold text-sm leading-tight">{shelter.name}</p>
            <span className={`${shelter.open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0`}>
              {shelter.open ? 'OPEN' : 'CLOSED'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-gray-400 text-[10px] mt-0.5">
            <MapPin size={9} />
            <span className="truncate">{shelter.address}</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className={`${cfg.color} ${cfg.bg} text-[9px] font-semibold px-1.5 py-0.5 rounded-md`}>{cfg.label}</span>
            <span className="text-gray-400 text-[10px] flex items-center gap-0.5">
              <Navigation size={9} /> {shelter.distance}
            </span>
          </div>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
              <span>Capacity: {shelter.available.toLocaleString()}/{shelter.capacity.toLocaleString()}</span>
              <span className={fillPct > 80 ? 'text-red-500' : fillPct > 50 ? 'text-amber-500' : 'text-green-600'}>
                {Math.round(fillPct)}% full
              </span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${fillPct > 80 ? 'bg-red-400' : fillPct > 50 ? 'bg-amber-400' : 'bg-green-500'}`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
      <button className="w-full mt-3 bg-green-600 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-green-700 transition-colors active:scale-95">
        <Navigation size={14} /> Get Directions
      </button>
    </div>
  );
}

export function MapPage() {
  const [tab, setTab] = useState<MapTab>('earthquakes');
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [loading, setLoading] = useState(true);
  const [magFilter, setMagFilter] = useState(0);
  const [shelterFilter, setShelterFilter] = useState<string>('all');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchEarthquakes(50);
        if (isMounted) setEarthquakes(data);
      } catch (err) {
        if (isMounted) console.error('Map load failed:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, []);

  const filteredEq = earthquakes.filter((e: Earthquake) => e.magnitude >= magFilter);

  const filteredShelters = MOCK_SHELTERS.filter(s =>
    shelterFilter === 'all' || s.type === shelterFilter
  );

  return (
    <div className="min-h-full bg-[#f0fdf4]">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-700 to-green-600 px-5 pt-12 pb-5 rounded-b-3xl">
        <h1 className="text-white text-2xl font-black mb-1 flex items-center gap-2">
          <MapIcon size={22} /> Map & Shelters
        </h1>
        <p className="text-green-200 text-sm">Live earthquake map + nearby safe zones</p>

        {/* Tabs */}
        <div className="flex gap-2 mt-4 bg-white/20 p-1 rounded-2xl">
          {(['earthquakes', 'shelters'] as MapTab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all capitalize ${
                tab === t ? 'bg-white text-green-700 shadow-md' : 'text-white/70'
              }`}
            >
              {t === 'earthquakes' ? (
                <span className="flex items-center justify-center gap-2 capitalize">
                  <Globe size={14} /> Earthquake Map
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 capitalize">
                  <Tent size={14} /> Safe Shelters
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="py-4 space-y-3">
        {tab === 'earthquakes' ? (
          <>
            {/* Real Interactive Map */}
            <div className={loading ? 'opacity-50 pointer-events-none' : ''}>
              <RealMapView earthquakes={filteredEq} />
            </div>
            {loading && (
              <div className="mx-4 mt-2 h-1 bg-green-200 overflow-hidden rounded-full">
                <div className="h-full bg-green-600 animate-progress" style={{ width: '30%' }} />
              </div>
            )}

            {/* Magnitude filter */}
            <div className="px-4">
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-semibold text-sm flex items-center gap-2">
                    <Filter size={14} className="text-green-600" /> Magnitude Filter
                  </span>
                  <span className="text-green-600 font-black text-sm">M{magFilter}+</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={7}
                  step={0.5}
                  value={magFilter}
                  onChange={e => setMagFilter(parseFloat(e.target.value))}
                  className="w-full accent-green-600"
                />
                <div className="flex justify-between text-gray-300 text-[10px] mt-1">
                  <span>M0</span><span>M2</span><span>M4</span><span>M6</span><span>M7</span>
                </div>
              </div>
            </div>

            {/* Earthquake List */}
            <div className="px-4 space-y-2">
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">
                {loading ? 'Fetching...' : `${filteredEq.length} Earthquakes shown`}
              </p>
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-14 bg-white animate-pulse rounded-xl border border-gray-100" />
                ))
              ) : filteredEq.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border border-gray-100 text-center">
                  <Globe size={24} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-gray-400 text-xs text-center">No earthquakes in this range</p>
                </div>
              ) : (
                filteredEq.slice(0, 15).map((eq: Earthquake) => (
                  <div key={eq.id} className={`flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm`}>
                    <div className={`w-10 h-10 ${eq.severity === 'red' ? 'bg-red-500' : eq.severity === 'yellow' ? 'bg-amber-500' : 'bg-green-500'} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-black text-xs">M{eq.magnitude}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-800 font-semibold text-xs">{eq.location}</p>
                      <p className="text-gray-400 text-[10px]">{eq.time} · {eq.distance} away</p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${eq.severity === 'red' ? 'bg-red-500' : eq.severity === 'yellow' ? 'bg-amber-500' : 'bg-green-500'}`} />
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="px-4 space-y-3">
            {/* Shelter Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { key: 'all', label: 'All', icon: Globe },
                { key: 'open_space', label: 'Open Space', icon: TreePine },
                { key: 'hospital', label: 'Hospital', icon: Hospital },
                { key: 'camp', label: 'Camp', icon: Tent },
                { key: 'food', label: 'Food Point', icon: Soup },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setShelterFilter(f.key)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    shelterFilter === f.key ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-600 border border-green-100'
                  }`}
                >
                  <f.icon size={13} />
                  {f.label}
                </button>
              ))}
            </div>

            <div className="bg-green-50 border border-green-200 rounded-2xl p-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Navigation size={16} className="text-white" />
              </div>
              <div>
                <p className="text-green-800 font-semibold text-xs">GPS Active</p>
                <p className="text-green-600 text-[10px]">Showing shelters near Dhaka, Bangladesh</p>
              </div>
            </div>

            {filteredShelters.map(s => (
              <ShelterCard key={s.id} shelter={s} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
