import { useState, useEffect } from 'react';
import { getBackendType } from '../services/consultationsService';
import type { User } from '../types/auth';
import './AdminPanel.css';

interface UserWithId extends User {
  _id?: string;
  createdAt?: string;
}

function AdminPanel() {
  const [users, setUsers] = useState<UserWithId[]>([]);
  const [persistence, setPersistence] = useState('local');
  const [loading, setLoading] = useState(true);
  const [doctorForm, setDoctorForm] = useState({ 
    email: '', 
    password: '', 
    imie: '', 
    nazwisko: '',
    specjalizacja: '',
    telefon: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [adminService, setAdminService] = useState<any>(null);
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  useEffect(() => {
    loadService();
  }, []);

  const loadService = async () => {
    const backend = getBackendType();
    if (backend === 'express') {
      const { api } = await import('../services/authService');
      setAdminService({ api, type: 'express' });
    } else if (backend === 'firebase') {
      const svc = await import('../services/firebaseAdminService');
      setAdminService({ ...svc, type: 'firebase' });
    }
  };

  const runDiagnostics = async () => {
    const backend = getBackendType();
    if (backend !== 'firebase') {
      setMessage('Diagnostyka dostępna tylko dla Firebase');
      return;
    }

    try {
      const { checkCurrentUser } = await import('../services/firebaseAdminDiagnostics');
      const result = await checkCurrentUser();
      setDiagnostics(result);
      setShowDiagnostics(true);
    } catch (err: any) {
      setError(`Błąd diagnostyki: ${err.message}`);
    }
  };

  const fixAdminRoleNow = async () => {
    const backend = getBackendType();
    if (backend !== 'firebase') return;

    try {
      const { fixAdminRole } = await import('../services/firebaseAdminDiagnostics');
      await fixAdminRole();
      setMessage('Rola admina została naprawiona! Odśwież stronę.');
      setTimeout(() => window.location.reload(), 2000);
    } catch (err: any) {
      setError(`Błąd naprawy: ${err.message}`);
    }
  };

  useEffect(() => {
    if (adminService) loadData();
  }, [adminService]);

  const loadData = async () => {
    if (!adminService) return;
    setError('');
    
    try {
      if (adminService.type === 'express') {
        const [usersData, settingsData] = await Promise.all([
          adminService.api('/users'),
          adminService.api('/users/settings/persistence')
        ]);
        setUsers(usersData);
        setPersistence(settingsData.persistence);
      } else {
        const [usersData, persistenceData] = await Promise.all([
          adminService.getAllUsers(),
          adminService.getSessionPersistence()
        ]);
        setUsers(usersData);
        setPersistence(persistenceData);
      }
    } catch (err: any) {
      console.error('Error loading admin data:', err);
      if (err?.code === 'PERMISSION_DENIED' || err?.message?.includes('permission')) {
        setError('Brak uprawnień do odczytu użytkowników. Sprawdź reguły Firebase i upewnij się, że Twój użytkownik ma rolę "admin" w bazie danych.');
        // Auto-run diagnostics on permission error
        if (adminService?.type === 'firebase') {
          setTimeout(() => runDiagnostics(), 500);
        }
      } else {
        setError(err?.message || 'Błąd podczas ładowania danych');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBan = async (userId: string, banned: boolean) => {
    if (!adminService) return;
    try {
      if (adminService.type === 'express') {
        await adminService.api(`/users/${userId}/${banned ? 'unban' : 'ban'}`, { method: 'POST' });
      } else {
        banned ? await adminService.unbanUser(userId) : await adminService.banUser(userId);
      }
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Czy na pewno chcesz usunąć tego użytkownika?')) return;
    if (!adminService) return;
    
    try {
      if (adminService.type === 'express') {
        await adminService.api(`/users/${userId}`, { method: 'DELETE' });
      } else {
        await adminService.deleteUser(userId);
      }
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePersistenceChange = async (value: string) => {
    if (!adminService) return;
    
    try {
      if (adminService.type === 'express') {
        await adminService.api('/users/settings/persistence', { 
          method: 'POST', 
          body: JSON.stringify({ persistence: value }) 
        });
      } else {
        await adminService.setSessionPersistence(value);
      }
      setPersistence(value);
      setMessage('Ustawienia zapisane');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminService) return;
    
    try {
      if (adminService.type === 'express') {
        await adminService.api('/auth/register-doctor', {
          method: 'POST',
          body: JSON.stringify(doctorForm)
        });
      } else {
        await adminService.registerDoctor(doctorForm);
      }
      setDoctorForm({ 
        email: '', 
        password: '', 
        imie: '', 
        nazwisko: '',
        specjalizacja: '',
        telefon: ''
      });
      setMessage('Lekarz zarejestrowany pomyślnie');
      loadData();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Błąd rejestracji');
    }
  };

  if (loading) return <div className="admin-panel"><p>Ładowanie...</p></div>;

  return (
    <div className="admin-panel">
      <h1>Panel Administratora</h1>
      
      {message && <div className="admin-message">{message}</div>}
      {error && <div className="admin-error">
        {error}
        {error.includes('permission') && (
          <button onClick={runDiagnostics} style={{ marginLeft: '10px' }}>
            Diagnostyka 🔧
          </button>
        )}
      </div>}

      {showDiagnostics && diagnostics && (
        <div className="diagnostics-panel">
          <h3>Diagnostyka użytkownika</h3>
          <div className="diagnostics-info">
            <p><strong>UID:</strong> {diagnostics.uid}</p>
            <p><strong>Email:</strong> {diagnostics.email}</p>
            {diagnostics.exists ? (
              <>
                <p><strong>Rola w bazie:</strong> <span className={diagnostics.isAdmin ? 'role-ok' : 'role-error'}>{diagnostics.role}</span></p>
                <p><strong>Nazwa:</strong> {diagnostics.name}</p>
                <p><strong>Zbanowany:</strong> {diagnostics.banned ? 'Tak' : 'Nie'}</p>
                {!diagnostics.isAdmin && diagnostics.email?.toLowerCase() === 'admin@przychodnia.pl' && (
                  <div className="fix-section">
                    <p className="error-text">❌ Twoja rola to "{diagnostics.role}" zamiast "admin"</p>
                    <button onClick={fixAdminRoleNow} className="fix-button">
                      Napraw rolę admina
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="error-text">❌ {diagnostics.error}</p>
            )}
          </div>
          <button onClick={() => setShowDiagnostics(false)}>Zamknij</button>
        </div>
      )}
      
      <section className="admin-section">
        <h2>Ustawienia sesji</h2>
        <div className="persistence-options">
          {['local', 'session', 'none'].map(opt => (
            <label key={opt} className={persistence === opt ? 'selected' : ''}>
              <input
                type="radio"
                name="persistence"
                value={opt}
                checked={persistence === opt}
                onChange={() => handlePersistenceChange(opt)}
              />
              <span className="opt-name">
                {opt === 'local' && 'Trwała (Local)'}
                {opt === 'session' && 'Sesja (Session)'}
                {opt === 'none' && 'Brak (None)'}
              </span>
              <span className="opt-desc">
                {opt === 'local' && 'Użytkownik pozostaje zalogowany po zamknięciu karty'}
                {opt === 'session' && 'Wylogowanie po zamknięciu karty'}
                {opt === 'none' && 'Tylko jedna aktywna sesja na raz'}
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <h2>Rejestracja lekarza</h2>
        <form onSubmit={handleRegisterDoctor} className="doctor-form">
          <div className="form-row">
            <input
              placeholder="Imię"
              value={doctorForm.imie}
              onChange={e => setDoctorForm({ ...doctorForm, imie: e.target.value })}
              required
            />
            <input
              placeholder="Nazwisko"
              value={doctorForm.nazwisko}
              onChange={e => setDoctorForm({ ...doctorForm, nazwisko: e.target.value })}
              required
            />
          </div>
          <input
            placeholder="Specjalizacja (np. Kardiolog, Pediatra)"
            value={doctorForm.specjalizacja}
            onChange={e => setDoctorForm({ ...doctorForm, specjalizacja: e.target.value })}
            required
          />
          <input
            placeholder="Telefon (np. 123-456-789)"
            value={doctorForm.telefon}
            onChange={e => setDoctorForm({ ...doctorForm, telefon: e.target.value })}
            required
          />
          <input
            placeholder="Email (będzie używany do logowania)"
            type="email"
            value={doctorForm.email}
            onChange={e => setDoctorForm({ ...doctorForm, email: e.target.value })}
            required
          />
          <input
            placeholder="Hasło (min. 6 znaków)"
            type="password"
            value={doctorForm.password}
            onChange={e => setDoctorForm({ ...doctorForm, password: e.target.value })}
            minLength={6}
            required
          />
          <button type="submit">Zarejestruj lekarza</button>
        </form>
        <p className="form-help">
          Po rejestracji lekarz będzie mógł zalogować się używając podanego emaila i hasła.
          ID lekarza zostanie przypisane automatycznie.
        </p>
      </section>

      <section className="admin-section">
        <h2>Użytkownicy ({users.length})</h2>
        <p className="section-help">Zbanowani użytkownicy nie mogą dodawać opinii ani rezerwować wizyt.</p>
        <table className="users-table">
          <thead>
            <tr>
              <th>Nazwa</th>
              <th>Email</th>
              <th>Rola</th>
              <th>Status</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-users">
                  Brak użytkowników. Jeśli to błąd, sprawdź:
                  <ul>
                    <li>Czy reguły Firebase są prawidłowo skonfigurowane</li>
                    <li>Czy Twój użytkownik ma rolę "admin" w bazie danych</li>
                    <li>Konsolę przeglądarki (F12) po więcej szczegółów</li>
                  </ul>
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user._id || user.id}>
                  <td>{user.name || '(brak nazwy)'}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </td>
                  <td>
                    {user.banned && <span className="banned-badge">Zbanowany</span>}
                  </td>
                  <td>
                    {user.role !== 'admin' && (
                      <>
                        <button 
                          onClick={() => handleBan(user._id || user.id, !!user.banned)}
                          className={user.banned ? 'unban-btn' : 'ban-btn'}
                        >
                          {user.banned ? 'Odbanuj' : 'Banuj'}
                        </button>
                        <button 
                          onClick={() => handleDelete(user._id || user.id)}
                          className="delete-btn"
                        >
                          Usuń
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default AdminPanel;
