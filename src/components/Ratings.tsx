import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getBackendType } from '../services/consultationsService';
import './Ratings.css';

interface Rating {
  _id?: string;
  id?: string;
  doctorId: number;
  patientId: { name: string } | string;
  patientName?: string;
  rating: number;
  comment: string;
  response: string | null;
  createdAt: string;
}

interface Props {
  doctorId: number;
  canRate?: boolean; // Whether the current user can add a rating
}

function Ratings({ doctorId, canRate = false }: Props) {
  const { user, hasRole } = useAuth();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [responseForm, setResponseForm] = useState<{ id: string; text: string } | null>(null);
  const [error, setError] = useState('');
  const [ratingService, setRatingService] = useState<any>(null);
  const [hasAlreadyRated, setHasAlreadyRated] = useState(false);

  useEffect(() => {
    loadService();
  }, []);

  const loadService = async () => {
    const backend = getBackendType();
    if (backend === 'express') {
      const { api } = await import('../services/authService');
      setRatingService({ api, type: 'express' });
    } else if (backend === 'firebase') {
      const svc = await import('../services/firebaseRatingService');
      setRatingService({ ...svc, type: 'firebase' });
    }
  };

  useEffect(() => {
    if (ratingService) loadRatings();
  }, [doctorId, ratingService]);

  const loadRatings = async () => {
    if (!ratingService) return;
    
    try {
      const data = ratingService.type === 'express'
        ? await ratingService.api(`/ratings/doctor/${doctorId}`)
        : await ratingService.getRatingsByDoctor(doctorId);
      setRatings(data);
      
      // Check if current user has already rated this doctor
      if (user) {
        const userRating = data.find((r: Rating) => {
          const patientId = typeof r.patientId === 'string' ? r.patientId : null;
          return patientId === user.id;
        });
        setHasAlreadyRated(!!userRating);
      }
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!ratingService) return;
    
    try {
      if (ratingService.type === 'express') {
        await ratingService.api('/ratings', {
          method: 'POST',
          body: JSON.stringify({ doctorId, ...form })
        });
      } else {
        await ratingService.createRating(doctorId, form.rating, form.comment);
      }
      setShowForm(false);
      setForm({ rating: 5, comment: '' });
      setHasAlreadyRated(true);
      loadRatings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd');
    }
  };

  const handleResponse = async (id: string) => {
    if (!responseForm || !ratingService) return;
    
    try {
      if (ratingService.type === 'express') {
        await ratingService.api(`/ratings/${id}/respond`, {
          method: 'POST',
          body: JSON.stringify({ response: responseForm.text })
        });
      } else {
        await ratingService.respondToRating(id, responseForm.text);
      }
      setResponseForm(null);
      loadRatings();
    } catch {
      // ignore
    }
  };

  const handleDelete = async (id: string) => {
    if (!ratingService) return;
    
    try {
      if (ratingService.type === 'express') {
        await ratingService.api(`/ratings/${id}`, { method: 'DELETE' });
      } else {
        await ratingService.deleteRating(id);
      }
      loadRatings();
    } catch {
      // ignore
    }
  };

  const avgRating = ratings.length > 0 
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : null;

  // Can add rating if: is patient (not admin), has had a paid visit, hasn't rated yet, and is not banned
  const canAddRating = hasRole('patient') && !hasRole('admin') && canRate && !hasAlreadyRated && !user?.banned;

  return (
    <div className="ratings-section">
      <div className="ratings-header">
        <h3>Opinie {avgRating && <span className="avg-rating">({avgRating}/5)</span>}</h3>
        {canAddRating && (
          <button onClick={() => setShowForm(!showForm)} className="add-rating-btn">
            {showForm ? 'Anuluj' : 'Dodaj opinię'}
          </button>
        )}
        {hasRole('patient') && hasAlreadyRated && (
          <span className="already-rated">Już oceniłeś tego lekarza</span>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rating-form">
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                type="button"
                className={form.rating >= n ? 'active' : ''}
                onClick={() => setForm({ ...form, rating: n })}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            placeholder="Twoja opinia..."
            value={form.comment}
            onChange={e => setForm({ ...form, comment: e.target.value })}
          />
          {error && <div className="rating-error">{error}</div>}
          <button type="submit">Wyślij</button>
        </form>
      )}

      <div className="ratings-list">
        {ratings.map(r => {
          const ratingId = r._id || r.id!;
          const patientName = typeof r.patientId === 'string' ? r.patientName : r.patientId?.name;
          
          return (
            <div key={ratingId} className="rating-item">
              <div className="rating-top">
                <span className="rating-author">{patientName || 'Pacjent'}</span>
                <span className="rating-stars-display">
                  {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                </span>
                {hasRole('admin') && (
                  <button onClick={() => handleDelete(ratingId)} className="delete-rating">×</button>
                )}
              </div>
              {r.comment && <p className="rating-comment">{r.comment}</p>}
              {r.response && (
                <div className="rating-response">
                  <strong>Odpowiedź lekarza:</strong> {r.response}
                </div>
              )}
              {hasRole('doctor') && user?.doctorId === doctorId && !r.response && (
                responseForm?.id === ratingId ? (
                  <div className="response-form">
                    <input
                      value={responseForm.text}
                      onChange={e => setResponseForm({ ...responseForm, text: e.target.value })}
                      placeholder="Twoja odpowiedź..."
                    />
                    <button onClick={() => handleResponse(ratingId)}>Wyślij</button>
                    <button onClick={() => setResponseForm(null)}>Anuluj</button>
                  </div>
                ) : (
                  <button onClick={() => setResponseForm({ id: ratingId, text: '' })} className="respond-btn">
                    Odpowiedz
                  </button>
                )
              )}
            </div>
          );
        })}
        {ratings.length === 0 && <p className="no-ratings">Brak opinii</p>}
      </div>
    </div>
  );
}

export default Ratings;
