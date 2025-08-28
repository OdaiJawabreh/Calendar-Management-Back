import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { GoogleCalendarService } from './google-calendar.service';
import { EventsService } from '../events/events.service';

@ApiTags('google-calendar')
@Controller('google-calendar')
export class GoogleCalendarController {
  constructor(
    private readonly googleCalendarService: GoogleCalendarService,
    private readonly eventsService: EventsService,
  ) {}

  @Get('status')
  @ApiOperation({ summary: 'Get Google Calendar integration status' })
  @ApiResponse({ status: 200, description: 'Integration status retrieved' })
  getStatus(@Query('userId') userId?: string) {
    // For now, return default status - can be enhanced to check stored tokens
    return {
      connected: false,
      email: null,
      lastSync: null,
    };
  }

  @Get('auth-url')
  @ApiOperation({ summary: 'Get Google Calendar authorization URL' })
  @ApiResponse({ status: 200, description: 'Authorization URL generated' })
  getAuthUrl() {
    return {
      url: this.googleCalendarService.getAuthUrl(),
    };
  }

  @Get('auth/callback')
  @ApiOperation({ summary: 'Handle Google Calendar OAuth callback' })
  @ApiResponse({ status: 200, description: 'Authorization successful' })
  async handleCallback(@Query('code') code: string, @Res() res: Response) {
    try {
      if (!code) {
        return res.redirect(`${process.env.FRONTEND_URL}?error=no_code`);
      }
      
      const tokens = await this.googleCalendarService.setCredentials(code);
      
      // Store tokens in session or database here
      // For now, redirect back to frontend with success
      return res.redirect(`${process.env.FRONTEND_URL}?google_auth=success&access_token=${tokens.access_token}`);
    } catch (error) {
      console.error('OAuth callback error:', error);
      return res.redirect(`${process.env.FRONTEND_URL}?error=auth_failed`);
    }
  }

  @Post('auth/callback')
  @ApiOperation({ summary: 'Handle Google Calendar OAuth callback (POST)' })
  @ApiResponse({ status: 200, description: 'Authorization successful' })
  async handleCallbackPost(@Body() body: { code: string }) {
    const tokens = await this.googleCalendarService.setCredentials(body.code);
    return { tokens };
  }

  @Post('sync-to-google/:eventId')
  @ApiOperation({ summary: 'Sync local event to Google Calendar' })
  @ApiResponse({ status: 200, description: 'Event synced to Google Calendar' })
  async syncToGoogle(
    @Param('eventId') eventId: string,
    @Body() body: { accessToken: string },
  ) {
    try {
      const event = await this.eventsService.findOne(eventId);
      
      // Check if event is already synced to Google Calendar
      if (event.googleEventId) {
        // Update existing Google Calendar event
        await this.googleCalendarService.updateEvent(
          event.googleEventId,
          event,
          body.accessToken,
        );
        
        return {
          message: 'Event updated in Google Calendar',
          googleEventId: event.googleEventId,
          action: 'updated',
        };
      } else {
        // Create new Google Calendar event
        const googleEventId = await this.googleCalendarService.createEvent(
          event,
          body.accessToken,
        );
        
        await this.eventsService.updateGoogleCalendarEventId(eventId, googleEventId);
        
        return {
          message: 'Event synced to Google Calendar',
          googleEventId,
          action: 'created',
        };
      }
    } catch (error) {
      console.error('Error syncing to Google Calendar:', error);
      throw new Error(`Failed to sync event to Google Calendar: ${error.message}`);
    }
  }

  @Post('sync-from-google')
  @ApiOperation({ summary: 'Sync events from Google Calendar to local' })
  @ApiResponse({ status: 200, description: 'Events synced from Google Calendar' })
  async syncFromGoogle(
    @Body() body: { accessToken: string; userId: string; timeMin?: string; timeMax?: string },
  ) {
    const googleEvents = await this.googleCalendarService.syncFromGoogleCalendar(
      body.accessToken,
      body.timeMin,
      body.timeMax,
    );

    const syncedEvents = [];
    let newEventsCount = 0;
    let skippedEventsCount = 0;

    for (const googleEvent of googleEvents) {
      // Check if event already exists locally
      const existingEvent = await this.eventsService.findByGoogleEventId(
        googleEvent.googleEventId,
        body.userId
      );

      if (existingEvent) {
        // Event already exists, skip it
        skippedEventsCount++;
        continue;
      }

      // Create new event
      const eventData = {
        ...googleEvent,
        userId: body.userId,
      };
      const localEvent = await this.eventsService.create(eventData);
      syncedEvents.push(localEvent);
      newEventsCount++;
    }

    return {
      message: `${newEventsCount} new events synced from Google Calendar (${skippedEventsCount} duplicates skipped)`,
      newEvents: newEventsCount,
      skippedDuplicates: skippedEventsCount,
      totalProcessed: googleEvents.length,
      events: syncedEvents,
    };
  }

  @Post('sync-all-to-google')
  @ApiOperation({ summary: 'Sync all local events to Google Calendar' })
  @ApiResponse({ status: 200, description: 'All events synced to Google Calendar' })
  async syncAllToGoogle(
    @Body() body: { accessToken: string; userId: string },
  ) {
    try {
      // Get all local events for the user
      const localEvents = await this.eventsService.findAll(body.userId);
      
      let createdCount = 0;
      let updatedCount = 0;
      let errorCount = 0;
      const results = [];

      for (const event of localEvents) {
        try {
          if (event.googleEventId) {
            // Update existing Google Calendar event
            await this.googleCalendarService.updateEvent(
              event.googleEventId,
              event,
              body.accessToken,
            );
            updatedCount++;
            results.push({ eventId: event.id, action: 'updated', status: 'success' });
          } else {
            // Create new Google Calendar event
            const googleEventId = await this.googleCalendarService.createEvent(
              event,
              body.accessToken,
            );
            
            await this.eventsService.updateGoogleCalendarEventId(event.id, googleEventId);
            createdCount++;
            results.push({ eventId: event.id, action: 'created', status: 'success', googleEventId });
          }
        } catch (error) {
          errorCount++;
          results.push({ eventId: event.id, action: 'failed', status: 'error', error: error.message });
        }
      }

      return {
        message: `Bulk sync completed: ${createdCount} created, ${updatedCount} updated, ${errorCount} errors`,
        summary: {
          total: localEvents.length,
          created: createdCount,
          updated: updatedCount,
          errors: errorCount,
        },
        results,
      };
    } catch (error) {
      console.error('Error in bulk sync to Google Calendar:', error);
      throw new Error(`Failed to bulk sync to Google Calendar: ${error.message}`);
    }
  }
}
