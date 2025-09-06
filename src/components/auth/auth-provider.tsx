
"use client";

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Chat } from '@/types';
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
import { collection, doc, getDoc, getDocs, setDoc, query, where, orderBy, onSnapshot, Timestamp, serverTimestamp } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { WifiOff } from "lucide-react";
import { Button } from "../ui/button";

interface AllChatsContextType {
  allChats: Chat[];
  totalUnreadCount: number;
  isLoadingChats: boolean;
}
export const AllChatsContext = createContext<AllChatsContextType>({
  allChats: [],
  totalUnreadCount: 0,
  isLoadingChats: true,
});

interface LikedPostsContextType {
  likedPostIds: Set<string>;
  toggleLike: (postId: string) => void;
}
export const LikedPostsContext = createContext<LikedPostsContextType>({
  likedPostIds: new Set(),
  toggleLike: () => {},
});

interface SavedPostsContextType {
  savedPostIds: Set<string>;
  toggleSave: (postId: string) => void;
}
export const SavedPostsContext = createContext<SavedPostsContextType>({
  savedPostIds: new Set(),
  toggleSave: () => {},
});

interface BlockedUsersContextType {
  blockedUserIds: Set<string>;
  toggleBlock: (userId: string) => void;
}
export const BlockedUsersContext = createContext<BlockedUsersContextType>({
  blockedUserIds: new Set(),
  toggleBlock: () => {},
});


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


function AuthProviderContent({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  // States for user-specific data
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [blockedUserIds, setBlockedUserIds] = useState<Set<string>>(new Set());
  const [allChats, setAllChats] = useState<Chat[]>([]);
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [isLoadingChats, setIsLoadingChats] = useState(true);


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
          // This logic primarily handles Google Sign-in for the first time
          const newUserProfile: Omit<User, 'id' | 'joinedDate'> = {
            userId: firebaseUser.uid,
            name: firebaseUser.displayName || "New User",
            displayName: firebaseUser.displayName || "New User", // For rule check
            email: firebaseUser.email || "", // For rule check
            avatarUrl: firebaseUser.photoURL || `https://placehold.co/200x200.png`,
            backgroundUrl: `https://placehold.co/800x300.png`,
            domain: "Not Set",
            stream: "Not Set",
            interests: [],
            radiusPreference: 10,
            bio: "",
            isVerified: false,
            createdAt: serverTimestamp(),
          };
          try {
            await setDoc(userDocRef, newUserProfile);
            setUser({ id: firebaseUser.uid, joinedDate: new Date().toISOString(), ...newUserProfile });
          } catch(e: any) {
             console.error("Error creating user document in Firestore:", e);
             toast({ title: "Error", description: `Could not create user profile in database: ${e.message}`, variant: "destructive"});
             await signOut(auth);
          }
        }
      } else {
        setUser(null);
        setLikedPostIds(new Set());
        setSavedPostIds(new Set());
        setBlockedUserIds(new Set());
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
  
  // Fetch user interaction data (likes, saves, blocks) when user logs in
  useEffect(() => {
    if (!user) return;

    const fetchInteractionData = async () => {
      try {
        const [likesSnapshot, savesSnapshot, blocksSnapshot] = await Promise.all([
          getDocs(collection(db, 'users', user.id, 'likedPosts')),
          getDocs(collection(db, 'users', user.id, 'savedPosts')),
          getDocs(collection(db, 'users', user.id, 'blocked'))
        ]);

        setLikedPostIds(new Set(likesSnapshot.docs.map(doc => doc.id)));
        setSavedPostIds(new Set(savesSnapshot.docs.map(doc => doc.id)));
        setBlockedUserIds(new Set(blocksSnapshot.docs.map(doc => doc.id)));
      } catch (error) {
        console.error("Failed to fetch user interaction data:", error);
        toast({ title: "Error", description: "Could not load your preferences.", variant: "destructive" });
      }
    };

    fetchInteractionData();
  }, [user, toast]);

  // Fetch all user chats and calculate unread count
  useEffect(() => {
    if (!user?.id) {
      setAllChats([]);
      setTotalUnreadCount(0);
      setIsLoadingChats(false);
      return () => {};
    }

    setIsLoadingChats(true);
    const chatsQuery = query(
      collection(db, "chats"),
      where("participantIds", "array-contains", user.id),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(chatsQuery, (querySnapshot) => {
      const fetchedChats: Chat[] = [];
      let unreadSum = 0;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const chatData: Chat = {
          id: doc.id,
          participantIds: data.participantIds,
          participants: data.participants,
          lastMessage: data.lastMessage ? {
            ...data.lastMessage,
            timestamp: (data.lastMessage.timestamp as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
          } : undefined,
          createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
          updatedAt: (data.updatedAt as Timestamp)?.toDate() || new Date(),
          unreadCount: data.unreadCount,
        };
        fetchedChats.push(chatData);
        if (chatData.unreadCount && chatData.unreadCount[user.id] > 0) {
          unreadSum += chatData.unreadCount[user.id];
        }
      });
      setAllChats(fetchedChats);
      setTotalUnreadCount(unreadSum);
      setIsLoadingChats(false);
    }, (error) => {
      console.error("Error fetching chats in AuthProvider: ", error);
      setIsLoadingChats(false);
    });

    return () => unsubscribe();
  }, [user?.id]);


  const toggleLike = useCallback((postId: string) => {
    setLikedPostIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(postId)) {
            newSet.delete(postId);
        } else {
            newSet.add(postId);
        }
        return newSet;
    });
  }, []);

  const toggleSave = useCallback((postId: string) => {
    setSavedPostIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(postId)) {
            newSet.delete(postId);
        } else {
            newSet.add(postId);
        }
        return newSet;
    });
  }, []);

  const toggleBlock = useCallback((userId: string) => {
    setBlockedUserIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(userId)) {
            newSet.delete(userId);
        } else {
            newSet.add(userId);
        }
        return newSet;
    });
  }, []);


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
    // This profile object now matches the stricter security rules
    const newUserProfile = {
      userId: firebaseUser.uid,
      displayName: name, // Required by rule
      email: email, // Required by rule
      createdAt: serverTimestamp(), // Required by rule
      name: name,
      avatarUrl: `https://placehold.co/200x200.png?text=${name.charAt(0)}`,
      backgroundUrl: `https://placehold.co/800x300.png`,
      domain: 'Computer Science',
      stream: 'Software Engineering',
      interests: ['AI', 'Web Development'],
      radiusPreference: 10,
      bio: 'New user! Excited to connect.',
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
    
    // Fetch the updated document to ensure local state is in sync with the database
    const updatedDoc = await getDoc(userDocRef);
    if(updatedDoc.exists()) {
        setUser({ id: user.id, ...updatedDoc.data() } as User);
    } else {
        // Fallback to local update if fetch fails, though this is unlikely
        setUser(prevUser => prevUser ? { ...prevUser, ...updatedDetails } : null);
    }
  }, [user, toast]);
  
  const authValue = useMemo(() => ({
    user, 
    loading,
    signInWithEmail, 
    signUpWithEmail, 
    signInWithGoogle,
    signOutUser, 
    updateUserProfile,
  }), [user, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, signOutUser, updateUserProfile]);

  const allChatsValue = useMemo(() => ({ allChats, totalUnreadCount, isLoadingChats }), [allChats, totalUnreadCount, isLoadingChats]);
  const likedPostsValue = useMemo(() => ({ likedPostIds, toggleLike }), [likedPostIds, toggleLike]);
  const savedPostsValue = useMemo(() => ({ savedPostIds, toggleSave }), [savedPostIds, toggleSave]);
  const blockedUsersValue = useMemo(() => ({ blockedUserIds, toggleBlock }), [blockedUserIds, toggleBlock]);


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
    <AuthContext.Provider value={authValue}>
      <AllChatsContext.Provider value={allChatsValue}>
        <LikedPostsContext.Provider value={likedPostsValue}>
          <SavedPostsContext.Provider value={savedPostsValue}>
            <BlockedUsersContext.Provider value={blockedUsersValue}>
              {children}
            </BlockedUsersContext.Provider>
          </SavedPostsContext.Provider>
        </LikedPostsContext.Provider>
      </AllChatsContext.Provider>
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    return <AuthProviderContent>{children}</AuthProviderContent>;
}


export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const useAllChats = (): AllChatsContextType => {
    return useContext(AllChatsContext);
}

export const useLikedPosts = (): LikedPostsContextType => {
    return useContext(LikedPostsContext);
}

export const useSavedPosts = (): SavedPostsContextType => {
    return useContext(SavedPostsContext);
}

export const useBlockedUsers = (): BlockedUsersContextType => {
    return useContext(BlockedUsersContext);
}
