
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/types";
import { Save, Camera } from "lucide-react"; 
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { domainOptions, streamOptions } from "@/lib/constants";
import { storage } from "@/lib/firebase/client";
import { ref, uploadBytes, getDownloadURL, type StorageReference } from "firebase/storage";

const fileSchema = typeof window !== 'undefined' ? z.instanceof(FileList).optional() : z.any().optional();

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(50, "Name is too long."),
  domain: z.string().min(1, "Please select a domain."),
  stream: z.string().min(1, "Please select a stream."),
  interests: z.string().min(2, "Please list at least one interest.").max(200, "Interests list is too long."),
  radiusPreference: z.number().min(1).max(100),
  bio: z.string().max(500, "Bio is too long.").optional(),
  avatarFile: fileSchema,
  backgroundFile: fileSchema,
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: User; 
  onUpdateSuccess?: () => void;
}

// Helper function for uploading an image
async function uploadImage(file: File, storageRef: StorageReference): Promise<string> {
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}

export function ProfileForm({ user: initialUser, onUpdateSuccess }: ProfileFormProps) {
  const { toast } = useToast();
  const { user: authUser, updateUserProfile, loading: authLoading } = useAuth(); 
  
  const currentUser = authUser && authUser.id === initialUser.id ? authUser : initialUser;

  const [profilePreview, setProfilePreview] = useState<string | null>(currentUser.avatarUrl);
  const [backgroundPreview, setBackgroundPreview] = useState<string | null>(currentUser.backgroundUrl || null);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);


  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser.name || "",
      domain: currentUser.domain || "",
      stream: currentUser.stream || "",
      interests: currentUser.interests?.join(', ') || "",
      radiusPreference: currentUser.radiusPreference || 10,
      bio: currentUser.bio || "",
      avatarFile: undefined,
      backgroundFile: undefined,
    },
  });

  useEffect(() => {
    form.reset({
      name: currentUser.name || "",
      domain: currentUser.domain || "",
      stream: currentUser.stream || "",
      interests: currentUser.interests?.join(', ') || "",
      radiusPreference: currentUser.radiusPreference || 10,
      bio: currentUser.bio || "",
    });
    setProfilePreview(currentUser.avatarUrl);
    setBackgroundPreview(currentUser.backgroundUrl || null);
  }, [currentUser, form]);


  const onSubmit = async (values: ProfileFormValues) => {
    if (!authUser) {
      toast({ title: "Error", description: "You must be logged in to update your profile.", variant: "destructive" });
      return;
    }

    // Immediately update text-based data
    const updatedTextDetails: Partial<User> = {
      name: values.name,
      domain: values.domain,
      stream: values.stream,
      interests: values.interests.split(',').map(s => s.trim()).filter(s => s.length > 0),
      radiusPreference: values.radiusPreference,
      bio: values.bio,
    };

    try {
      await updateUserProfile(updatedTextDetails);
      toast({
        title: "Profile Updating...",
        description: "Your profile information has been saved. Images are uploading in the background.",
      });

      if (onUpdateSuccess) {
        onUpdateSuccess();
      }
    } catch (error) {
      console.error("Error updating profile text data:", error);
      toast({ title: "Error", description: "Failed to update profile details.", variant: "destructive"});
      return; // Stop if the main update fails
    }

    // Handle file uploads in the background
    try {
      const uploadPromises: Promise<[string, string] | null>[] = [];

      if (values.avatarFile?.[0]) {
        const file = values.avatarFile[0];
        const storageRef = ref(storage, `avatars/${authUser.id}/${file.name}`);
        uploadPromises.push(uploadImage(file, storageRef).then(url => ['avatarUrl', url]));
      }

      if (values.backgroundFile?.[0]) {
        const file = values.backgroundFile[0];
        const storageRef = ref(storage, `backgrounds/${authUser.id}/${file.name}`);
        uploadPromises.push(uploadImage(file, storageRef).then(url => ['backgroundUrl', url]));
      }
      
      if (uploadPromises.length > 0) {
        const results = await Promise.all(uploadPromises);
        const imageUrlUpdates = results.reduce((acc, result) => {
          if (result) {
            acc[result[0] as keyof User] = result[1];
          }
          return acc;
        }, {} as Partial<User>);
        
        if (Object.keys(imageUrlUpdates).length > 0) {
          await updateUserProfile(imageUrlUpdates);
           toast({
            title: "Images Updated!",
            description: "Your new profile images have been saved.",
          });
        }
      }

    } catch (error) {
       console.error("Error uploading images:", error);
       toast({ title: "Image Upload Failed", description: "Could not save your new images.", variant: "destructive"});
    }
  };

  if (authLoading && !authUser) {
    return <p>Loading profile editor...</p>;
  }
  if (!authUser && !authLoading) {
    return <p>Please sign in to edit your profile.</p>
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 items-center">
            <FormItem>
              <FormLabel>Profile Picture</FormLabel>
              <div
                className="mt-2 relative w-32 h-32 rounded-full overflow-hidden ring-2 ring-primary ring-offset-2 group cursor-pointer"
                onClick={() => avatarInputRef.current?.click()}
                data-ai-hint="profile picture preview"
              >
                <Image 
                  src={profilePreview || 'https://placehold.co/200x200.png'} 
                  alt="Profile Preview" 
                  fill 
                  style={{objectFit: 'cover'}} 
                  sizes="128px" 
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <FormField
                control={form.control}
                name="avatarFile"
                render={({ field }) => (
                  <FormControl>
                    <Input 
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={avatarInputRef}
                      onChange={(e) => {
                        field.onChange(e.target.files);
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setProfilePreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          setProfilePreview(currentUser.avatarUrl);
                        }
                      }}
                    />
                  </FormControl>
                )}
              />
              <FormMessage />
            </FormItem>

          <FormItem>
            <FormLabel>Background Picture</FormLabel>
            <div 
              className="mt-2 w-full aspect-[16/6] relative rounded-lg overflow-hidden border group bg-muted"
              data-ai-hint="background image banner"
            >
              {backgroundPreview ? (
                <Image src={backgroundPreview} alt="Background Preview" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 100vw, 50vw"/>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                  No background set
                </div>
              )}
               <div 
                  className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => backgroundInputRef.current?.click()}
                >
                  <Button type="button" variant="secondary" size="sm">
                    <Camera className="mr-2 h-4 w-4" /> Change Banner
                  </Button>
                </div>
            </div>
             <FormField
                control={form.control}
                name="backgroundFile"
                render={({ field }) => (
                  <FormControl>
                    <Input 
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={backgroundInputRef}
                      onChange={(e) => {
                        field.onChange(e.target.files);
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setBackgroundPreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          setBackgroundPreview(currentUser.backgroundUrl || null);
                        }
                      }}
                    />
                  </FormControl>
                )}
              />
            <FormMessage />
          </FormItem>
        </div>


        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Your full name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="domain"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Domain</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your domain" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {domainOptions.map(option => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stream"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stream/Specialization</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your stream/specialization" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {streamOptions.map(option => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="interests"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Interests</FormLabel>
              <FormControl>
                <Input placeholder="e.g., AI, Web Development, Hiking" {...field} />
              </FormControl>
              <FormDescription>
                Comma-separated list of your interests.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="radiusPreference"
          render={({ field: { onChange, value } }) => (
            <FormItem>
              <FormLabel>Connection Radius Preference: {value} km</FormLabel>
              <FormControl>
                 <Slider
                  value={[value]}
                  max={100}
                  min={1}
                  step={1}
                  onValueChange={(vals) => onChange(vals[0])}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us a little about yourself"
                  className="resize-none min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={form.formState.isSubmitting || authLoading} className="w-full sm:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}
