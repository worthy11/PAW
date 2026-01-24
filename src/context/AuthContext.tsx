import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, LoginCredentials, RegisterData, UserRole } from '../types/auth';
import { getBackendType } from '../services/consultationsService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authService, setAuthService] = useState<any>(null);

  const loadAuthService = useCallback(async () => {
    const backend = getBackendType();
    
    if (backend === 'express') {
      const svc = await import('../services/authService');
      setAuthService(svc);
      return svc;
    } else if (backend === 'firebase') {
      const svc = await import('../services/firebaseAuthService');
      setAuthService(svc);
      return svc;
    }
    
    return null;
  }, []);

  const loadUser = useCallback(async () => {
    const backend = getBackendType();
    
    if (backend !== 'express' && backend !== 'firebase') {
      setIsLoading(false);
      return;
    }
    
    const svc = await loadAuthService();
    if (!svc) {
      setIsLoading(false);
      return;
    }
    
    try {
      if (backend === 'express') {
        const { accessToken } = svc.loadTokens();
        if (accessToken) {
          const userData = await svc.getMe();
          setUser(userData);
        }
      } else if (backend === 'firebase') {
        const userData = await svc.getCurrentUser();
        setUser(userData);
        
        svc.onAuthChange((u: User | null) => setUser(u));
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [loadAuthService]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials: LoginCredentials) => {
    let svc = authService;
    if (!svc) {
      svc = await loadAuthService();
    }
    if (!svc) throw new Error('Auth service not available for this backend');
    const response = await svc.login(credentials);
    setUser(response.user || response);
  };

  const register = async (data: RegisterData) => {
    let svc = authService;
    if (!svc) {
      svc = await loadAuthService();
    }
    if (!svc) throw new Error('Auth service not available for this backend');
    const response = await svc.register(data);
    setUser(response.user || response);
  };

  const logout = async () => {
    if (!authService) return;
    await authService.logout();
    setUser(null);
  };

  const hasRole = (...roles: UserRole[]) => {
    const backend = getBackendType();
    if (backend !== 'express' && backend !== 'firebase') {
      return true;
    }
    if (!user) return roles.includes('guest');
    return roles.includes(user.role as UserRole);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
