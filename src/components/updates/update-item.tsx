
"use client";

import type { AppUpdate } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { CalendarClock, CheckCircle, Construction, FlaskConical, Rocket } from 'lucide-react';
import { memo } from 'react';

interface UpdateItemProps {
  update: AppUpdate;
}

const UpdateItemComponent = ({ update }: UpdateItemProps) => {
  const getStatusBadgeVariant = (status: AppUpdate['status']) => {
    switch (status) {
      case 'Launched':
        return 'default';
      case 'Beta Testing':
        return 'secondary';
      case 'In Development':
        return 'outline';
      case 'Coming Soon':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: AppUpdate['status']) => {
    switch (status) {
      case 'Launched':
        return <CheckCircle className="w-4 h-4 mr-1.5" />;
      case 'Beta Testing':
        return <FlaskConical className="w-4 h-4 mr-1.5" />;
      case 'In Development':
        return <Construction className="w-4 h-4 mr-1.5" />;
      case 'Coming Soon':
        return <Rocket className="w-4 h-4 mr-1.5" />;
      default:
        return null;
    }
  }

  return (
    <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      {update.imageUrl && (
        <div className="relative w-full h-48 bg-muted" data-ai-hint="update feature image">
          <Image
            src={update.imageUrl}
            alt={update.title}
            fill
            style={{ objectFit: 'cover' }}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-1">
          <CardTitle className="text-xl font-semibold text-foreground">{update.title}</CardTitle>
          <Badge variant={getStatusBadgeVariant(update.status)} className="flex-shrink-0 text-xs">
            {getStatusIcon(update.status)}
            {update.status}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
            {update.version && (
                <span className="font-mono">Version: {update.version}</span>
            )}
            {update.estimatedDate && (
            <span className="flex items-center">
                <CalendarClock className="w-3 h-3 mr-1" />
                {update.estimatedDate}
            </span>
            )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground/80 mb-4 leading-relaxed">{update.description}</p>
        {update.tags && update.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {update.tags.map(tag => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export const UpdateItem = memo(UpdateItemComponent);
