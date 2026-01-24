import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

interface Props {
  onSwitch: () => void;
  onSuccess: () => void;
}

function Register({ onSwitch, onSuccess }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Hasła nie są identyczne');
      return;
    }
    
    if (password.length < 6) {
      setError('Hasło musi mieć minimum 6 znaków');
      return;
    }
    
    setLoading(true);
    
    try {
      await register({ email, password, name });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd rejestracji');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Rejestracja</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Imię i nazwisko</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label>Hasło</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="form-group">
            <label>Potwierdź hasło</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          {error && <div className="auth-error">{error}</div>}
          <button type="submit" disabled={loading} className="auth-btn">
            {loading ? 'Rejestracja...' : 'Zarejestruj'}
          </button>
        </form>
        <p className="auth-switch">
          Masz już konto? <button onClick={onSwitch}>Zaloguj się</button>
        </p>
      </div>
    </div>
  );
}

export default Register;
