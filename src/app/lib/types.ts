export interface User {
  id: string;
  name: string;
  email: string;
  location: string;
  isPremium: boolean;
  joinedAt: string;
  avatar?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  phone: string;
  relation: string;
  status: 'safe' | 'unknown' | 'danger';
  lastSeen: string;
  location?: string;
  battery?: number;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  type: 'police' | 'ambulance' | 'fire' | 'family' | 'other';
}

export interface Earthquake {
  id: string;
  magnitude: number;
  location: string;
  depth: number;
  time: string;
  lat: number;
  lng: number;
  distance: string;
  severity: 'green' | 'yellow' | 'red';
  felt: number;
  tsunami: boolean;
}

export interface Shelter {
  id: string;
  name: string;
  type: 'open_space' | 'hospital' | 'camp' | 'food';
  distance: string;
  address: string;
  capacity: number;
  available: number;
  open: boolean;
}

export interface Report {
  id: string;
  type: 'shaking' | 'damage' | 'collapse' | 'road_blocked';
  description: string;
  location: string;
  time: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface AppSettings {
  notifications: boolean;
  soundAlerts: boolean;
  vibration: boolean;
  locationSharing: boolean;
  alertRadius: number;
  minMagnitude: number;
  language: string;
  autoEmergencyMode: boolean;
  familyCheckIn: boolean;
}
