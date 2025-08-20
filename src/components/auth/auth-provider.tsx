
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
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>; // This function will need a rewrite later
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setLoading(true);
      if (firebaseUser) {
        // User is signed in, get their profile from Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data() as User;
          setUser({ ...firebaseUser, ...userData, id: firebaseUser.uid });
        } else {
          // This case can happen if a user is created in Auth but not in Firestore.
          // For now, we'll treat them as partially logged in without full profile data.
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
            bio: "",
            joinedDate: new Date().toISOString(),
          });
        }
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (loading) return;
    const isAuthPage = pathname === "/signin" || pathname === "/signup";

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
    router.push("/");
  };

  const signUpWithEmail = async (name: string, email: string, password?: string) => {
     if (!password) {
      throw new Error("Password is required for sign up.");
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Now create the user profile document in Firestore
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const newUserProfile: Omit<User, 'id'> = {
      name,
      email,
      avatarUrl: `https://placehold.co/200x200.png?text=${name.charAt(0)}`,
      backgroundUrl: `https://placehold.co/800x300.png`,
      domain: 'Computer Science', // Default value
      stream: 'Software Engineering', // Default value
      interests: ['AI', 'Web Development'], // Default values
      radiusPreference: 10, // Default value
      bio: 'New user! Excited to connect.', // Default value
      joinedDate: new Date().toISOString(),
      isVerified: false,
    };
    await setDoc(userDocRef, newUserProfile);
    
    toast({ 
      title: "Account Created!", 
      description: "You have been successfully signed up.",
      variant: "default",
    });
    router.push("/");
  };

  const signOutUser = async () => {
    await signOut(auth);
    toast({ title: "Signed Out", description: "You have been signed out." });
    router.push("/signin");
  };

  // This will need a proper implementation later to update Firestore
  const updateUserProfile = async (updatedDetails: Partial<User>) => {
    toast({ title: "Note", description: "Updating user profiles in Firestore is not yet fully implemented.", variant: "default" });
  };


  if (loading && (pathname !== "/signin" && pathname !== "/signup" )) {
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
