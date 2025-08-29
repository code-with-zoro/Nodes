
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle } from "lucide-react";
import type { StudyQuestion } from "@/types";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useRouter } from "next/navigation";
import { addMockStudyQuestion } from "@/lib/mock-data";
import { domainOptions } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const createQuestionSchema = z.object({
  questionText: z.string().min(10, "Question must be at least 10 characters.").max(1000, "Question is too long."),
  answerText: z.string().min(1, "Answer cannot be empty.").max(2000, "Answer is too long."),
  domain: z.string({
    required_error: "Please select a domain for the question.",
  }),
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
      questionText: "",
      answerText: "",
      domain: "",
    },
  });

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
        questionText: values.questionText,
        answerText: values.answerText,
        domain: values.domain,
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
            <FormField
              control={form.control}
              name="answerText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Answer / Explanation</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide a detailed answer or explanation."
                      className="resize-y min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                   <FormDescription>
                    Provide a clear and concise answer.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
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
