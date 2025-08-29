
import { CreateQuestionForm } from '@/components/study/create-question-form';
import { BookOpenCheck } from 'lucide-react';

export default function CreateQuestionPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <BookOpenCheck className="w-8 h-8 mr-2 text-primary" />
        Create Study Question
      </h1>
      <CreateQuestionForm />
    </div>
  );
}
