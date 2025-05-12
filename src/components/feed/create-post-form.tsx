"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Send, PenSquare, Lightbulb, Image as ImageIcon } from "lucide-react";
import type { PostType } from "@/types";
import { useState } from "react";

const createPostSchema = z.object({
  postType: z.enum(["thought", "idea", "photo"]),
  content: z.string().max(1000).optional(), // For thought content or photo caption
  ideaTitle: z.string().max(100).optional(), // For idea title
  ideaDescription: z.string().max(1000).optional(), // For idea description
  photo: z.custom<FileList>((val) => val instanceof FileList, "Please select a file").optional(), // For photo
}).superRefine((data, ctx) => {
  switch (data.postType) {
    case "thought":
      if (!data.content || data.content.trim().length < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Thought content cannot be empty.", path: ["content"] });
      }
      break;
    case "idea":
      if (!data.ideaTitle || data.ideaTitle.trim().length < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Idea title cannot be empty.", path: ["ideaTitle"] });
      }
      if (!data.ideaDescription || data.ideaDescription.trim().length < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Idea description cannot be empty.", path: ["ideaDescription"] });
      }
      break;
    case "photo":
      if (!data.photo || data.photo.length === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Please select a photo.", path: ["photo"] });
      }
      // Content (caption) for photo is optional
      break;
  }
});

type CreatePostFormValues = z.infer<typeof createPostSchema>;

export function CreatePostForm() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<PostType>("thought");

  const form = useForm<CreatePostFormValues>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      postType: "thought",
      content: "",
      ideaTitle: "",
      ideaDescription: "",
      photo: undefined,
    },
  });

  const onSubmit = async (values: CreatePostFormValues) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let toastMessage = "Post Created!";
    let postDetails = {};

    switch(values.postType) {
      case "thought":
        toastMessage = "Thought Shared!";
        postDetails = { type: values.postType, content: values.content };
        break;
      case "idea":
        toastMessage = "Idea Shared!";
        postDetails = { type: values.postType, title: values.ideaTitle, description: values.ideaDescription };
        break;
      case "photo":
        toastMessage = "Photo Shared!";
        // In a real app, upload values.photo[0] and get a URL
        const photoFile = values.photo?.[0];
        postDetails = { type: values.postType, photo: photoFile?.name, caption: values.content };
        break;
    }

    console.log("New post created:", postDetails, values);
    toast({
      title: toastMessage,
      description: "Your content has been shared with the community.",
      variant: "default",
    });
    form.reset({
      postType: activeTab, // Reset to current tab type
      content: "",
      ideaTitle: "",
      ideaDescription: "",
      photo: undefined,
    });
    // If there's a file input, it might need manual reset if RHF doesn't clear it.
    const fileInput = document.getElementById('photo-input') as HTMLInputElement | null;
    if (fileInput) fileInput.value = '';
  };

  const handleTabChange = (value: string) => {
    const newTab = value as PostType;
    setActiveTab(newTab);
    form.setValue("postType", newTab);
     // Clear relevant fields when switching tabs to avoid validation errors from other tabs
    if (newTab === 'thought') {
      form.resetField("ideaTitle");
      form.resetField("ideaDescription");
      form.resetField("photo");
    } else if (newTab === 'idea') {
      form.resetField("content"); // Clear thought/caption content
      form.resetField("photo");
    } else if (newTab === 'photo') {
      form.resetField("ideaTitle");
      form.resetField("ideaDescription");
      // content field is used for caption in photo, so don't clear it unless explicitly needed
    }
  }

  return (
    <Card className="mb-6 shadow-md">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <CardHeader className="p-0 border-b">
              <TabsList className="grid w-full grid-cols-3 rounded-none h-14">
                <TabsTrigger value="thought" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
                  <PenSquare className="w-5 h-5 mr-2" /> Share a Thought
                </TabsTrigger>
                <TabsTrigger value="idea" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
                  <Lightbulb className="w-5 h-5 mr-2" /> Post an Idea
                </TabsTrigger>
                <TabsTrigger value="photo" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
                  <ImageIcon className="w-5 h-5 mr-2" /> Upload a Photo
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <CardContent className="pt-6">
              <TabsContent value="thought" className="m-0 space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">What's on your mind?</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What's on your mind?"
                          className="resize-none min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="idea" className="m-0 space-y-4">
                <FormField
                  control={form.control}
                  name="ideaTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Idea Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., New Project Concept" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ideaDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Idea Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your idea in detail..."
                          className="resize-none min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="photo" className="m-0 space-y-4">
                <FormField
                  control={form.control}
                  name="photo"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Upload Photo</FormLabel>
                      <FormControl>
                        <Input 
                          id="photo-input"
                          type="file" 
                          accept="image/*"
                          onChange={(e) => onChange(e.target.files)}
                          {...rest} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content" // Re-using 'content' for photo caption
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Caption (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add a caption to your photo..."
                          className="resize-none min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
            </CardContent>
          </Tabs>
          
          <CardFooter className="flex justify-end pt-0">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Send className="mr-2 h-4 w-4" />
              {form.formState.isSubmitting ? "Posting..." : "Post"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}