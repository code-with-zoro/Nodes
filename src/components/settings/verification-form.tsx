
"use client";

import React, { useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, ShieldAlert, UploadCloud } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function VerificationForm() {
  const { user, updateUser, loading } = useAuth();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) {
    return <p>Loading verification status...</p>;
  }
  
  if (!user) {
    // This case might occur if the user navigates directly to /settings?tab=verification without being logged in
    // and AuthProvider hasn't finished its loading redirect cycle.
    // Or, if explicitly allowing unauthenticated access to this tab for demo.
    return (
        <Card className="border-destructive/30">
             <CardHeader>
                <div className="flex items-center gap-2">
                    <ShieldAlert className="w-6 h-6 text-destructive" />
                    <CardTitle className="text-xl">Account Verification</CardTitle>
                </div>
                <CardDescription>
                Please sign in to manage your account verification.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">You need to be logged in to submit verification documents.</p>
            </CardContent>
        </Card>
    );
  }


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    } else {
      setFile(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file && !user.isVerified) {
      toast({
        title: "No File Selected",
        description: "Please select a file to upload for verification.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // In a real app, you'd upload the file and wait for admin approval.
      // Here, we'll just mark the user as verified for demo purposes.
      await updateUser({ isVerified: true });
      toast({
        title: "Verification Submitted",
        description: "Your verification request has been submitted. This is a simulated process and you are now marked as verified.",
      });
      setFile(null); // Clear the file input
      const fileInputElement = document.getElementById('verification-proof') as HTMLInputElement | null;
      if (fileInputElement) {
        fileInputElement.value = ""; // Reset file input visually
      }
    } catch (error) {
      console.error("Verification submission error:", error);
      toast({
        title: "Submission Failed",
        description: "Could not submit your verification request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {user.isVerified ? (
        <div className="flex flex-col items-center text-center p-6 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-700">
          <ShieldCheck className="w-12 h-12 text-green-600 dark:text-green-500 mb-3" />
          <h3 className="text-lg font-semibold text-green-700 dark:text-green-400">Account Verified</h3>
          <p className="text-sm text-muted-foreground">
            Your account has been successfully verified.
          </p>
        </div>
      ) : (
        <Card className="border-primary/30 bg-background">
          <CardHeader>
            <div className="flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-primary" />
                <CardTitle className="text-xl">Verify Your Account</CardTitle>
            </div>
            <CardDescription>
              Upload a document (e.g., student ID, government ID) to verify your identity. 
              Verification helps build trust and may unlock additional features.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="verification-proof" className="mb-2 block text-sm font-medium">Upload Proof Document</Label>
                <Input
                  id="verification-proof"
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*,.pdf"
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  disabled={isSubmitting}
                />
                {file && <p className="text-xs text-muted-foreground mt-1">Selected: {file.name}</p>}
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting || !file}>
                <UploadCloud className="mr-2 h-4 w-4" />
                {isSubmitting ? "Submitting..." : "Submit for Verification"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
