
"use client";

import Link from "next/link";
import type { StudyQuestion } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { memo } from "react";

interface QuestionListItemProps {
  question: StudyQuestion;
}

const QuestionListItemComponent = ({ question }: QuestionListItemProps) => {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate pr-4">
          <Link href={`/study/${question.id}`} className="hover:underline">
            {question.questionText}
          </Link>
        </p>
        <Badge variant="secondary" className="mt-1 font-normal text-xs">{question.domain}</Badge>
      </div>
      <Button asChild size="sm" variant="ghost" className="shrink-0">
        <Link href={`/study/${question.id}`}>
          Solve <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
};

export const QuestionListItem = memo(QuestionListItemComponent);
