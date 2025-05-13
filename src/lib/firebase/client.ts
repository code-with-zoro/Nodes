
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Validate that all required Firebase config values are present
// Commenting out this validation as Firebase might not be fully configured for dummy auth
/*
if (
  !firebaseConfig.apiKey ||
  !firebaseConfig.authDomain ||
  !firebaseConfig.projectId ||
  !firebaseConfig.storageBucket ||
  !firebaseConfig.messagingSenderId ||
  !firebaseConfig.appId
) {
  // This error will be thrown if the environment variables are not set.
  // It's more informative than the generic Firebase error.
  // Ensure your .env.local file is correctly set up with these values.
  throw new Error(
    "Firebase configuration is missing. Ensure all NEXT_PUBLIC_FIREBASE_* environment variables are set in your .env.local file."
  );
}
*/

// Initialize Firebase
// Conditional initialization to avoid errors if config is incomplete or during dummy auth mode
let app;
let auth;

try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
} catch (error) {
    console.warn("Firebase initialization failed. This might be expected if using dummy auth or Firebase config is not set. Error:", error);
    // Provide dummy objects if initialization fails, so the rest of the app doesn't break if 'auth' is imported somewhere else.
    // However, with the AuthProvider changes, direct usage of this 'auth' should be minimal.
    app = null; 
    auth = {
        // Mock any auth properties/methods that might be accidentally accessed elsewhere,
        // though ideally, all auth interactions go through useAuth().
        currentUser: null, 
        onAuthStateChanged: () => (() => {}), // no-op unsubscribe
    } as any; // Cast to any to satisfy type checks if this dummy auth is used
}


export { app, auth };
