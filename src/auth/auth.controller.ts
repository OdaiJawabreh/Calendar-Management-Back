import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('users')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  createUser(@Body() userData: any) {
    return this.authService.createUser(userData);
  }

  @Get('users/:uid')
  @ApiOperation({ summary: 'Get user by UID' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  getUser(@Param('uid') uid: string) {
    return this.authService.getUser(uid);
  }

  @Patch('users/:uid')
  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  updateUser(@Param('uid') uid: string, @Body() userData: any) {
    return this.authService.updateUser(uid, userData);
  }
}
