
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { 
  onAuthStateChanged, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as updateFirebaseProfile,
  signOut,
  type User as FirebaseUserType 
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import type { User } from '@/types';
import { Skeleton } from "@/components/ui/skeleton";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFetchingProfile: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_AVATAR_URL = "https://placehold.co/200x200.png";
const DEFAULT_BACKGROUND_URL = "https://placehold.co/800x300.png";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // For Firebase Auth state
  const [isFetchingProfile, setIsFetchingProfile] = useState(false); // For Firestore profile fetch
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();


  const fetchOrCreateUserProfile = useCallback(async (firebaseUser: FirebaseUserType): Promise<User | null> => {
    if (!firebaseUser.uid) return null;
    setIsFetchingProfile(true);
    const userRef = doc(db, "users", firebaseUser.uid);
    try {
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const firestoreData = userSnap.data() as Omit<User, 'id' | 'email' | 'name' | 'avatarUrl'>;
        return {
          id: firebaseUser.uid,
          email: firebaseUser.email || "",
          name: firebaseUser.displayName || firestoreData.name || "Anonymous User",
          avatarUrl: firebaseUser.photoURL || firestoreData.avatarUrl || DEFAULT_AVATAR_URL,
          ...firestoreData,
        };
      } else {
        // New user, create profile in Firestore
        const newUserProfile: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || "No email provided",
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || "New User",
          avatarUrl: firebaseUser.photoURL || DEFAULT_AVATAR_URL,
          backgroundUrl: DEFAULT_BACKGROUND_URL,
          domain: "General",
          stream: "General",
          interests: [],
          radiusPreference: 10,
          bio: "Welcome to Nodes!",
          joinedDate: new Date().toISOString(),
          isVerified: false,
        };
        await setDoc(userRef, { ...newUserProfile, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        return newUserProfile;
      }
    } catch (error) {
      console.error("Error fetching/creating user profile:", error);
      return null;
    } finally {
      setIsFetchingProfile(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true); // Initial loading state for auth check
      if (firebaseUser) {
        const userProfile = await fetchOrCreateUserProfile(firebaseUser);
        setUser(userProfile);
      } else {
        setUser(null);
      }
      setLoading(false); // Auth check complete
    });
    return () => unsubscribe();
  }, [fetchOrCreateUserProfile]);

  useEffect(() => {
    if (loading || isFetchingProfile) return; // Wait until auth and profile fetching is done

    const isAuthPage = pathname === "/signin" || pathname === "/signup";
    const settingsVerificationPage = pathname === '/settings' && searchParams.get('tab') === 'verification';

    if (!user && !isAuthPage && !settingsVerificationPage) {
      router.push("/signin");
    } else if (user && isAuthPage) {
      router.push("/");
    }
  }, [user, loading, isFetchingProfile, pathname, router, searchParams]);


  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // User profile creation/fetch handled by onAuthStateChanged
      router.push("/");
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      throw error;
    }
  };

  const signUpWithEmail = async (name: string, email: string, password: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      if (firebaseUser) {
        await updateFirebaseProfile(firebaseUser, { 
          displayName: name, 
          photoURL: DEFAULT_AVATAR_URL 
        });
        // Firestore document creation will be handled by onAuthStateChanged -> fetchOrCreateUserProfile
        // to ensure consistency, especially if onAuthStateChanged fires first.
        // However, we can pre-emptively call it here if needed, or ensure fetchOrCreate is robust.
        // For now, rely on onAuthStateChanged.
      }
      router.push("/");
    } catch (error: any) {
      console.error("Email Sign-Up Error:", error);
      throw error;
    }
  };
  
  const signInWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // User profile fetch handled by onAuthStateChanged
      router.push("/");
    } catch (error: any) {
      console.error("Email Sign-In Error:", error);
      throw error;
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
      setUser(null);
      router.push("/signin");
    } catch (error: any) {
      console.error("Sign Out Error:", error);
      throw error;
    }
  };

  const updateUserProfile = async (updatedDetails: Partial<User>) => {
    if (!auth.currentUser || !user) {
      throw new Error("User not authenticated to update profile.");
    }
    setIsFetchingProfile(true); // Indicate profile update in progress
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      const updatesForFirestore: Partial<User> = { ...updatedDetails };
      
      // Prepare updates for Firebase Auth profile (displayName, photoURL)
      const authProfileUpdates: { displayName?: string | null; photoURL?: string | null } = {};
      if (updatedDetails.name) authProfileUpdates.displayName = updatedDetails.name;
      if (updatedDetails.avatarUrl) authProfileUpdates.photoURL = updatedDetails.avatarUrl;

      if (Object.keys(authProfileUpdates).length > 0) {
        await updateFirebaseProfile(auth.currentUser, authProfileUpdates);
      }
      
      // Remove fields that shouldn't directly overwrite Firebase Auth managed fields in Firestore
      // id, email are sourced from Firebase Auth user object primarily.
      // name & avatarUrl are also in Firebase Auth but we store them for consistency/denormalization.
      delete updatesForFirestore.id; 
      // delete updatesForFirestore.email; // email shouldn't typically be changed this way

      await updateDoc(userRef, { ...updatesForFirestore, updatedAt: serverTimestamp() });
      
      // Update local context state
      setUser(prevUser => prevUser ? { ...prevUser, ...updatedDetails } : null);

      // Notify components that user data might have changed
      if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent('userProfileUpdated', { detail: user ? { ...user, ...updatedDetails } : null }));
      }

    } catch (error: any) {
      console.error("Error updating user profile:", error);
      throw error;
    } finally {
      setIsFetchingProfile(false);
    }
  };


  if (loading && !user && (pathname !== "/signin" && pathname !== "/signup") ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }
  
  return (
    <AuthContext.Provider value={{ user, loading: loading || isFetchingProfile, isFetchingProfile, signInWithGoogle, signInWithEmail, signUpWithEmail, signOutUser, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
