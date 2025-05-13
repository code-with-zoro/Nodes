
"use client";

// Keep FirebaseUser type for compatibility, but it will be a mock.
import type { User as FirebaseUser } from "firebase/auth"; 
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
// Remove actual Firebase auth imports
// import { auth } from "@/lib/firebase/client";
// import {
//   onAuthStateChanged,
//   signOut,
//   GoogleAuthProvider,
//   signInWithPopup,
//   signInWithEmailAndPassword,
//   type AuthError,
// } from "firebase/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { mockCurrentUser } from "@/lib/mock-data"; // Using mock user for dummy auth

// Simplified User type for dummy auth, can align with FirebaseUser if needed
interface DummyUser extends Partial<FirebaseUser> {
  // Add any specific fields your app uses from FirebaseUser, e.g., displayName, email, photoURL
  // For simplicity, we can assume mockCurrentUser has these.
  id?: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}


interface AuthContextType {
  user: DummyUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>; // Password is not used in dummy
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DummyUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Simulate checking auth state
    const checkAuthState = () => {
      setLoading(true);
      // Try to get a "logged-in" state from localStorage for persistence across refreshes (optional)
      const storedUser = localStorage.getItem("dummyUser");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      // Simulate async loading
      setTimeout(() => {
        setLoading(false);
      }, 500); 
    };
    checkAuthState();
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

  const signInWithGoogle = async () => {
    setLoading(true);
    // Simulate Google sign-in
    await new Promise(resolve => setTimeout(resolve, 700));
    const dummyUserData: DummyUser = {
        ...mockCurrentUser, // Use mock user data
        email: "googleuser@example.com", // Override email for demo
        displayName: "Google User",
        photoURL: mockCurrentUser.avatarUrl, // Ensure photoURL is set
    };
    setUser(dummyUserData);
    localStorage.setItem("dummyUser", JSON.stringify(dummyUserData)); // Store for persistence
    setLoading(false);
    router.push("/");
  };
  
  const signInWithEmail = async (email: string, password: string) => {
    setLoading(true);
    // Simulate email/password sign-in
    await new Promise(resolve => setTimeout(resolve, 700));
    
    // In a real dummy setup, you might check against hardcoded credentials
    // For this, we'll just simulate success
    const dummyUserData: DummyUser = {
      ...mockCurrentUser, // Use mock user data
      email: email, // Use provided email
      displayName: email.split('@')[0] || "User", // Derive name from email
      photoURL: mockCurrentUser.avatarUrl, // Ensure photoURL is set
    };
    setUser(dummyUserData);
    localStorage.setItem("dummyUser", JSON.stringify(dummyUserData));
    setLoading(false);
    router.push("/");
  };

  const signOutUser = async () => {
    setLoading(true);
    // Simulate sign-out
    await new Promise(resolve => setTimeout(resolve, 300));
    setUser(null);
    localStorage.removeItem("dummyUser"); // Clear stored user
    setLoading(false);
    router.push("/signin");
  };

  if (loading && (pathname !== "/signin" && pathname !== "/signup" && !user) ) {
    // Basic full-page skeleton loader, shown when loading and not on auth pages or if user not yet loaded
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }
  
  // If loading is finished OR if on auth page (even if loading), render context provider
  // This allows auth pages to render their own content while initial loading might still be happening for the "user" state.
  return (
      <AuthContext.Provider value={{ user, loading, signInWithGoogle, signInWithEmail, signOutUser }}>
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
