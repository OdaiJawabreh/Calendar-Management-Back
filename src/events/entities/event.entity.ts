export class Reminder {
  minutes: number;
  method: 'popup' | 'email';
}

export class Event {
  id: string;
  title: string;
  description?: string;
  start: string;
  end: string;
  location?: string;
  allDay?: boolean;
  source?: 'local' | 'google';
  googleEventId?: string;
  userId?: string;
  attendees?: string[];
  reminders?: Reminder[];
  createdAt: string;
  updatedAt: string;
}
