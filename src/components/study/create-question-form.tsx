
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, MessageSquare, Lock, Globe, Settings, Code, FileText, Columns } from "lucide-react";
import type { StudyQuestion, QuestionType } from "@/types";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useRouter } from "next/navigation";
import { addMockStudyQuestion } from "@/lib/mock-data";
import { domainOptions } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

const createQuestionSchema = z.object({
  questionType: z.enum(['standard', 'coding', 'difference']),
  domain: z.string({ required_error: "Please select a domain." }),
  questionText: z.string().min(10, "Question must be at least 10 characters.").max(1000),
  
  // Standard and Coding
  answerText: z.string().max(3000).optional(),
  
  // Coding
  starterCode: z.string().max(2000).optional(),

  // Difference
  sharedContext: z.string().max(500).optional(),
  topicA: z.string().max(1500).optional(),
  topicB: z.string().max(1500).optional(),
  
  // Metadata
  areCommentsEnabled: z.boolean().default(true),
  isPublic: z.boolean().default(true),

}).superRefine((data, ctx) => {
    switch(data.questionType) {
        case 'standard':
            if (!data.answerText || data.answerText.length < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Answer cannot be empty.", path: ["answerText"] });
            }
            break;
        case 'coding':
            if (!data.answerText || data.answerText.length < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Explanation cannot be empty.", path: ["answerText"] });
            }
            break;
        case 'difference':
             if (!data.topicA || data.topicA.length < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: "This field cannot be empty.", path: ["topicA"] });
            }
            if (!data.topicB || data.topicB.length < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: "This field cannot be empty.", path: ["topicB"] });
            }
            break;
    }
});

type CreateQuestionFormValues = z.infer<typeof createQuestionSchema>;

export function CreateQuestionForm() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateQuestionFormValues>({
    resolver: zodResolver(createQuestionSchema),
    defaultValues: {
      questionType: "standard",
      domain: "",
      questionText: "",
      areCommentsEnabled: true,
      isPublic: true,
    },
  });

  const questionType = form.watch("questionType");

  const onSubmit = async (values: CreateQuestionFormValues) => {
    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create a question.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const newQuestion: StudyQuestion = {
        id: `question-${Date.now()}`,
        authorId: currentUser.id,
        domain: values.domain,
        questionText: values.questionText,
        questionType: values.questionType,
        areCommentsEnabled: values.areCommentsEnabled,
        isPublic: values.isPublic,
        // Add fields based on type
        ...(values.questionType === 'standard' && { answerText: values.answerText }),
        ...(values.questionType === 'coding' && { answerText: values.answerText, starterCode: values.starterCode }),
        ...(values.questionType === 'difference' && { sharedContext: values.sharedContext, topicA: values.topicA, topicB: values.topicB }),
    };
    
    addMockStudyQuestion(newQuestion);
    
    toast({
      title: "Question Created!",
      description: "Your question has been added to the Study Hub.",
      variant: "default",
    });
    
    form.reset();
    router.push('/study');
  };

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl">New Question Details</CardTitle>
        <CardDescription>
            Contribute to the community by adding a new study question.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
             <FormField
              control={form.control}
              name="questionType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Question Format</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      <FormItem>
                        <FormControl>
                            <RadioGroupItem value="standard" id="q-standard" className="sr-only peer" />
                        </FormControl>
                        <FormLabel htmlFor="q-standard" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                           <FileText className="mb-3 h-6 w-6" /> Standard Q&A
                        </FormLabel>
                      </FormItem>
                       <FormItem>
                        <FormControl>
                           <RadioGroupItem value="coding" id="q-coding" className="sr-only peer" />
                        </FormControl>
                         <FormLabel htmlFor="q-coding" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                           <Code className="mb-3 h-6 w-6" /> Coding Challenge
                        </FormLabel>
                      </FormItem>
                       <FormItem>
                        <FormControl>
                           <RadioGroupItem value="difference" id="q-difference" className="sr-only peer" />
                        </FormControl>
                        <FormLabel htmlFor="q-difference" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                           <Columns className="mb-3 h-6 w-6" /> Difference Between
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="domain"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Domain</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select the question's domain" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {domainOptions.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Categorizing helps others find relevant questions.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="questionText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What is your question?"
                      className="resize-y min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Conditional Answer Fields */}
            {questionType === 'standard' && (
                <FormField
                    control={form.control}
                    name="answerText"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Answer</FormLabel>
                        <FormControl>
                            <Textarea placeholder="Provide a detailed answer." className="resize-y min-h-[150px]" {...field}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}
            {questionType === 'coding' && (
                <div className="space-y-6 p-4 border rounded-md">
                     <FormField
                        control={form.control}
                        name="answerText"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Explanation</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Explain the approach and logic behind the optimal solution." className="resize-y min-h-[120px]" {...field}/>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="starterCode"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Starter Code (Optional)</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Provide some boilerplate code for the user to start with." className="resize-y min-h-[120px] font-mono" {...field}/>
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            )}
            {questionType === 'difference' && (
                <div className="space-y-6 p-4 border rounded-md">
                    <FormField
                        control={form.control}
                        name="sharedContext"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Shared Context (Optional)</FormLabel>
                                <FormControl><Input placeholder="e.g., In the context of JavaScript..." {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="topicA"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Topic 1</FormLabel>
                                <FormControl><Textarea placeholder="Explain the first topic..." className="resize-y min-h-[150px]" {...field}/></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="topicB"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Topic 2</FormLabel>
                                <FormControl><Textarea placeholder="Explain the second topic..." className="resize-y min-h-[150px]" {...field}/></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>
            )}


            {/* Advanced Settings */}
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-lg font-medium flex items-center gap-2"><Settings className="w-5 h-5"/> Advanced Options</h3>
                 <FormField
                    control={form.control}
                    name="areCommentsEnabled"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel className="flex items-center gap-1.5"><MessageSquare className="w-4 h-4"/> Enable Discussions</FormLabel>
                            <FormDescription>Allow users to comment and discuss this question.</FormDescription>
                        </div>
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl>
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="isPublic"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel className="flex items-center gap-1.5">
                                {field.value ? <Globe className="w-4 h-4"/> : <Lock className="w-4 h-4"/>}
                                {field.value ? 'Public Question' : 'Connections Only'}
                            </FormLabel>
                            <FormDescription>
                                {field.value ? 'Visible to everyone on the platform.' : 'Only visible to your connections.'}
                            </FormDescription>
                        </div>
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl>
                        </FormItem>
                    )}
                />
            </div>


          </CardContent>
          <CardFooter className="border-t pt-6">
            <Button type="submit" disabled={isSubmitting || !currentUser} className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              {isSubmitting ? "Submitting..." : "Submit Question"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
