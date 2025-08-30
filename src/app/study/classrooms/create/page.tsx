
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { School, PlusCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase/client";
import { collection, addDoc, serverTimestamp, writeBatch, doc } from "firebase/firestore";
import { useState } from "react";
import type { Classroom } from "@/types";

const createClassroomSchema = z.object({
  name: z.string().min(3, "Classroom name must be at least 3 characters.").max(100),
  subject: z.string().min(2, "Subject must be at least 2 characters.").max(100),
});

type CreateClassroomFormValues = z.infer<typeof createClassroomSchema>;

export default function CreateClassroomPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateClassroomFormValues>({
    resolver: zodResolver(createClassroomSchema),
    defaultValues: {
      name: "",
      subject: "",
    },
  });

  const generateClassCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const onSubmit = async (values: CreateClassroomFormValues) => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to create a classroom.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    
    try {
      const newClassroomRef = doc(collection(db, "classrooms"));

      const newClassroomData: Omit<Classroom, 'id'> = {
        name: values.name,
        subject: values.subject,
        creatorId: currentUser.id,
        creatorName: currentUser.name || "A User",
        classCode: generateClassCode(),
        memberIds: [currentUser.id],
        createdAt: serverTimestamp(),
      };
      
      const userClassroomRef = doc(db, "users", currentUser.id, "classrooms", newClassroomRef.id);

      const batch = writeBatch(db);
      batch.set(newClassroomRef, newClassroomData);
      batch.set(userClassroomRef, {
        classroomId: newClassroomRef.id,
        joinedAt: serverTimestamp()
      });

      await batch.commit();

      toast({ title: "Classroom Created!", description: "Your new classroom is ready." });
      router.push(`/study/classrooms/${newClassroomRef.id}`);

    } catch (error) {
      console.error("Error creating classroom:", error);
      toast({ title: "Error", description: "Could not create classroom.", variant: "destructive" });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Button variant="outline" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Classrooms
      </Button>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <School className="w-7 h-7 text-primary" /> Create a Classroom
          </CardTitle>
          <CardDescription>
            Set up a private space for your study group with a unique join code.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Classroom Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Advanced Algorithms Study Group" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Computer Science" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="border-t pt-6">
              <Button type="submit" disabled={isSubmitting || !currentUser}>
                <PlusCircle className="mr-2 h-4 w-4" />
                {isSubmitting ? "Creating..." : "Create Classroom"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
