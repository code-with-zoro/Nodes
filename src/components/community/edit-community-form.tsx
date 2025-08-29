
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Users, Tag, Save, Lock, Globe, Settings } from "lucide-react";
import type { Community } from "@/types";
import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { db } from "@/lib/firebase/client";
import { doc, updateDoc } from "firebase/firestore";
import { Switch } from "@/components/ui/switch";

const editCommunitySchema = z.object({
  name: z.string().min(3, "Community name must be at least 3 characters.").max(100, "Community name is too long."),
  description: z.string().min(10, "Description must be at least 10 characters.").max(500, "Description is too long."),
  tags: z.string().min(2, "Please add at least one tag.").max(100, "Tags list is too long."),
  isPrivate: z.boolean().default(false),
});

type EditCommunityFormValues = z.infer<typeof editCommunitySchema>;

interface EditCommunityFormProps {
    community: Community;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onCommunityUpdate: (updatedData: Partial<Community>) => void;
}

export function EditCommunityForm({ community, isOpen, onOpenChange, onCommunityUpdate }: EditCommunityFormProps) {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<EditCommunityFormValues>({
    resolver: zodResolver(editCommunitySchema),
    defaultValues: {
      name: community.name,
      description: community.description,
      tags: community.tags.join(', '),
      isPrivate: community.privacy === 'private',
    },
  });

  useEffect(() => {
    form.reset({
        name: community.name,
        description: community.description,
        tags: community.tags.join(', '),
        isPrivate: community.privacy === 'private',
    });
  }, [community, form, isOpen]);


  const onSubmit = async (values: EditCommunityFormValues) => {
    if (!currentUser || currentUser.id !== community.creatorId) {
      toast({ title: "Unauthorized", description: "You are not the creator of this community.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);

    try {
        const updatedData: Partial<Community> = {
            name: values.name,
            description: values.description,
            tags: values.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0),
            privacy: values.isPrivate ? 'private' : 'public',
        };

        const communityRef = doc(db, "communities", community.id);
        await updateDoc(communityRef, updatedData);
        
        toast({ title: "Community Updated!", description: "Your community settings have been saved." });
        onCommunityUpdate(updatedData);
        onOpenChange(false);

    } catch (error) {
      console.error("Error updating community:", error);
      toast({ title: "Error", description: "Could not update community settings.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Settings className="w-6 h-6 text-primary"/>
                    Edit Community Settings
                </DialogTitle>
                <DialogDescription>
                    Manage your community's details and privacy.
                </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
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
                        name="isPrivate"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel className="flex items-center gap-1.5">
                                    {field.value ? <Lock className="w-4 h-4"/> : <Globe className="w-4 h-4"/>}
                                    {field.value ? 'Private Community' : 'Public Community'}
                                </FormLabel>
                                <FormDescription>
                                {field.value
                                    ? "Members must request to join."
                                    : "Anyone can join this community."
                                }
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            </FormItem>
                        )}
                    />
                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            <Save className="mr-2 h-4 w-4" />
                            {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}
