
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
import { Save } from "lucide-react"; // UploadCloud removed as it's for Firebase Storage
import Image from "next/image";
import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
// Firebase Storage imports removed: import { storage } from "@/lib/firebase/client";
// import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(50, "Name is too long."),
  domain: z.string().min(1, "Please select a domain."),
  stream: z.string().min(1, "Please select a stream."),
  interests: z.string().min(2, "Please list at least one interest.").max(200, "Interests list is too long."),
  radiusPreference: z.number().min(1).max(100),
  bio: z.string().max(500, "Bio is too long.").optional(),
  // File inputs removed for dummy auth
  // profilePictureFile: z.custom<FileList>().optional(), 
  // backgroundPictureFile: z.custom<FileList>().optional(),
  avatarUrl: z.string().url("Invalid avatar URL").optional().or(z.literal('')), // For direct URL input
  backgroundUrl: z.string().url("Invalid background URL").optional().or(z.literal('')), // For direct URL input
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: User; 
}

const domainOptions = [
  "Computer Science", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering",
  "Arts & Humanities", "Business", "Fine Arts", "Science", "Medicine", "Law",
  "Social Sciences", "Education", "Architecture", "Agriculture", "Environmental Science", "Other"
];

const streamOptions = [
  "Software Engineering", "Data Science", "AI/ML", "Cybersecurity", "Robotics", "Product Design",
  "Marketing", "Finance", "Human Resources", "Creative Writing", "Journalism", "Visual Arts",
  "Theoretical Physics", "Organic Chemistry", "Clinical Psychology", "Biotechnology", "General Management",
  "Research", "Consulting", "Entrepreneurship", "Other"
];

export function ProfileForm({ user: initialUser }: ProfileFormProps) {
  const { toast } = useToast();
  const { user: authUser, updateUserProfile, loading: authLoading } = useAuth(); 
  
  const currentUser = authUser && authUser.id === initialUser.id ? authUser : initialUser;

  const [profilePreview, setProfilePreview] = useState<string | null>(currentUser.avatarUrl);
  const [backgroundPreview, setBackgroundPreview] = useState<string | null>(currentUser.backgroundUrl || null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser.name || "",
      domain: currentUser.domain || "",
      stream: currentUser.stream || "",
      interests: currentUser.interests?.join(', ') || "",
      radiusPreference: currentUser.radiusPreference || 10,
      bio: currentUser.bio || "",
      avatarUrl: currentUser.avatarUrl || "",
      backgroundUrl: currentUser.backgroundUrl || "",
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
      avatarUrl: currentUser.avatarUrl || "",
      backgroundUrl: currentUser.backgroundUrl || "",
    });
    setProfilePreview(currentUser.avatarUrl);
    setBackgroundPreview(currentUser.backgroundUrl || null);
  }, [currentUser, form]);


  const onSubmit = async (values: ProfileFormValues) => {
    if (!authUser) {
      toast({ title: "Error", description: "You must be logged in to update your profile.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    try {
      const updatedUserDetails: Partial<User> = {
        name: values.name,
        domain: values.domain,
        stream: values.stream,
        interests: values.interests.split(',').map(s => s.trim()).filter(s => s.length > 0),
        radiusPreference: values.radiusPreference,
        bio: values.bio,
        avatarUrl: values.avatarUrl || profilePreview || `https://picsum.photos/seed/${values.name.split(' ')[0]}/200/200`,
        backgroundUrl: values.backgroundUrl || backgroundPreview || `https://picsum.photos/seed/${values.name.split(' ')[0]}-bg/800/300`,
      };
      
      await updateUserProfile(updatedUserDetails); 
      
      toast({
        title: "Profile Updated!",
        description: "Your profile information has been saved.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive"});
    } finally {
      setIsSubmitting(false);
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
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <FormItem>
            <FormLabel>Profile Picture</FormLabel>
            {profilePreview && (
              <div className="mt-2 mb-4 w-32 h-32 relative rounded-full overflow-hidden ring-2 ring-primary ring-offset-2" data-ai-hint="profile picture preview">
                <Image src={profilePreview} alt="Profile Preview" fill style={{objectFit: 'cover'}} sizes="128px" />
              </div>
            )}
            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormControl>
                  <Input 
                    type="url" 
                    placeholder="Enter image URL or leave for default"
                    {...field} 
                    onChange={(e) => {
                        field.onChange(e);
                        if (e.target.value && e.target.value.startsWith('http')) {
                            setProfilePreview(e.target.value);
                        } else if (!e.target.value) {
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
             {backgroundPreview && (
              <div className="mt-2 mb-4 w-full aspect-[16/6] relative rounded-md overflow-hidden border" data-ai-hint="background image banner">
                <Image src={backgroundPreview} alt="Background Preview" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 100vw, 50vw"/>
              </div>
            )}
            <FormField
              control={form.control}
              name="backgroundUrl"
              render={({ field }) => (
                <FormControl>
                  <Input 
                    type="url" 
                    placeholder="Enter image URL or leave for default" 
                    {...field}
                     onChange={(e) => {
                        field.onChange(e);
                        if (e.target.value && e.target.value.startsWith('http')) {
                            setBackgroundPreview(e.target.value);
                        } else if (!e.target.value) {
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
          render={({ field: { onChange, value, ...restField } }) => (
            <FormItem>
              <FormLabel>Connection Radius Preference: {value || 10} km</FormLabel>
              <FormControl>
                 <Slider
                  defaultValue={[value || 10]}
                  max={100}
                  min={1}
                  step={1}
                  onValueChange={(vals) => onChange(vals[0])}
                  {...restField}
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
        <Button type="submit" disabled={isSubmitting || authLoading} className="w-full sm:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}
