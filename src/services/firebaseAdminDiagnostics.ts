import { auth, database } from "../config/firebaseConfig";
import { ref, get, set } from "firebase/database";

export async function checkCurrentUser() {
  if (!auth.currentUser) {
    return { error: "Nie jesteś zalogowany" };
  }

  const uid = auth.currentUser.uid;
  const email = auth.currentUser.email;

  try {
    const userRef = ref(database, `users/${uid}`);
    const snapshot = await get(userRef);

    if (!snapshot.exists()) {
      return {
        uid,
        email,
        error: "Rekord użytkownika nie istnieje w bazie danych",
        exists: false,
      };
    }

    const userData = snapshot.val();
    return {
      uid,
      email,
      role: userData.role,
      name: userData.name,
      banned: userData.banned,
      exists: true,
      isAdmin: userData.role === "admin",
    };
  } catch (error: any) {
    return {
      uid,
      email,
      error: `Błąd odczytu: ${error.message}`,
    };
  }
}

export async function fixAdminRole() {
  if (!auth.currentUser) {
    throw new Error("Nie jesteś zalogowany");
  }

  const email = auth.currentUser.email;
  if (email?.toLowerCase() !== "admin@przychodnia.pl") {
    throw new Error("Ta funkcja działa tylko dla admin@przychodnia.pl");
  }

  const uid = auth.currentUser.uid;
  const userRef = ref(database, `users/${uid}`);

  // Create or update user with admin role
  const userData = {
    id: uid,
    email: email,
    name: "Administrator",
    role: "admin",
    banned: false,
    cart: [],
    createdAt: new Date().toISOString(),
  };

  await set(userRef, userData);
  return userData;
}
