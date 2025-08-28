import { IsString, IsDateString, IsOptional, IsBoolean, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ReminderDto {
  @ApiProperty({ description: 'Minutes before event to remind' })
  @IsNumber()
  minutes: number;

  @ApiProperty({ description: 'Reminder method', enum: ['popup', 'email'] })
  @IsString()
  method: 'popup' | 'email';
}

export class CreateEventDto {
  @ApiProperty({ description: 'Event title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Event description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Event start date and time' })
  @IsDateString()
  start: string;

  @ApiProperty({ description: 'Event end date and time' })
  @IsDateString()
  end: string;

  @ApiProperty({ description: 'Event location', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: 'Whether event is all day', required: false, default: false })
  @IsOptional()
  @IsBoolean()
  allDay?: boolean;

  @ApiProperty({ description: 'Event source', required: false, enum: ['local', 'google'], default: 'local' })
  @IsOptional()
  @IsString()
  source?: 'local' | 'google';

  @ApiProperty({ description: 'Google Event ID if synced from Google Calendar', required: false })
  @IsOptional()
  @IsString()
  googleEventId?: string;

  @ApiProperty({ description: 'User ID who owns the event', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'Event attendees', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attendees?: string[];

  @ApiProperty({ description: 'Event reminders', required: false, type: [ReminderDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReminderDto)
  reminders?: ReminderDto[];
}
