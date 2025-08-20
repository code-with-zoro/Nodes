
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_PAGES = ["/signin", "/signup", "/accounts"];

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
          setUser({ ...userData, id: firebaseUser.uid });
        } else {
          // This case can happen if a user is created in Auth but not in Firestore,
          // for example, if the signup process is interrupted. We'll treat them as
          // partially logged in but prompt them to complete their profile.
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email || "",
            name: firebaseUser.displayName || "New User",
            avatarUrl: firebaseUser.photoURL || `https://placehold.co/200x200.png`,
            // Provide sensible defaults for other required fields
            domain: "Not Set",
            stream: "Not Set",
            interests: [],
            radiusPreference: 10,
            bio: "Profile not fully set up.",
            joinedDate: new Date().toISOString(),
          });
           toast({
            title: "Profile Incomplete",
            description: "Please complete your profile information in the settings.",
            variant: "destructive",
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);
  
  useEffect(() => {
    if (loading) return; // Don't do anything until initial auth state is determined.
    const isAuthPage = AUTH_PAGES.includes(pathname);

    if (!user && !isAuthPage) {
      router.push("/signin");
    } else if (user && isAuthPage) {
      router.push("/");
    }
  }, [user, loading, pathname, router]);

  const signInWithEmail = async (email: string, password?: string) => {
    if (!password) {
      throw new Error("Password is required for sign in.");
    }
    await signInWithEmailAndPassword(auth, email, password);
    toast({ title: "Signed In", description: `Welcome back!` });
    // No need to router.push here, the useEffect will handle it.
  };

  const signUpWithEmail = async (name: string, email: string, password?: string) => {
     if (!password) {
      throw new Error("Password is required for sign up.");
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const newUserProfile: Omit<User, 'id'> = {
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
    await setDoc(userDocRef, newUserProfile);
    
    toast({ 
      title: "Account Created!", 
      description: "You have been successfully signed up.",
      variant: "default",
    });
     // No need to router.push here, the useEffect will handle it.
  };

  const signOutUser = async () => {
    await signOut(auth);
    toast({ title: "Signed Out", description: "You have been signed out." });
    // No need to router.push here, the useEffect will handle it.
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


  if (loading && !AUTH_PAGES.includes(pathname)) {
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
