import { ref, get, set, push } from "firebase/database";
import { auth, database } from "../config/firebaseConfig";

const toArray = <T>(obj: Record<string, T> | null): T[] => obj ? Object.values(obj) : [];

function requireFirebase() {
  if (!database) throw new Error('Firebase nie jest skonfigurowany');
  return database;
}

interface Rating {
  id: string;
  doctorId: number;
  patientId: string;
  patientName: string;
  rating: number;
  comment: string;
  response: string | null;
  deleted: boolean;
  createdAt: string;
}

export async function getRatingsByDoctor(doctorId: number): Promise<Rating[]> {
  const db = requireFirebase();
  const snapshot = await get(ref(db, 'ratings'));
  if (!snapshot.exists()) return [];
  const all = toArray<Rating>(snapshot.val());
  return all.filter(r => r.doctorId === doctorId && !r.deleted);
}

export async function createRating(doctorId: number, rating: number, comment: string) {
  const db = requireFirebase();
  const user = auth?.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  const userSnap = await get(ref(db, `users/${user.uid}`));
  const userData = userSnap.val();
  
  // Admin cannot rate
  if (userData?.role === 'admin') throw new Error('Administrator nie może wystawiać ocen');
  
  // Banned users cannot rate
  if (userData?.banned) throw new Error('Twoje konto jest zablokowane');
  
  // Only patients can rate
  if (userData?.role !== 'patient') throw new Error('Tylko pacjenci mogą wystawiać oceny');
  
  // Check if user already rated this doctor (only one rating per doctor per patient)
  const existing = await get(ref(db, 'ratings'));
  if (existing.exists()) {
    const ratings = toArray<Rating>(existing.val());
    const alreadyRated = ratings.find(r => 
      r.doctorId === doctorId && 
      r.patientId === user.uid &&
      !r.deleted
    );
    if (alreadyRated) throw new Error('Już oceniłeś tego lekarza');
  }
  
  const newRating = {
    doctorId,
    patientId: user.uid,
    patientName: userData?.name || 'Pacjent',
    rating,
    comment,
    response: null,
    deleted: false,
    createdAt: new Date().toISOString()
  };
  
  const newRef = push(ref(db, 'ratings'));
  await set(newRef, { ...newRating, id: newRef.key });
}

export async function respondToRating(ratingId: string, response: string) {
  const db = requireFirebase();
  const user = auth?.currentUser;
  if (!user) throw new Error('Not authenticated');
  
  await set(ref(db, `ratings/${ratingId}/response`), response);
}

export async function deleteRating(ratingId: string) {
  const db = requireFirebase();
  await set(ref(db, `ratings/${ratingId}/deleted`), true);
}
