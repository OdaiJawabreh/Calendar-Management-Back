import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event } from './entities/event.entity';

@Injectable()
export class EventsService {
  private readonly collection = 'events';

  constructor(private readonly firebaseService: FirebaseService) {}

  async create(createEventDto: CreateEventDto): Promise<Event> {
    const now = new Date().toISOString();
    
    // Convert to plain object to avoid Firestore serialization issues
    const eventData: any = {
      title: createEventDto.title,
      description: createEventDto.description || '',
      start: createEventDto.start,
      end: createEventDto.end,
      location: createEventDto.location || '',
      allDay: createEventDto.allDay || false,
      source: createEventDto.source || 'local',
      userId: createEventDto.userId || 'default-user',
      attendees: createEventDto.attendees || [],
      reminders: createEventDto.reminders ? createEventDto.reminders.map(reminder => ({
        minutes: reminder.minutes,
        method: reminder.method
      })) : [],
      createdAt: now,
      updatedAt: now,
    };

    // Only add googleEventId if it's defined
    if (createEventDto.googleEventId) {
      eventData.googleEventId = createEventDto.googleEventId;
    }

    const id = await this.firebaseService.createDocument(this.collection, eventData);
    return { id, ...eventData };
  }

  async findAll(userId?: string): Promise<Event[]> {
    console.log('Hello Im here ODAI');
    
    const filters = userId ? [{ field: 'userId', operator: '==', value: userId }] : [];
    console.log(filters);
    
    return this.firebaseService.getCollection(this.collection, filters);
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.firebaseService.getDocument(this.collection, id);
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto): Promise<Event> {
    const existingEvent = await this.findOne(id);
    
    // Convert to plain object to avoid Firestore serialization issues
    const updatedData: any = {
      updatedAt: new Date().toISOString(),
    };

    // Only add fields that are defined to avoid undefined values in Firestore
    if (updateEventDto.title !== undefined) updatedData.title = updateEventDto.title;
    if (updateEventDto.description !== undefined) updatedData.description = updateEventDto.description;
    if (updateEventDto.start !== undefined) updatedData.start = updateEventDto.start;
    if (updateEventDto.end !== undefined) updatedData.end = updateEventDto.end;
    if (updateEventDto.location !== undefined) updatedData.location = updateEventDto.location;
    if (updateEventDto.allDay !== undefined) updatedData.allDay = updateEventDto.allDay;
    if (updateEventDto.source !== undefined) updatedData.source = updateEventDto.source;
    if (updateEventDto.userId !== undefined) updatedData.userId = updateEventDto.userId;
    if (updateEventDto.attendees !== undefined) updatedData.attendees = updateEventDto.attendees;
    if (updateEventDto.googleEventId !== undefined) updatedData.googleEventId = updateEventDto.googleEventId;
    
    // Handle reminders with proper serialization
    if (updateEventDto.reminders !== undefined) {
      updatedData.reminders = updateEventDto.reminders.map(reminder => ({
        minutes: reminder.minutes,
        method: reminder.method
      }));
    }

    await this.firebaseService.updateDocument(this.collection, id, updatedData);
    return { ...existingEvent, ...updatedData };
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Check if event exists
    await this.firebaseService.deleteDocument(this.collection, id);
  }

  async findByDateRange(userId: string, startDate: string, endDate: string): Promise<Event[]> {
    // Get all events for the user and filter in memory for better compatibility
    // This ensures we catch events that overlap with the date range
    const allEvents = await this.findAll(userId);
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return allEvents.filter(event => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      // Event overlaps with query range if:
      // Event starts before query ends AND event ends after query starts
      return eventStart <= end && eventEnd >= start;
    });
  }

  async updateGoogleCalendarEventId(id: string, googleCalendarEventId: string): Promise<void> {
    await this.firebaseService.updateDocument(this.collection, id, {
      googleEventId: googleCalendarEventId,
      updatedAt: new Date().toISOString(),
    });
  }

  async findByGoogleEventId(googleEventId: string, userId?: string): Promise<Event | null> {
    const filters = [
      { field: 'googleEventId', operator: '==', value: googleEventId }
    ];
    
    if (userId) {
      filters.push({ field: 'userId', operator: '==', value: userId });
    }
    
    const events = await this.firebaseService.getCollection(this.collection, filters);
    return events.length > 0 ? events[0] : null;
  }
}
