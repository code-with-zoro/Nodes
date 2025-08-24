
"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/lib/firebase/client";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { WifiOff } from "lucide-react";
import { Button } from "../ui/button";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithEmail: (email: string, password?: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_PAGES = ["/signin", "/signup", "/accounts"];
const isAuthPage = (pathname: string) => AUTH_PAGES.some(page => pathname.startsWith(page));

function FirebaseConnectionError() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted p-4">
      <Card className="w-full max-w-lg shadow-2xl border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <WifiOff className="w-7 h-7" /> Firebase Connection Error
          </CardTitle>
          <CardDescription>
            The application could not connect to Firebase. This is usually caused by missing or incorrect configuration.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="font-semibold">Please perform the following steps:</p>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Ensure you have a file named <code className="bg-muted px-1.5 py-1 rounded font-mono text-xs">.env.local</code> in the root of your project.</li>
            <li>Copy all variables from <code className="bg-muted px-1.5 py-1 rounded font-mono text-xs">.env.example</code> into <code className="bg-muted px-1.5 py-1 rounded font-mono text-xs">.env.local</code>.</li>
            <li>Fill in the values in <code className="bg-muted px-1.5 py-1 rounded font-mono text-xs">.env.local</code> with your actual credentials from the Firebase Console.</li>
            <li className="font-bold">After saving the file, you MUST restart your development server.</li>
          </ol>
           <p className="text-xs text-muted-foreground pt-2">
            This error screen is shown because the application cannot initialize Firebase, which is essential for authentication and data storage.
           </p>
        </CardContent>
        <CardFooter>
            <Button onClick={() => window.location.reload()}>Retry Connection</Button>
        </CardFooter>
      </Card>
    </div>
  );
}


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // Set a timeout to detect if Firebase initialization fails silently.
    const timer = setTimeout(() => {
      if (loading && !user) {
        setInitError(new Error("Firebase initialization timed out. This often indicates a problem with your environment variables."));
        setLoading(false);
      }
    }, 8000); // 8-second timeout

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      clearTimeout(timer); // Clear the timeout if onAuthStateChanged fires
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data() as Omit<User, 'id'>;
          setUser({ id: firebaseUser.uid, ...userData });
        } else {
          console.log("User document not found, creating a new one for:", firebaseUser.uid);
          const newUserProfile: Omit<User, 'id'> & {email: string} = {
            name: firebaseUser.displayName || "New User",
            email: firebaseUser.email || "",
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
          try {
            await setDoc(userDocRef, newUserProfile);
            setUser({ id: firebaseUser.uid, ...newUserProfile });
          } catch(e: any) {
             console.error("Error creating user document in Firestore:", e);
             toast({ title: "Error", description: `Could not create user profile in database: ${e.message}`, variant: "destructive"});
             await signOut(auth);
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    }, (error) => {
        // This error callback handles direct initialization failures (e.g., bad config)
        console.error("Firebase onAuthStateChanged error:", error);
        setInitError(error);
        setLoading(false);
        clearTimeout(timer);
    });

    return () => {
      unsubscribe();
      clearTimeout(timer);
    }
  }, [toast]);
  
  useEffect(() => {
    if (loading || initError) return;

    const userIsAuthenticated = !!user;

    if (!userIsAuthenticated && !isAuthPage(pathname)) {
      router.push("/signin");
    } else if (userIsAuthenticated && isAuthPage(pathname)) {
      router.push("/");
    }
  }, [user, loading, initError, pathname, router]);

  const signInWithEmail = useCallback(async (email: string, password?: string) => {
    if (!password) {
      throw new Error("Password is required for sign in.");
    }
    await signInWithEmailAndPassword(auth, email, password);
    toast({ title: "Signed In", description: `Welcome back!` });
    router.push('/');
  }, [toast, router]);

  const signUpWithEmail = useCallback(async (name: string, email: string, password?: string) => {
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
    await setDoc(userDocRef, newUserProfile);
    
    toast({ 
      title: "Account Created!", 
      description: "You have been successfully signed up.",
      variant: "default",
    });
    router.push('/');
  }, [toast, router]);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Signed In", description: "Successfully signed in with Google." });
      router.push('/');
    } catch (error: any) {
      console.error("Google sign-in error", error);
      toast({ title: "Sign-in Failed", description: error.message, variant: "destructive" });
    }
  }, [toast, router]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    toast({ title: "Signed Out", description: "You have been signed out." });
    router.push('/signin');
  }, [toast, router]);

  const updateUserProfile = useCallback(async (updatedDetails: Partial<User>) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
      return;
    }
    const userDocRef = doc(db, 'users', user.id);
    await setDoc(userDocRef, updatedDetails, { merge: true });
    setUser(prevUser => prevUser ? { ...prevUser, ...updatedDetails } : null);
  }, [user, toast]);
  
  const value = useMemo(() => ({
    user, 
    loading,
    signInWithEmail, 
    signUpWithEmail, 
    signInWithGoogle,
    signOutUser, 
    updateUserProfile,
  }), [user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, signOutUser, updateUserProfile]);

  if (initError) {
    return <FirebaseConnectionError />;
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
    <AuthContext.Provider value={value}>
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
