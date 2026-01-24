# Aplikacja Konsultacji Lekarskich

Aplikacja webowa do rezerwacji wizyt lekarskich z systemem autentykacji i różnymi backendami.

## Szybki start

### Opcja 1: JSON Server (bez autentykacji)

```bash
npm install
npm run json-server  # Terminal 1
npm run dev          # Terminal 2
```

### Opcja 2: Firebase (z autentykacją)

```bash
npm install
# Skonfiguruj Firebase (patrz sekcja Firebase poniżej)
npm run dev
```

Otwórz `http://localhost:5173` i wybierz backend w interfejsie.

---

## Wybór backendu przez użytkownika

**Aplikacja pozwala wybrać backend przy pierwszym uruchomieniu przez graficzny interfejs.**

| Backend | Autentykacja | Setup | Status |
|---------|--------------|-------|--------|
| **JSON Server** | ✗ | `npm run json-server` | ✅ Aktywny |
| **Firebase** | ✓ Firebase Auth | Wymaga konfiguracji Firebase | ✅ Aktywny |
| ~~LocalStorage~~ | ✗ | Brak serwera | ⏸️ Wyłączony |
| ~~Express + MongoDB~~ | ✓ JWT | Wymaga MongoDB | ⏸️ Wyłączony (kod pozostawiony) |

---

## Uruchomienie backendów

### 1. JSON Server
```bash
# Terminal 1
npm run json-server

# Terminal 2
npm run dev
```
Wybierz "JSON Server". Serwer na `http://localhost:3001`, dane w `db.json`.

### 2. Firebase (z autentykacją)

#### Konfiguracja Firebase

1. **Utwórz projekt**: [Firebase Console](https://console.firebase.google.com/) → Add project
2. **Authentication**:
   - Build → Authentication → Get started
   - Sign-in method → Email/Password → Enable
3. **Realtime Database**:
   - Build → Realtime Database → Create Database
   - Start in **test mode** (zmień później)
4. **Pobierz config**:
   - Project Settings → Your apps → Web app
   - Copy configuration
5. **Utwórz `.env`**:
```env
VITE_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXX
VITE_FIREBASE_AUTH_DOMAIN=projekt.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://projekt-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=projekt
VITE_FIREBASE_STORAGE_BUCKET=projekt.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

6. **Zaimportuj dane**:
   - Realtime Database → Import JSON → wybierz `firebase-initial-data.json`

7. **Ustaw reguły**:
   - Realtime Database → Rules → skopiuj z `firebase-rules.json`

8. **Utwórz admina**:
   - Authentication → Add user → `admin@przychodnia.pl` / `your-admin-password`
   - **Skopiuj UID** nowo utworzonego użytkownika (widoczny w tabeli Authentication)
   - Realtime Database → users → dodaj nowy wpis z kluczem = UID:
   ```json
   {
     "WKLEJ_UID_TUTAJ": {
       "id": "WKLEJ_UID_TUTAJ",
       "email": "admin@przychodnia.pl",
       "name": "Administrator",
       "role": "admin",
       "banned": false
     }
   }
   ```
   
   **Alternatywnie**: Po prostu zaloguj się jako `admin@przychodnia.pl` - aplikacja automatycznie utworzy rekord admina z poprawnym UID.

#### Uruchomienie
```bash
npm run dev
```
Wybierz "Firebase" → Zaloguj się lub zarejestruj.

---

## Backendy wyłączone (kod pozostawiony)

### LocalStorage (wyłączony)
- Kod w: `src/services/localService.ts`
- Aby włączyć: dodaj `"local"` do `backends` w `BackendSelector.tsx`

### Express + MongoDB (wyłączony)
Pełny kod backendu Express pozostaje w projekcie, ale jest wyłączony z UI.

Aby włączyć w przyszłości:
1. Dodaj do `BackendSelector.tsx`:
```typescript
{
  id: "express",
  name: "Express + MongoDB",
  description: "Pełny backend z autentykacją JWT",
  requiresAuth: true,
}
```

2. Skonfiguruj MongoDB Atlas (instrukcje poniżej)

#### Konfiguracja Express + MongoDB (gdy będzie potrzebny)

#### Konfiguracja MongoDB

**MongoDB Atlas (zalecane)**:
1. [mongodb.com/atlas](https://www.mongodb.com/atlas) → Sign up
2. Create Cluster (FREE M0)
3. Database Access → Add User
4. Network Access → `0.0.0.0/0`
5. Connect → Copy connection string

#### Setup serwera

```bash
npm run server:install
cd server
cp .env.example .env
```

Edytuj `server/.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/consultations
PORT=5000
JWT_SECRET=your-secret-key-here
```

#### Build, seed i uruchomienie

```bash
npm run build   # Kompiluje TypeScript do dist/
npm run seed    # Tworzy lekarzy + admina
npm start       # Uruchamia serwer
# LUB
npm run dev     # Development z auto-reload
```

Konta testowe:
- **Admin**: `admin@przychodnia.pl` / `your-admin-password`
- **Lekarze**: email z danych / `your-doctor-password`

W drugim terminalu:
```bash
npm run dev
```
Wybierz "Express + MongoDB" → Zaloguj się.

---

## Architektura backendów z autentykacją

### Firebase Architecture

```
Frontend
   ↓
Firebase SDK
   ↓
┌─────────────────────────┐
│ Firebase Authentication │ ← Email/Password
├─────────────────────────┤
│ Realtime Database       │ ← doctors, appointments, users, ratings
└─────────────────────────┘
```

**Persystencja**:
- `LOCAL` - sesja trwa po zamknięciu przeglądarki
- `SESSION` - wylogowanie po zamknięciu karty
- `NONE` - wylogowanie po odświeżeniu strony

**Reguły bezpieczeństwa**: plik `firebase-rules.json`

### Express Architecture

```
Frontend
   ↓
axios/fetch + JWT token
   ↓
┌─────────────────────────┐
│ Express.js Server       │
│  ├── JWT Middleware     │ ← Bearer token w header
│  ├── Role Check         │ ← patient/doctor/admin
│  └── WebSocket          │ ← Real-time updates
├─────────────────────────┤
│ MongoDB                 │ ← Users, Doctors, Appointments, Ratings
└─────────────────────────┘
```

**Flow autentykacji**:
```
1. Login → accessToken (15min) + refreshToken (7dni)
2. Request → Authorization: Bearer <accessToken>
3. Token wygasł → Auto-refresh z refreshToken
4. Refresh wygasł → Wylogowanie
```

**Struktura serwera**:
```
server/
├── controllers/      # Logika (authController.ts, doctorController.ts...)
├── middleware/       # auth.ts (JWT verify)
├── models/          # MongoDB schemas (TypeScript)
├── routes/          # REST endpoints (TypeScript)
├── types/           # TypeScript types & interfaces
├── server.ts        # Express + WebSocket
├── seed.ts          # Dane początkowe
└── tsconfig.json    # TypeScript config
```

---

## Role i uprawnienia

| Akcja | Guest | Patient | Doctor | Admin |
|-------|-------|---------|--------|-------|
| Lista lekarzy (basic) | ✓ | ✓ | ✓ | ✓ |
| Szczegóły harmonogramu | ✗ | ✓ | ✓ | ✓ |
| Rezerwacja wizyty | ✗ | ✓ | ✗ | ✗ |
| Edycja harmonogramu | ✗ | ✗ | własny | wszystkie |
| Oceny/komentarze | ✗ | ✓* | odpowiedzi | usuwanie |
| Rejestracja lekarzy | ✗ | ✗ | ✗ | ✓ |
| Banowanie | ✗ | ✗ | ✗ | ✓ |

*tylko po odbytej wizycie, jeśli nie zbanowany

---

## API Endpoints (Express)

### Auth
```
POST /api/auth/register          # Rejestracja pacjenta
POST /api/auth/login             # Logowanie
POST /api/auth/refresh           # Odświeżenie tokena
POST /api/auth/logout            # Wylogowanie
GET  /api/auth/me                # Dane użytkownika
POST /api/auth/register-doctor   # Rejestracja lekarza (admin)
```

### Doctors
```
GET    /api/doctors              # Lista (guest: basic, auth: pełne)
GET    /api/doctors/:id          # Szczegóły
POST   /api/doctors/:id/availability      # (doctor/admin)
PUT    /api/doctors/:id/availability/:aid # (doctor/admin)
DELETE /api/doctors/:id/availability/:aid # (doctor/admin)
```

### Appointments
```
GET    /api/appointments         # Lista (wg roli)
GET    /api/appointments/my      # Moje wizyty (patient)
POST   /api/appointments         # Rezerwacja (patient)
DELETE /api/appointments/:id     # Anulowanie
```

### Cart
```
GET    /api/cart
POST   /api/cart
DELETE /api/cart/:id
```

### Ratings
```
GET    /api/ratings/doctor/:id   # Opinie lekarza
POST   /api/ratings              # Dodaj (patient)
POST   /api/ratings/:id/respond  # Odpowiedz (doctor)
DELETE /api/ratings/:id          # Usuń (admin)
```

### Users (admin)
```
GET    /api/users
POST   /api/users/:id/ban
POST   /api/users/:id/unban
DELETE /api/users/:id
GET    /api/users/settings/persistence
POST   /api/users/settings/persistence
```

---

## Testowanie

### Firebase
Użyj Firebase Console do podglądu danych i Authentication do zarządzania użytkownikami.

### Express API (curl)

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@przychodnia.pl","password":"your-admin-password"}'

# Request z tokenem
curl http://localhost:5000/api/doctors \
  -H "Authorization: Bearer <accessToken>"

# Refresh
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<token>"}'
```

---

## Funkcjonalności

- ✓ 2 aktywne backendy (JSON Server, Firebase)
- ✓ 2 wyłączone backendy (LocalStorage, Express) — kod pozostawiony
- ✓ Autentykacja Firebase (Firebase Auth)
- ✓ Role: Guest, Patient, Doctor, Admin
- ✓ Auto-refresh tokenów (Express)
- ✓ Real-time updates (Firebase onValue, Express WebSocket)
- ✓ Persystencja sesji (local/session/none)
- ✓ System ocen z odpowiedziami (tylko dla pacjentów z opłaconymi wizytami)
- ✓ Ochrona przed wielokrotnym głosowaniem (1 ocena per lekarz per pacjent)
- ✓ Banowanie użytkowników
- ✓ Panel admina
- ✓ Koszyk wizyt (per użytkownik, persystentny między sesjami)
- ✓ Moje wizyty (lista opłaconych wizyt)
- ✓ Ochrona tras (frontend + backend)
- ✓ Powiadomienia real-time (pacjenci widzą zmiany harmonogramu lekarzy natychmiast)

---

## Technologie

**Frontend**: React + TypeScript, Context API, WebSocket, Vite

**Backend Express** (wyłączony): Express.js + TypeScript, MongoDB + Mongoose, JWT, WebSocket, bcryptjs

**Backend Firebase** (aktywny): Firebase Auth, Realtime Database

---

## Troubleshooting

### MongoDB
- Sprawdź połączenie i `MONGODB_URI` w `server/.env`

### Firebase
- Sprawdź czy wszystkie zmienne w `.env` są ustawione
- Sprawdź czy Authentication i Realtime Database są włączone
- Sprawdź reguły w Realtime Database

### Autentykacja
- Express: Token wygasa po 15min (auto-refresh)
- Firebase: Zależy od ustawienia persistence

### "Access denied" / "Permission denied"
- Sprawdź rolę użytkownika w bazie danych
- Sprawdź reguły (Firebase) lub middleware (Express)

**Firebase - Panel admina nie działa:**
1. Otwórz panel admina - przy błędzie uprawnień automatycznie pojawi się diagnostyka
2. Kliknij przycisk "Napraw rolę admina"
3. Strona się odświeży i panel powinien działać

**Ręczna naprawa w Firebase Console:**
1. Firebase Console → Realtime Database
2. Znajdź `users` → Twój UID (ten z emailem `admin@przychodnia.pl`)
3. Zmień `role` z `"patient"` na `"admin"`
4. Usuń stare wpisy typu `REPLACE_WITH_ADMIN_UID` jeśli istnieją
