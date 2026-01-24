import { ref, get, set, remove } from "firebase/database";
import { database } from "../config/firebaseConfig";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { setPersistenceMode } from "./firebaseAuthService";
import type { User } from "../types/auth";

const toArray = <T>(obj: Record<string, T> | null): T[] => obj ? Object.values(obj) : [];

function requireFirebase() {
  if (!database) throw new Error('Firebase nie jest skonfigurowany');
  return database;
}

export async function getAllUsers(): Promise<User[]> {
  const db = requireFirebase();
  try {
    const snapshot = await get(ref(db, 'users'));
    if (!snapshot.exists()) {
      console.log('No users found in database');
      return [];
    }
    const users = toArray<User>(snapshot.val());
    console.log('Loaded users:', users.length);
    return users;
  } catch (error) {
    console.error('Error loading users:', error);
    // If permission denied, it might be a Firebase rules issue
    throw error;
  }
}

export async function banUser(userId: string) {
  const db = requireFirebase();
  await set(ref(db, `users/${userId}/banned`), true);
}

export async function unbanUser(userId: string) {
  const db = requireFirebase();
  await set(ref(db, `users/${userId}/banned`), false);
}

export async function deleteUser(userId: string) {
  const db = requireFirebase();
  await remove(ref(db, `users/${userId}`));
}

export async function getSessionPersistence() {
  const db = requireFirebase();
  const snapshot = await get(ref(db, 'settings/sessionPersistence'));
  return snapshot.exists() ? snapshot.val() : 'local';
}

export async function setSessionPersistence(mode: 'local' | 'session' | 'none') {
  const db = requireFirebase();
  await set(ref(db, 'settings/sessionPersistence'), mode);
  await setPersistenceMode(mode);
}

interface DoctorRegistrationData {
  email: string;
  password: string;
  imie: string;
  nazwisko: string;
  specjalizacja: string;
  telefon: string;
}

export async function registerDoctor(data: DoctorRegistrationData) {
  const db = requireFirebase();
  
  // Use a secondary Firebase app to create user without logging out current admin
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  
  // Create secondary app for user creation
  const secondaryApp = initializeApp(firebaseConfig, 'secondary-' + Date.now());
  const secondaryAuth = getAuth(secondaryApp);
  
  try {
    // Create user in Firebase Auth using secondary app (won't affect main auth state)
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.password);
    const uid = userCredential.user.uid;
    
    // Find the next available doctor ID
    const doctorsSnapshot = await get(ref(db, 'doctors'));
    let maxId = 0;
    if (doctorsSnapshot.exists()) {
      const doctors = doctorsSnapshot.val();
      Object.values(doctors).forEach((doc: any) => {
        if (doc.id > maxId) maxId = doc.id;
      });
    }
    const newDoctorId = maxId + 1;
    
    // Create user record in database
    const userData = {
      id: uid,
      email: data.email,
      name: `${data.imie} ${data.nazwisko}`,
      role: 'doctor',
      doctorId: newDoctorId,
      banned: false,
      cart: [],
      createdAt: new Date().toISOString()
    };
    await set(ref(db, `users/${uid}`), userData);
    
    // Create doctor record in doctors collection
    const doctorData = {
      id: newDoctorId,
      imie: data.imie,
      nazwisko: data.nazwisko,
      specjalizacja: data.specjalizacja,
      telefon: data.telefon,
      email: data.email,
      availability: [],
      absence: []
    };
    await set(ref(db, `doctors/${newDoctorId}`), doctorData);
    
    return { user: userData, doctor: doctorData };
  } finally {
    // Clean up secondary app
    await deleteApp(secondaryApp);
  }
}
