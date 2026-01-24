import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
} from "firebase/auth";
import { ref, set, get } from "firebase/database";
import { auth, database } from "../config/firebaseConfig";
import type { User, LoginCredentials, RegisterData } from "../types/auth";

const PERSISTENCE_KEY = 'firebase_persistence';

function requireFirebase() {
  if (!auth || !database) {
    throw new Error('Firebase nie jest skonfigurowany. Sprawdź plik .env');
  }
  return { auth, database };
}

export function getPersistence() {
  return localStorage.getItem(PERSISTENCE_KEY) || 'local';
}

export function setPersistenceMode(mode: 'local' | 'session' | 'none') {
  const { auth: firebaseAuth } = requireFirebase();
  localStorage.setItem(PERSISTENCE_KEY, mode);
  const persistence = mode === 'local'
    ? browserLocalPersistence
    : mode === 'session'
      ? browserSessionPersistence
      : inMemoryPersistence;
  return setPersistence(firebaseAuth, persistence);
}

async function getUserData(uid: string): Promise<User | null> {
  const { database: db } = requireFirebase();
  const userRef = ref(db, `users/${uid}`);
  const snapshot = await get(userRef);
  if (snapshot.exists()) {
    return snapshot.val();
  }
  return null;
}

async function createUserData(uid: string, data: Partial<User>) {
  const { database: db } = requireFirebase();
  const userRef = ref(db, `users/${uid}`);
  const userData: any = {
    id: uid,
    email: data.email!,
    name: data.name!,
    role: data.role || 'patient',
    banned: false,
    cart: [],
    createdAt: new Date().toISOString()
  };
  if (data.doctorId !== undefined) {
    userData.doctorId = data.doctorId;
  }
  await set(userRef, userData);
  return userData;
}

export async function register(data: RegisterData): Promise<User> {
  const { auth: firebaseAuth } = requireFirebase();
  const mode = getPersistence();
  await setPersistenceMode(mode as 'local' | 'session' | 'none');

  const userCredential = await createUserWithEmailAndPassword(firebaseAuth, data.email, data.password);
  const user = await createUserData(userCredential.user.uid, { ...data, role: 'patient' });
  return user;
}

export async function login(credentials: LoginCredentials): Promise<User> {
  const { auth: firebaseAuth, database: db } = requireFirebase();
  const mode = getPersistence();
  await setPersistenceMode(mode as 'local' | 'session' | 'none');

  const userCredential = await signInWithEmailAndPassword(firebaseAuth, credentials.email, credentials.password);
  let userData = await getUserData(userCredential.user.uid);

  const isAdmin = credentials.email.toLowerCase() === 'admin@przychodnia.pl';

  if (!userData) {
    // Create new user record
    userData = await createUserData(userCredential.user.uid, {
      email: userCredential.user.email!,
      name: isAdmin ? 'Administrator' : userCredential.user.email!.split('@')[0],
      role: isAdmin ? 'admin' : 'patient'
    });
  } else if (isAdmin && userData.role !== 'admin') {
    // Fix admin role if it was incorrectly set
    console.log('Fixing admin role...');
    const userRef = ref(db, `users/${userCredential.user.uid}/role`);
    await set(userRef, 'admin');
    userData.role = 'admin';
  }

  return userData;
}

export async function logout(): Promise<void> {
  const { auth: firebaseAuth } = requireFirebase();
  await signOut(firebaseAuth);
}

export async function getCurrentUser(): Promise<User | null> {
  const { auth: firebaseAuth } = requireFirebase();
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      unsubscribe();
      if (firebaseUser) {
        const userData = await getUserData(firebaseUser.uid);
        resolve(userData);
      } else {
        resolve(null);
      }
    });
  });
}

export function onAuthChange(callback: (user: User | null) => void) {
  const { auth: firebaseAuth } = requireFirebase();
  return onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
    if (firebaseUser) {
      const userData = await getUserData(firebaseUser.uid);
      callback(userData);
    } else {
      callback(null);
    }
  });
}
