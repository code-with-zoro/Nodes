
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import type { Classroom } from '@/types';
import { db } from '@/lib/firebase/client';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { School, PlusCircle, LogIn } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

async function getUserClassrooms(userId: string): Promise<Classroom[]> {
  const classroomsRef = collection(db, 'classrooms');
  const q = query(classroomsRef, where('memberIds', 'array-contains', userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Classroom));
}

function JoinClassroomDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [classCode, setClassCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleJoin = async () => {
    if (!currentUser || !classCode.trim()) return;
    setIsJoining(true);

    try {
      const classroomsRef = collection(db, 'classrooms');
      const q = query(classroomsRef, where('classCode', '==', classCode.trim()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({ title: "Invalid Code", description: "No classroom found with that code.", variant: "destructive" });
        return;
      }

      const classroomDoc = querySnapshot.docs[0];
      const classroomData = classroomDoc.data() as Classroom;

      if (classroomData.memberIds.includes(currentUser.id)) {
        toast({ title: "Already a Member", description: "You are already in this classroom.", variant: "default" });
        setIsOpen(false);
        router.push(`/study/classrooms/${classroomDoc.id}`);
        return;
      }

      const classroomRef = doc(db, 'classrooms', classroomDoc.id);
      await updateDoc(classroomRef, {
        memberIds: arrayUnion(currentUser.id)
      });
      
      toast({ title: "Success!", description: `You have joined ${classroomData.name}.` });
      setIsOpen(false);
      router.push(`/study/classrooms/${classroomDoc.id}`);

    } catch (error) {
      console.error("Error joining classroom:", error);
      toast({ title: "Error", description: "Could not join the classroom.", variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Join Classroom</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Join a Classroom</AlertDialogTitle>
          <AlertDialogDescription>
            Enter the unique code provided by the classroom creator to join.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="py-2">
          <Input
            placeholder="Enter class code..."
            value={classCode}
            onChange={(e) => setClassCode(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleJoin} disabled={!classCode.trim() || isJoining}>
            {isJoining ? 'Joining...' : 'Join'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}


export default function ClassroomsPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClassrooms = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    const userClassrooms = await getUserClassrooms(currentUser.id);
    setClassrooms(userClassrooms);
    setIsLoading(false);
  }, [currentUser]);

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchClassrooms();
    } else if (!authLoading && !currentUser) {
      setIsLoading(false);
    }
  }, [authLoading, currentUser, fetchClassrooms]);

  if (isLoading || authLoading) {
    return (
        <div className="container mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <Skeleton className="h-12 w-64" />
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-10 w-32" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <ContentCardSkeleton key={`classroom-skel-${i}`} />)}
            </div>
        </div>
    );
  }
  
  if (!currentUser) {
      return (
          <div className="text-center py-16">
              <School className="mx-auto h-16 w-16 text-muted-foreground opacity-50 mb-4" />
              <h2 className="text-2xl font-bold">Sign in to view your classrooms</h2>
              <p className="text-muted-foreground mb-4">Join or create classrooms to collaborate with peers.</p>
              <Button asChild>
                  <Link href="/signin"><LogIn className="mr-2 h-4 w-4"/>Sign In</Link>
              </Button>
          </div>
      )
  }

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-3 rounded-full">
            <School className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Classrooms</h1>
            <p className="text-muted-foreground">Collaborate, share materials, and learn together.</p>
          </div>
        </div>
        <div className="flex gap-2">
            <JoinClassroomDialog />
            <Button asChild>
                <Link href="/study/classrooms/create">
                    <PlusCircle className="mr-2 h-4 w-4" /> Create Classroom
                </Link>
            </Button>
        </div>
      </div>

      <section>
        {classrooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classrooms.map((classroom) => (
              <ClassroomCard key={classroom.id} classroom={classroom} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-muted/40 rounded-lg border-2 border-dashed">
            <h3 className="text-2xl font-semibold text-foreground">No Classrooms Yet</h3>
            <p className="text-muted-foreground mt-2 mb-6 max-w-md mx-auto">You haven't joined or created any classrooms. Join one with a code or create your own to get started.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ClassroomCard({ classroom }: { classroom: Classroom }) {
    return (
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col">
            <CardHeader>
                <CardTitle className="truncate">{classroom.name}</CardTitle>
                <CardDescription>Subject: {classroom.subject}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">Created by: {classroom.creatorName}</p>
                <p className="text-sm text-muted-foreground">{classroom.memberIds.length} members</p>
            </CardContent>
            <CardFooter>
                <Button asChild className="w-full">
                    <Link href={`/study/classrooms/${classroom.id}`}>Enter Classroom</Link>
                </Button>
            </CardFooter>
        </Card>
    )
}

function ContentCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}
