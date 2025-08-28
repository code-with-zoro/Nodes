
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Users, Image as ImageIcon, Tag, PlusCircle } from "lucide-react";
import type { Community } from "@/types";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase/client";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const createCommunitySchema = z.object({
  name: z.string().min(3, "Community name must be at least 3 characters.").max(100, "Community name is too long."),
  description: z.string().min(10, "Description must be at least 10 characters.").max(500, "Description is too long."),
  tags: z.string().min(2, "Please add at least one tag.").max(100, "Tags list is too long."),
  imageUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

type CreateCommunityFormValues = z.infer<typeof createCommunitySchema>;

export function CreateCommunityForm() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);


  const form = useForm<CreateCommunityFormValues>({
    resolver: zodResolver(createCommunitySchema),
    defaultValues: {
      name: "",
      description: "",
      tags: "",
      imageUrl: "",
    },
  });

  const onSubmit = async (values: CreateCommunityFormValues) => {
    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create a community.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);

    try {
      const newCommunityData = {
        creatorId: currentUser.id,
        creatorName: currentUser.name || "A User",
        name: values.name,
        description: values.description,
        tags: values.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
        imageUrl: values.imageUrl || `https://placehold.co/400x200.png?text=${encodeURIComponent(values.name)}`,
        memberCount: 1, // Creator is the first member
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "communities"), newCommunityData);
      
      toast({
        title: "Community Created!",
        description: `${values.name} has been successfully created.`,
        variant: "default",
      });
      form.reset();
      router.push('/search?tab=communities');

    } catch (error) {
      console.error("Error creating community:", error);
      toast({ title: "Error", description: "Could not create community.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
            <Users className="w-7 h-7 text-primary" /> Create a New Community
        </CardTitle>
        <CardDescription>
            Build a space for students with shared interests to connect and collaborate.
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
                  <FormLabel>Community Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., AI Innovators Hub" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about your community..."
                      className="resize-none min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1"><Tag className="w-4 h-4"/> Tags</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., AI, Web Dev, Python" {...field} />
                  </FormControl>
                  <FormDescription>
                    Comma-separated list of relevant tags.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1"><ImageIcon className="w-4 h-4"/> Image URL (Optional)</FormLabel>
                  <FormControl>
                    <Input type="url" placeholder="https://example.com/community-image.png" {...field} />
                  </FormControl>
                  <FormDescription>
                    Link to an image for your community banner. If left blank, a placeholder will be used.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="border-t pt-6">
            <Button type="submit" disabled={isSubmitting || !currentUser} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              {isSubmitting ? "Creating..." : "Create Community"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
