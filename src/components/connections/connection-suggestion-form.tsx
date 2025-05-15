
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@/types";
import type { SuggestConnectionsInput } from '@/ai/flows/suggest-connections';
import { Lightbulb, Heart, BookCopy } from "lucide-react";
import { domainOptions } from "@/lib/constants";

const connectionFormSchema = z.object({
  profileSummary: z.string().min(20, "Profile summary needs to be at least 20 characters.").max(1000, "Summary is too long."),
  radiusPreferences: z.number().min(1).max(100),
  targetInterests: z.string().optional(),
  targetDomain: z.string().optional(), // Stays optional
});

type ConnectionFormValues = z.infer<typeof connectionFormSchema>;

interface ConnectionSuggestionFormProps {
  currentUser: User;
  onSubmit: (data: SuggestConnectionsInput) => void;
  isSubmitting: boolean;
}

export function ConnectionSuggestionForm({ currentUser, onSubmit, isSubmitting }: ConnectionSuggestionFormProps) {
  const defaultProfileSummary = `User is in ${currentUser.domain} (${currentUser.stream}). Interests include ${currentUser.interests.join(', ')}. Bio: ${currentUser.bio}`;
  
  const form = useForm<ConnectionFormValues>({
    resolver: zodResolver(connectionFormSchema),
    defaultValues: {
      profileSummary: defaultProfileSummary.substring(0, 1000),
      radiusPreferences: currentUser.radiusPreference,
      targetInterests: "",
      targetDomain: undefined, // Changed default from "" to undefined
    },
  });

  const handleSubmit = (values: ConnectionFormValues) => {
    onSubmit({
      profileSummary: values.profileSummary,
      radiusPreferences: values.radiusPreferences.toString() + " km",
      targetInterests: values.targetInterests || undefined,
      targetDomain: values.targetDomain || undefined, // Will be undefined if placeholder is showing
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="profileSummary"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Profile Summary (for AI)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="A brief summary of your profile, interests, and what you're looking for."
                  className="resize-none min-h-[120px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>This helps the AI understand your background.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
            control={form.control}
            name="targetInterests"
            render={({ field }) => (
                <FormItem>
                <FormLabel className="flex items-center gap-1.5"><Heart className="w-4 h-4"/> Target Interests (Optional)</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., AI, Web Dev, Hiking" {...field} />
                </FormControl>
                <FormDescription>Comma-separated list of interests you&apos;re looking for in connections.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="targetDomain"
            render={({ field }) => (
                <FormItem>
                <FormLabel className="flex items-center gap-1.5"><BookCopy className="w-4 h-4"/> Target Domain (Optional)</FormLabel>
                 <Select 
                    onValueChange={field.onChange} 
                    value={field.value || ""} // Ensure value is controlled, map undefined to "" for Select
                 >
                    <FormControl>
                        <SelectTrigger>
                           <SelectValue placeholder="Select a target domain" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {/* Removed: <SelectItem value="">Any Domain</SelectItem> */}
                        {domainOptions.map(option => (
                           <SelectItem key={option} value={option}>{option}</SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                <FormDescription>A specific academic domain you&apos;d like to connect with.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <FormField
          control={form.control}
          name="radiusPreferences"
          render={({ field: { onChange, value, ...restField } }) => (
            <FormItem>
              <FormLabel>Preferred Connection Radius: {value} km</FormLabel>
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
              <FormDescription>How far out should the AI look for connections?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
          <Lightbulb className="mr-2 h-4 w-4" />
          {isSubmitting ? "Getting Suggestions..." : "Suggest Connections"}
        </Button>
      </form>
    </Form>
  );
}
