
import { CreateMeetupForm } from '@/components/meetup/create-meetup-form';
import { CalendarPlus } from 'lucide-react';

export default function CreateMeetupPage() {
  return (
    <div className="max-w-2xl mx-auto">
       {/* Title is now part of the form component for better encapsulation
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <CalendarPlus className="w-8 h-8 mr-2 text-primary" />
        Create Meetup
      </h1>
      */}
      <CreateMeetupForm />
    </div>
  );
}
