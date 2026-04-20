import { useEffect, useRef } from 'react';
import type { Earthquake } from '../lib/types';

// Declare Leaflet global object (available via CDN)
declare const L: any;

interface RealMapViewProps {
  earthquakes: Earthquake[];
  center?: [number, number];
  zoom?: number;
}

export function RealMapView({ earthquakes, center = [23.8103, 90.4125], zoom = 4 }: RealMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    mapInstanceRef.current = L.map(mapRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: false,
      attributionControl: false
    });

    // Add Dark Matter Tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(mapInstanceRef.current);

    // Reposition zoom controls
    L.control.zoom({ position: 'bottomleft' }).addTo(mapInstanceRef.current);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add Earthquake markers
    earthquakes.forEach(eq => {
      const color = eq.severity === 'red' ? '#ef4444' : eq.severity === 'yellow' ? '#f59e0b' : '#10b981';
      
      const marker = L.circleMarker([eq.lat, eq.lng], {
        radius: eq.severity === 'red' ? 10 : eq.severity === 'yellow' ? 7 : 5,
        fillColor: color,
        color: '#fff',
        weight: 1,
        opacity: 0.8,
        fillOpacity: 0.6
      }).addTo(mapInstanceRef.current);

      marker.bindPopup(`
        <div style="font-family: sans-serif; padding: 5px;">
          <h4 style="margin: 0 0 5px 0; color: ${color}; font-weight: 800;">M${eq.magnitude} — ${eq.severity.toUpperCase()}</h4>
          <p style="margin: 0; font-size: 11px; font-weight: 600; color: #4b5563;">${eq.location}</p>
          <p style="margin: 3px 0 0 0; font-size: 10px; color: #9ca3af;">${eq.time} · Depth ${eq.depth}km</p>
        </div>
      `, {
        closeButton: false,
        className: 'custom-popup'
      });

      markersRef.current.push(marker);
    });

    // Add "You" marker (Dhaka)
    const youIcon = L.divIcon({
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-6 h-6 bg-blue-500/20 rounded-full animate-ping"></div>
          <div class="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-lg"></div>
        </div>
      `,
      className: '',
      iconSize: [24, 24]
    });

    const userMarker = L.marker([23.8103, 90.4125], { icon: youIcon }).addTo(mapInstanceRef.current);
    markersRef.current.push(userMarker);

  }, [earthquakes]);

  return (
    <div className="relative mx-4 mt-1">
      <div 
        ref={mapRef} 
        className="h-[240px] w-full rounded-2xl shadow-xl overflow-hidden border border-slate-700/50"
        style={{ background: '#111827' }}
      />
      {/* CSS for better shadows and popups */}
      <style>{`
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .leaflet-popup-content {
          margin: 8px 12px;
          width: auto !important;
        }
        .leaflet-popup-tip {
          background: white;
        }
      `}</style>
    </div>
  );
}
