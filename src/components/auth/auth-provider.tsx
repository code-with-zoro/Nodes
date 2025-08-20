
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/lib/firebase/client";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User as FirebaseUser
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithEmail: (email: string, password?: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password?: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>;
  addAccountRedirect: () => void; // Added for completeness
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_PAGES = ["/signin", "/signup"];
const isAuthPage = (pathname: string) => AUTH_PAGES.some(page => pathname.startsWith(page));

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data() as Omit<User, 'id'>;
          setUser({ id: firebaseUser.uid, ...userData });
        } else {
          // This case might happen if doc creation fails after signup, or for social auth users on first login
          // We create a basic profile to prevent the app from breaking.
          const newUserProfile: Omit<User, 'id'> & {email: string} = {
            name: firebaseUser.displayName || "New User",
            email: firebaseUser.email || "", // Email is guaranteed from firebaseUser
            avatarUrl: firebaseUser.photoURL || `https://placehold.co/200x200.png`,
            backgroundUrl: `https://placehold.co/800x300.png`,
            domain: "Not Set",
            stream: "Not Set",
            interests: [],
            radiusPreference: 10,
            bio: "",
            joinedDate: new Date().toISOString(),
            isVerified: false,
          };
          await setDoc(userDocRef, newUserProfile);
          setUser({ id: firebaseUser.uid, ...newUserProfile });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (loading) return;

    if (!user && !isAuthPage(pathname)) {
      router.push("/signin");
    }
  }, [user, loading, pathname, router]);

  const signInWithEmail = async (email: string, password?: string) => {
    if (!password) {
      throw new Error("Password is required for sign in.");
    }
    await signInWithEmailAndPassword(auth, email, password);
    toast({ title: "Signed In", description: `Welcome back!` });
    router.push('/');
  };

  const signUpWithEmail = async (name: string, email: string, password?: string) => {
     if (!password) {
      throw new Error("Password is required for sign up.");
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const newUserProfile: Omit<User, 'id'> & {email: string} = {
      name,
      email,
      avatarUrl: `https://placehold.co/200x200.png?text=${name.charAt(0)}`,
      backgroundUrl: `https://placehold.co/800x300.png`,
      domain: 'Computer Science',
      stream: 'Software Engineering',
      interests: ['AI', 'Web Development'],
      radiusPreference: 10,
      bio: 'New user! Excited to connect.',
      joinedDate: new Date().toISOString(),
      isVerified: false,
    };
    // This 'setDoc' is now allowed by our new security rules
    await setDoc(userDocRef, newUserProfile);
    
    // The onAuthStateChanged listener will handle setting the user state and redirection
    toast({ 
      title: "Account Created!", 
      description: "You have been successfully signed up.",
      variant: "default",
    });
    router.push('/');
  };

  const signOutUser = async () => {
    await signOut(auth);
    toast({ title: "Signed Out", description: "You have been signed out." });
    router.push('/signin');
  };

  const updateUserProfile = async (updatedDetails: Partial<User>) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
      return;
    }
    const userDocRef = doc(db, 'users', user.id);
    await setDoc(userDocRef, updatedDetails, { merge: true });
    setUser(prevUser => prevUser ? { ...prevUser, ...updatedDetails } : null);
  };
  
  const addAccountRedirect = () => {
      signOut().then(() => {
          router.push('/signup');
      });
  }

  if (loading && !isAuthPage(pathname)) {
     return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading,
      signInWithEmail, 
      signUpWithEmail, 
      signOutUser, 
      updateUserProfile,
      addAccountRedirect,
    }}>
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
