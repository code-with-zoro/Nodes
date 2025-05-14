
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/types";
import { Save, UploadCloud } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(50, "Name is too long."),
  domain: z.string().min(1, "Please select a domain."),
  stream: z.string().min(1, "Please select a stream."),
  interests: z.string().min(2, "Please list at least one interest.").max(200, "Interests list is too long."), // For simplicity, a comma-separated string
  radiusPreference: z.number().min(1).max(100),
  bio: z.string().max(500, "Bio is too long.").optional(),
  profilePictureFile: z.custom<FileList>().optional(),
  backgroundPictureFile: z.custom<FileList>().optional(),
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

export function ProfileForm({ user }: ProfileFormProps) {
  const { toast } = useToast();
  const { user: authUser, updateUser } = useAuth();
  const [profilePreview, setProfilePreview] = useState<string | null>(user.avatarUrl);
  const [backgroundPreview, setBackgroundPreview] = useState<string | null>(user.backgroundUrl || null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      domain: user.domain,
      stream: user.stream,
      interests: user.interests.join(', '),
      radiusPreference: user.radiusPreference,
      bio: user.bio || "",
      profilePictureFile: undefined,
      backgroundPictureFile: undefined,
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    let updatedAvatarUrl = user.avatarUrl;
    let updatedBackgroundUrl = user.backgroundUrl;

    if (values.profilePictureFile && values.profilePictureFile.length > 0) {
      updatedAvatarUrl = `https://picsum.photos/seed/${user.id}-${Date.now()}/200/200`;
      toast({ title: "Profile Picture Updated", description: "New profile picture saved (simulated)." });
    }
    if (values.backgroundPictureFile && values.backgroundPictureFile.length > 0) {
      updatedBackgroundUrl = `https://picsum.photos/seed/${user.id}-bg-${Date.now()}/800/300`;
      toast({ title: "Background Picture Updated", description: "New background picture saved (simulated)." });
    }
    
    const updatedUserDetails: Partial<User> = {
      name: values.name,
      domain: values.domain,
      stream: values.stream,
      interests: values.interests.split(',').map(s => s.trim()),
      radiusPreference: values.radiusPreference,
      bio: values.bio,
      avatarUrl: updatedAvatarUrl,
      backgroundUrl: updatedBackgroundUrl,
    };

    if (authUser && authUser.id === user.id) {
      await updateUser(updatedUserDetails);
    } else {
      console.log("Profile updated for user (not current auth user):", user.id, updatedUserDetails);
    }
    
    toast({
      title: "Profile Updated!",
      description: "Your profile information has been saved.",
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <FormField
            control={form.control}
            name="profilePictureFile"
            render={({ field: { onChange, value, ...rest } }) => (
              <FormItem>
                <FormLabel>Profile Picture</FormLabel>
                {profilePreview && (
                  <div className="mt-2 mb-4 w-32 h-32 relative rounded-full overflow-hidden ring-2 ring-primary ring-offset-2" data-ai-hint="profile picture preview">
                    <Image src={profilePreview} alt="Profile Preview" fill style={{objectFit: 'cover'}} />
                  </div>
                )}
                <FormControl>
                  <Input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      onChange(e.target.files);
                      if (e.target.files && e.target.files[0]) {
                        setProfilePreview(URL.createObjectURL(e.target.files[0]));
                      } else {
                        setProfilePreview(user.avatarUrl);
                      }
                    }} 
                    {...rest}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="backgroundPictureFile"
            render={({ field: { onChange, value, ...rest } }) => (
              <FormItem>
                <FormLabel>Background Picture</FormLabel>
                 {backgroundPreview && (
                  <div className="mt-2 mb-4 w-full aspect-[16/6] relative rounded-md overflow-hidden border" data-ai-hint="background image banner">
                    <Image src={backgroundPreview} alt="Background Preview" fill style={{objectFit: 'cover'}}/>
                  </div>
                )}
                <FormControl>
                  <Input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      onChange(e.target.files);
                       if (e.target.files && e.target.files[0]) {
                        setBackgroundPreview(URL.createObjectURL(e.target.files[0]));
                      } else {
                        setBackgroundPreview(user.backgroundUrl || null); 
                      }
                    }} 
                    {...rest}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
              <FormLabel>Connection Radius Preference: {value} km</FormLabel>
              <FormControl>
                 <Slider
                  defaultValue={[value]}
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
        <Button type="submit" disabled={form.formState.isSubmitting} className="w-full sm:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </Form>
  );
}

