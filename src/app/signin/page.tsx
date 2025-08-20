
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/components/auth/auth-provider";
import { LogIn, Mail, KeyRound, AlertTriangle, Wifi } from "lucide-react";
import { Logo } from "@/components/icons/logo";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";
import { db } from "@/lib/firebase/client";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";


const signInSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().optional(), // Password optional for dummy auth
});

type SignInFormValues = z.infer<typeof signInSchema>;

const GoogleIcon = () => (
  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-.97 2.47-1.94 3.21v2.75h3.54c2.08-1.92 3.28-4.74 3.28-8.01z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.54-2.75c-.98.66-2.23 1.06-3.74 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    <path d="M1 1h22v22H1z" fill="none"/>
  </svg>
);


export default function SignInPage() {
  const { signInWithEmail, loading: authLoading } = useAuth(); // signInWithGoogle removed as it's a dummy
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const { toast } = useToast();

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: SignInFormValues) => {
    setError(null);
    setIsSubmitting(true);
    try {
      // For dummy auth, password might not be used
      await signInWithEmail(values.email, values.password); 
    } catch (e: any) {
      setError(e.message || "Failed to sign in. Please check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    // Placeholder for dummy Google Sign-In or info message
    alert("Google Sign-In is part of the full Firebase integration. This is a dummy auth system.");
    setIsSubmitting(false);
  };
  
  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    toast({
      title: "Testing Connection...",
      description: "Attempting to connect to your Firebase project.",
    });
    try {
      // Attempt to read a single document from a collection (e.g., 'chats')
      // This is a safe, read-only operation.
      const testQuery = query(collection(db, "chats"), limit(1));
      await getDocs(testQuery);
      
      toast({
        title: "Success!",
        description: "Successfully connected to Firebase. Your API keys are working.",
        variant: "default", // Use a different variant for success, maybe 'success' if you define it
      });

    } catch (e: any) {
      console.error("Firebase connection test failed:", e);
       toast({
        title: "Connection Failed",
        description: `Could not connect to Firebase. Error: ${e.code || e.message}. Please check your .env.local file and restart the server.`,
        variant: "destructive",
        duration: 9000,
      });
    } finally {
      setIsTestingConnection(false);
    }
  };


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 flex flex-col items-center">
        <Logo className="h-12 w-auto mb-2" />
        <h1 className="text-3xl font-bold text-primary">Welcome to Nodes</h1>
        <p className="text-muted-foreground">Connect, share, and discover.</p>
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <LogIn className="w-6 h-6 text-primary" /> Sign In
          </CardTitle>
          <CardDescription>Enter your email to access your account. (Password field is optional for dummy login)</CardDescription>
        </CardHeader>
        <CardContent>
           <Button variant="outline" onClick={handleTestConnection} disabled={isTestingConnection} className="w-full mb-4">
              <Wifi className="mr-2 h-4 w-4" />
              {isTestingConnection ? "Testing..." : "Test Firebase Connection"}
            </Button>

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Sign In Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1"><Mail className="w-4 h-4 text-muted-foreground"/> Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1"><KeyRound className="w-4 h-4 text-muted-foreground"/> Password (Optional)</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting || authLoading}>
                <LogIn className="mr-2 h-4 w-4" />
                {isSubmitting || authLoading ? "Signing In..." : "Sign In"}
              </Button>
            </form>
          </Form>
          <div className="my-6 flex items-center">
            <div className="flex-grow border-t border-muted"></div>
            <span className="mx-4 text-xs uppercase text-muted-foreground">Or continue with</span>
            <div className="flex-grow border-t border-muted"></div>
          </div>
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSubmitting || authLoading}>
            <GoogleIcon />
            Sign in with Google (Simulated)
          </Button>
        </CardContent>
        <CardFooter className="flex-col gap-2 text-sm">
          <p className="text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-primary hover:underline">
              Sign Up
            </Link>
          </p>
           <p className="text-muted-foreground">
            Want to manage accounts?{" "}
            <Link href="/accounts" className="font-medium text-primary hover:underline">
              Go to Accounts
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
