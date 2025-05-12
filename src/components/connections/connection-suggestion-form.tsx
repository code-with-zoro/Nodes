"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { User } from "@/types";
import type { SuggestConnectionsInput } from '@/ai/flows/suggest-connections';
import { Lightbulb } from "lucide-react";

const connectionFormSchema = z.object({
  profileSummary: z.string().min(20, "Profile summary needs to be at least 20 characters.").max(1000, "Summary is too long."),
  radiusPreferences: z.number().min(1).max(100),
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
    },
  });

  const handleSubmit = (values: ConnectionFormValues) => {
    onSubmit({
      profileSummary: values.profileSummary,
      radiusPreferences: values.radiusPreferences.toString() + " km", // AI model expects string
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
              <FormMessage />
            </FormItem>
          )}
        />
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
