/// <reference types="vite/client" />
// Use the Vercel relative path /api for production, fallback to local for dev
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5001/api');

/**
 * Basic fetch wrapper for backend communication
 */
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('qs_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'x-auth-token': token }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (token) {
      localStorage.removeItem('qs_token');
      localStorage.removeItem('qs_user');
      window.location.href = '/login';
      throw new Error('Session expired. Please log in again.');
    }
    // If no token (Guest), just throw an error for the UI to catch
    throw new Error('This feature requires an account');
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
