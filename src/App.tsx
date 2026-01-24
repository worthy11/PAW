import { useState } from "react";
import "./App.css";
import PatientView from "./components/PatientView";
import DoctorView from "./components/DoctorView";
import AdminPanel from "./components/AdminPanel";
import BackendSelector from "./components/BackendSelector";
import Login from "./components/Login";
import Register from "./components/Register";
import GuestView from "./components/GuestView";
import { AuthProvider, useAuth } from "./context/AuthContext";
import {
  getBackendType,
  setBackendType,
  clearBackendType,
  resetServiceCache,
  type BackendType,
} from "./services/consultationsService";

const backendLabels: Record<BackendType, string> = {
  local: "LocalStorage",
  "json-server": "JSON Server",
  firebase: "Firebase",
  express: "Express + MongoDB",
};

const requiresAuth = (backend: BackendType) => backend === 'firebase' || backend === 'express';

function AppContent() {
  const { user, isLoading, logout, hasRole } = useAuth();
  const [backend, setBackend] = useState<BackendType | null>(getBackendType());
  const [authView, setAuthView] = useState<'login' | 'register' | 'guest' | null>(
    backend && requiresAuth(backend) ? 'guest' : null
  );
  const [view, setView] = useState<'patient' | 'doctor' | 'admin'>('patient');

  const handleBackendSelect = (type: BackendType) => {
    setBackendType(type);
    resetServiceCache();
    setBackend(type);
    setAuthView(requiresAuth(type) ? 'guest' : null);
  };

  const handleChangeBackend = () => {
    clearBackendType();
    resetServiceCache();
    setBackend(null);
    setAuthView(null);
  };

  if (!backend) {
    return <BackendSelector onSelect={handleBackendSelect} />;
  }

  if (isLoading) {
    return (
      <div className="app loading-screen">
        <div className="loader">Ładowanie...</div>
      </div>
    );
  }

  const needsAuth = requiresAuth(backend);

  // Firebase/Express: show guest view, login or register if not logged in
  if (!user && needsAuth) {
    if (authView === 'register') {
      return (
        <div className="auth-wrapper">
          <div className="auth-header">
            <button className="backend-change-btn" onClick={handleChangeBackend}>
              {backendLabels[backend]}
            </button>
            <button className="guest-mode-btn" onClick={() => setAuthView('guest')}>
              Przeglądaj jako gość
            </button>
          </div>
          <Register 
            onSwitch={() => setAuthView('login')} 
            onSuccess={() => setAuthView(null)} 
          />
        </div>
      );
    }
    
    if (authView === 'login') {
      return (
        <div className="auth-wrapper">
          <div className="auth-header">
            <button className="backend-change-btn" onClick={handleChangeBackend}>
              {backendLabels[backend]}
            </button>
            <button className="guest-mode-btn" onClick={() => setAuthView('guest')}>
              Przeglądaj jako gość
            </button>
          </div>
          <Login 
            onSwitch={() => setAuthView('register')} 
            onSuccess={() => setAuthView(null)} 
          />
        </div>
      );
    }

    // Guest mode for Firebase
    return (
      <GuestView
        onLogin={() => setAuthView('login')}
        onRegister={() => setAuthView('register')}
        onChangeBackend={handleChangeBackend}
      />
    );
  }

  const renderContent = () => {
    if (hasRole('admin') && view === 'admin') {
      return <AdminPanel />;
    }
    if (hasRole('doctor') || (hasRole('admin') && view === 'doctor')) {
      return <DoctorView />;
    }
    return <PatientView />;
  };

  // JSON Server (no auth): show main app with simplified nav
  if (!needsAuth) {
    return (
      <div className="app">
        <nav className="navigation">
          <button className="active">Wizyty</button>
          <div className="nav-spacer" />
          <span className="backend-indicator">{backendLabels[backend]}</span>
          <button className="change-backend-btn" onClick={handleChangeBackend}>
            Zmień backend
          </button>
        </nav>
        <main className="content">
          <PatientView />
        </main>
      </div>
    );
  }

  // Firebase/Express: full navigation with user info
  return (
    <div className="app">
      <nav className="navigation">
        {hasRole('patient') && (
          <button
            onClick={() => setView('patient')}
            className={view === 'patient' ? 'active' : ''}
          >
            Moje wizyty
          </button>
        )}
        {hasRole('doctor') && (
          <button
            onClick={() => setView('doctor')}
            className={view === 'doctor' ? 'active' : ''}
          >
            Mój harmonogram
          </button>
        )}
        {hasRole('admin') && (
          <>
            <button
              onClick={() => setView('patient')}
              className={view === 'patient' ? 'active' : ''}
            >
              Lekarze i wizyty
            </button>
            <button
              onClick={() => setView('doctor')}
              className={view === 'doctor' ? 'active' : ''}
            >
              Harmonogramy
            </button>
            <button
              onClick={() => setView('admin')}
              className={view === 'admin' ? 'active' : ''}
            >
              Panel Admina
            </button>
          </>
        )}
        
        <div className="nav-spacer" />
        
        {user && (
          <span className="user-info">
            {user.name} <span className="user-role">({user.role})</span>
          </span>
        )}
        <span className="backend-indicator">{backendLabels[backend]}</span>
        <button className="logout-btn" onClick={logout}>
          Wyloguj
        </button>
      </nav>
      <main className="content">
        {renderContent()}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
