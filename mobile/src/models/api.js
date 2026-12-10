import { Platform } from 'react-native';

// Use 'localhost' for Web/Chrome; replace with your laptop's IPv4 (e.g. '192.168.1.8') for Expo Go on phone
const HOST = Platform.OS === 'web' ? 'localhost' : '192.168.1.8';
export const API_BASE = `http://${HOST}:5000/api`;

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}