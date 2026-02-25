import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "demo-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _emulatorConnected = false;

function getFirebaseApp(): FirebaseApp {
  if (!_app) {
    _app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  }
  return _app;
}

function getFirebaseAuth(): Auth {
  if (!_auth) {
    _auth = getAuth(getFirebaseApp());

    // Connect to emulator in development
    if (
      typeof window !== "undefined" &&
      process.env.NODE_ENV === "development" &&
      !_emulatorConnected
    ) {
      try {
        connectAuthEmulator(_auth, "http://localhost:9099", {
          disableWarnings: true,
        });
        _emulatorConnected = true;
      } catch {
        // Already connected
      }
    }
  }
  return _auth;
}

// Proxy that lazily initializes — safe to import in any module
export const auth = new Proxy({} as Auth, {
  get(_target, prop) {
    const realAuth = getFirebaseAuth();
    const value = (realAuth as unknown as Record<string | symbol, unknown>)[prop];
    if (typeof value === "function") {
      return value.bind(realAuth);
    }
    return value;
  },
});

export default getFirebaseApp;
