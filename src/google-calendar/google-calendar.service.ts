import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { Event } from '../events/entities/event.entity';

@Injectable()
export class GoogleCalendarService {
  private oauth2Client;

  constructor(private configService: ConfigService) {
    this.oauth2Client = new google.auth.OAuth2(
      this.configService.get<string>('GOOGLE_CLIENT_ID'),
      this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
      this.configService.get<string>('GOOGLE_REDIRECT_URI'),
    );
  }

  getAuthUrl(): string {
    const scopes = ['https://www.googleapis.com/auth/calendar'];
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });
  }

  async setCredentials(code: string): Promise<any> {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    return tokens;
  }

  async createEvent(event: Event, accessToken: string): Promise<string> {
    try {
      this.oauth2Client.setCredentials({ access_token: accessToken });
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

      const googleEvent: any = {
        summary: event.title || 'Untitled Event',
        description: event.description || '',
        location: event.location || '',
      };

      // Handle date/time formatting properly
      if (event.allDay) {
        googleEvent.start = {
          date: event.start.split('T')[0],
          timeZone: 'UTC',
        };
        googleEvent.end = {
          date: event.end.split('T')[0],
          timeZone: 'UTC',
        };
      } else {
        googleEvent.start = {
          dateTime: event.start,
          timeZone: 'UTC',
        };
        googleEvent.end = {
          dateTime: event.end,
          timeZone: 'UTC',
        };
      }

      // Add attendees if present
      if (event.attendees && event.attendees.length > 0) {
        googleEvent.attendees = event.attendees.map(email => ({ email }));
      }

      // Add reminders if present
      if (event.reminders && event.reminders.length > 0) {
        googleEvent.reminders = {
          useDefault: false,
          overrides: event.reminders.map(reminder => ({
            method: reminder.method,
            minutes: reminder.minutes,
          })),
        };
      }

      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: googleEvent,
      });

      return response.data.id;
    } catch (error) {
      console.error('Error creating Google Calendar event:', error);
      throw new Error(`Failed to create Google Calendar event: ${error.message}`);
    }
  }

  async updateEvent(googleEventId: string, event: Event, accessToken: string): Promise<void> {
    try {
      this.oauth2Client.setCredentials({ access_token: accessToken });
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

      const googleEvent: any = {
        summary: event.title || 'Untitled Event',
        description: event.description || '',
        location: event.location || '',
      };

      // Handle date/time formatting properly
      if (event.allDay) {
        googleEvent.start = {
          date: event.start.split('T')[0],
          timeZone: 'UTC',
        };
        googleEvent.end = {
          date: event.end.split('T')[0],
          timeZone: 'UTC',
        };
      } else {
        googleEvent.start = {
          dateTime: event.start,
          timeZone: 'UTC',
        };
        googleEvent.end = {
          dateTime: event.end,
          timeZone: 'UTC',
        };
      }

      // Add attendees if present
      if (event.attendees && event.attendees.length > 0) {
        googleEvent.attendees = event.attendees.map(email => ({ email }));
      }

      // Add reminders if present
      if (event.reminders && event.reminders.length > 0) {
        googleEvent.reminders = {
          useDefault: false,
          overrides: event.reminders.map(reminder => ({
            method: reminder.method,
            minutes: reminder.minutes,
          })),
        };
      }

      await calendar.events.update({
        calendarId: 'primary',
        eventId: googleEventId,
        requestBody: googleEvent,
      });
    } catch (error) {
      console.error('Error updating Google Calendar event:', error);
      throw new Error(`Failed to update Google Calendar event: ${error.message}`);
    }
  }

  async deleteEvent(googleEventId: string, accessToken: string): Promise<void> {
    try {
      this.oauth2Client.setCredentials({ access_token: accessToken });
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

      await calendar.events.delete({
        calendarId: 'primary',
        eventId: googleEventId,
      });
    } catch (error) {
      console.error('Error deleting Google Calendar event:', error);
      throw new Error(`Failed to delete Google Calendar event: ${error.message}`);
    }
  }

  async syncFromGoogleCalendar(accessToken: string, timeMin?: string, timeMax?: string): Promise<any[]> {
    try {
      this.oauth2Client.setCredentials({ access_token: accessToken });
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

      // Default to sync entire current year if no timeMin/timeMax provided
      const currentYear = new Date().getFullYear();
      const defaultTimeMin = `${currentYear}-01-01T00:00:00.000Z`;
      const defaultTimeMax = `${currentYear}-12-31T23:59:59.999Z`;

      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: timeMin || defaultTimeMin,
        timeMax: timeMax || defaultTimeMax,
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: 2500, // Increased limit for full year sync
      });

      if (!response.data.items) {
        return [];
      }

      return response.data.items
        .filter(item => item.summary) // Filter out events without titles
        .map(item => ({
          googleEventId: item.id,
          title: item.summary || 'Untitled Event',
          description: item.description || '',
          start: item.start?.dateTime || item.start?.date,
          end: item.end?.dateTime || item.end?.date,
          location: item.location || '',
          allDay: !item.start?.dateTime,
          source: 'google' as const,
        }));
    } catch (error) {
      console.error('Error syncing from Google Calendar:', error);
      throw new Error(`Failed to sync from Google Calendar: ${error.message}`);
    }
  }
}
