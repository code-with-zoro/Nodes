
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import type { Classroom } from '@/types';
import { db } from '@/lib/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, School, Share2, Clipboard, Users, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

async function getClassroomDetails(classroomId: string): Promise<Classroom | null> {
  const docRef = doc(db, 'classrooms', classroomId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Classroom : null;
}

export default function ClassroomPage() {
  const params = useParams();
  const classroomId = params.classroomId as string;
  const router = useRouter();
  const { user: currentUser, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const fetchClassroom = async () => {
      if (!currentUser || !classroomId) return;
      setIsLoading(true);
      const details = await getClassroomDetails(classroomId);
      if (details) {
        if (details.memberIds.includes(currentUser.id)) {
          setClassroom(details);
        } else {
          setAccessDenied(true);
        }
      }
      setIsLoading(false);
    };

    if (!authLoading) {
        fetchClassroom();
    }
  }, [classroomId, currentUser, authLoading]);

  const handleCopyCode = useCallback(() => {
    if (!classroom?.classCode) return;
    navigator.clipboard.writeText(classroom.classCode)
      .then(() => toast({ description: "Class code copied to clipboard!" }))
      .catch(() => toast({ description: "Failed to copy code.", variant: "destructive" }));
  }, [classroom, toast]);


  if (isLoading || authLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Skeleton className="h-9 w-24 mb-6" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (accessDenied) {
    return (
        <div className="text-center p-10 max-w-md mx-auto">
            <Card className="border-destructive">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2 text-destructive">
                        <AlertTriangle /> Access Denied
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">You are not a member of this classroom. Please use the class code to join.</p>
                    <Button asChild className="mt-4">
                        <Link href="/study/classrooms">Go to Classrooms</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (!classroom) {
    return <div className="text-center p-10">Classroom not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="outline" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Classrooms
      </Button>

      <Card className="mb-6">
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle className="text-3xl font-bold flex items-center gap-3">
                        <School className="w-8 h-8 text-primary" />
                        {classroom.name}
                    </CardTitle>
                    <CardDescription className="mt-2">Subject: {classroom.subject}</CardDescription>
                </div>
                <Card className="p-3 bg-muted">
                    <p className="text-sm text-muted-foreground">Class Code</p>
                    <div className="flex items-center gap-2">
                        <p className="text-2xl font-mono font-bold tracking-widest">{classroom.classCode}</p>
                        <Button size="icon" variant="ghost" onClick={handleCopyCode}>
                            <Clipboard className="w-5 h-5"/>
                        </Button>
                    </div>
                </Card>
            </div>
        </CardHeader>
        <CardContent>
             <div className="flex flex-wrap gap-4 items-center text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary"/> <strong>{classroom.memberIds.length}</strong> members</span>
                <span className="text-muted-foreground">•</span>
                <span>Created by <strong>{classroom.creatorName}</strong></span>
            </div>
        </CardContent>
      </Card>
      
      {/* Placeholder for classroom content (posts, assignments, etc.) */}
      <Card className="min-h-[300px] flex items-center justify-center border-dashed">
          <div className="text-center text-muted-foreground">
            <h3 className="text-xl font-semibold">Classroom Stream</h3>
            <p>(Content like posts and assignments will appear here)</p>
          </div>
      </Card>

    </div>
  );
}

