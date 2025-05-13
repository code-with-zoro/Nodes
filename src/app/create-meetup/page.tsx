
import { CalendarPlus } from 'lucide-react';

export default function CreateMeetupPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <CalendarPlus className="w-8 h-8 mr-2 text-primary" />
        Create Meetup
      </h1>
      <p className="text-muted-foreground">
        Meetup creation form will be implemented here. Users will be able to set meetup name, description, date, time, location (online/offline), tags, and an optional banner image.
      </p>
       {/* Placeholder for form */}
      <div className="mt-6 p-6 border rounded-lg bg-card shadow-sm">
        <p className="text-center text-muted-foreground">Meetup Form UI (Coming Soon)</p>
      </div>
    </div>
  );
}
