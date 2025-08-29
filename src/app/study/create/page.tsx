
"use client";

import { CreateQuestionForm } from '@/components/study/create-question-form';
import { Button } from '@/components/ui/button';
import { BookOpenCheck, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CreateQuestionPage() {
  const router = useRouter();

  return (
    <div className="max-w-2xl mx-auto">
       <Button variant="outline" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Study Hub
      </Button>
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <BookOpenCheck className="w-8 h-8 mr-2 text-primary" />
        Create Study Question
      </h1>
      <CreateQuestionForm />
    </div>
  );
}
