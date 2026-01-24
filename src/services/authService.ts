import type { User, LoginCredentials, RegisterData } from '../types/auth';

const BASE_URL = import.meta.env.VITE_EXPRESS_SERVER_URL || 'http://localhost:5000/api';

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  persistence?: string;
}

let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

function getStorage() {
  const persistence = localStorage.getItem('persistence') || 'local';
  return persistence === 'session' ? sessionStorage : localStorage;
}

export function loadTokens() {
  const storage = getStorage();
  accessToken = storage.getItem('accessToken');
  refreshToken = storage.getItem('refreshToken');
  return { accessToken, refreshToken };
}

function saveTokens(access: string, refresh: string, persistence?: string) {
  if (persistence) {
    localStorage.setItem('persistence', persistence);
  }
  const storage = getStorage();
  storage.setItem('accessToken', access);
  storage.setItem('refreshToken', refresh);
  accessToken = access;
  refreshToken = refresh;
}

function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  accessToken = null;
  refreshToken = null;
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshToken) return false;
  
  if (refreshPromise) return refreshPromise;
  
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      
      if (!res.ok) {
        clearTokens();
        return false;
      }
      
      const data = await res.json();
      saveTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      clearTokens();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  
  return refreshPromise;
}

export async function api<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const makeRequest = async (token: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  };
  
  let res = await makeRequest(accessToken);
  
  if (res.status === 401) {
    const data = await res.json().catch(() => ({}));
    if (data.code === 'TOKEN_EXPIRED' && refreshToken) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        res = await makeRequest(accessToken);
      }
    }
  }
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
    throw new Error(err.message);
  }
  
  return res.json();
}

export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Login failed');
  }
  
  const data: AuthResponse = await res.json();
  saveTokens(data.accessToken, data.refreshToken, data.persistence);
  return data;
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Registration failed');
  }
  
  const response: AuthResponse = await res.json();
  saveTokens(response.accessToken, response.refreshToken);
  return response;
}

export async function logout(): Promise<void> {
  try {
    await api('/auth/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  clearTokens();
}

export async function getMe(): Promise<User> {
  return api<User>('/auth/me');
}

export function isAuthenticated(): boolean {
  loadTokens();
  return !!accessToken;
}
