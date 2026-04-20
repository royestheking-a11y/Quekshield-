import type { User, FamilyMember, EmergencyContact, Report, AppSettings } from './types';
import { apiRequest } from './apiClient';

// Keys still used for session/settings
const KEYS = {
  TOKEN: 'qs_token',
  USER: 'qs_user',
  SETTINGS: 'qs_settings',
  ONBOARDED: 'qs_onboarded',
};

// --- Auth & User ---
export const getToken = () => localStorage.getItem(KEYS.TOKEN);
export const setToken = (token: string) => localStorage.setItem(KEYS.TOKEN, token);
export const clearAuth = () => {
  localStorage.removeItem(KEYS.TOKEN);
  localStorage.removeItem(KEYS.USER);
};
export const clearUser = clearAuth;

export const getUser = (): User | null => {
  const raw = localStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
};

export const saveUser = (user: any) => {
  localStorage.setItem(KEYS.USER, JSON.stringify(user));
};

// --- Family Members (Async) ---
export const getFamilyMembers = async (): Promise<FamilyMember[]> => {
  const token = getToken();
  if (!token) return [];
  
  try {
    return await apiRequest('/data/family');
  } catch (err) {
    console.error('Failed to fetch family members:', err);
    return [];
  }
};

export const addFamilyMember = async (member: Omit<FamilyMember, 'id'>) => {
  return await apiRequest('/data/family', {
    method: 'POST',
    body: JSON.stringify(member),
  });
};

export const updateFamilyMember = async (id: string, updates: Partial<FamilyMember>) => {
  return await apiRequest(`/data/family/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
};

export const deleteFamilyMember = async (id: string) => {
  return await apiRequest(`/data/family/${id}`, { method: 'DELETE' });
};

// --- Emergency Contacts (Async) ---
export const getContacts = async (): Promise<EmergencyContact[]> => {
  const token = getToken();
  if (!token) return [];

  try {
    return await apiRequest('/data/contacts');
  } catch (err) {
    console.error('Failed to fetch contacts:', err);
    return [];
  }
};

export const addContact = async (contact: Omit<EmergencyContact, 'id'>) => {
  return await apiRequest('/data/contacts', {
    method: 'POST',
    body: JSON.stringify(contact),
  });
};

export const deleteContact = async (id: string) => {
  return await apiRequest(`/data/contacts/${id}`, { method: 'DELETE' });
};

// --- Reports (Async) ---
export const getReports = async (): Promise<Report[]> => {
  try {
    return await apiRequest('/data/reports');
  } catch (err) {
    console.error('Failed to fetch reports:', err);
    return [];
  }
};

export const addReport = async (report: Omit<Report, 'id' | 'time' | 'status'>) => {
  return await apiRequest('/data/reports', {
    method: 'POST',
    body: JSON.stringify(report),
  });
};

// --- Settings (Local for now, can be synced later) ---
const defaultSettings: AppSettings = {
  notifications: true,
  soundAlerts: true,
  vibration: true,
  locationSharing: true,
  alertRadius: 500,
  minMagnitude: 4.0,
  language: 'English',
  autoEmergencyMode: true,
  familyCheckIn: true,
};

export const getSettings = (): AppSettings => {
  const raw = localStorage.getItem(KEYS.SETTINGS);
  return raw ? JSON.parse(raw) : defaultSettings;
};

export const saveSettings = (settings: AppSettings) => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
};

export const updateSettings = (updates: Partial<AppSettings>) => {
  const current = getSettings();
  saveSettings({ ...current, ...updates });
};

// Onboarding & Premium
export const isOnboarded = (): boolean => localStorage.getItem(KEYS.ONBOARDED) === 'true';
export const setOnboarded = () => localStorage.setItem(KEYS.ONBOARDED, 'true');
export const isPremium = (): boolean => getUser()?.isPremium || false;
export const setPremium = async (val: boolean) => {
  // Sync with backend if needed, but for now update local and possibly prompt
  const user = getUser();
  if (user) {
    saveUser({ ...user, isPremium: val });
  }
};
