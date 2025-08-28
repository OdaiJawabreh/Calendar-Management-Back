# Calendar Management Backend

A robust NestJS-based backend service for calendar management with Firebase authentication and Google Calendar integration.

## Features

- **Event Management**: Create, read, update, and delete calendar events
- **Firebase Integration**: Store events and user data in Firestore
- **Google Calendar Sync**: Bidirectional synchronization with Google Calendar
- **RESTful API**: Well-documented API endpoints with Swagger
- **TypeScript**: Full TypeScript support with type safety
- **Docker Support**: Containerized deployment with Docker and Docker Compose

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Docker and Docker Compose (for containerized deployment)
- Firebase project with Firestore enabled
- Google Cloud project with Calendar API enabled

## Quick Start with Docker

### 1. Setup Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual credentials
# Add your Firebase and Google Calendar API credentials
```

### 2. Run with Docker Compose

```bash
# Build and start the backend service
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The backend will be available at:
- **Backend API**: http://localhost:4000
- **API Documentation**: http://localhost:4000/api

### 3. Stop the Application

```bash
docker-compose down
```

### 4. Alternative: Run with Docker only

```bash
# Build the image
docker build -t calendar-backend .

# Run the container
docker run -p 4000:4000 --env-file .env calendar-backend
```

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Fill in your environment variables in `.env`:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com

# Google Calendar API
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:4000/auth/google/callback

# Application Configuration
PORT=4000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable Firestore Database
4. Go to Project Settings > Service Accounts
5. Generate a new private key and download the JSON file
6. Extract the required values for your `.env` file

### 4. Google Calendar API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Calendar API
4. Go to Credentials and create OAuth 2.0 Client IDs
5. Add authorized redirect URIs: `http://localhost:4000/auth/google/callback`
6. Copy the Client ID and Client Secret to your `.env` file

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

The application will start on `http://localhost:4000`

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and run the backend service
docker-compose up --build

# Run in detached mode
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

### Using Docker Directly

```bash
# Build the backend image
docker build -t calendar-backend .

# Run the container
docker run -p 4000:4000 --env-file .env calendar-backend

# Run in detached mode
docker run -d -p 4000:4000 --env-file .env --name calendar-backend calendar-backend
```

## API Documentation

Once the application is running, you can access the Swagger documentation at:
`http://localhost:4000/api`

## API Endpoints

### Events
- `GET /events` - Get all events (with optional filters)
- `POST /events` - Create a new event
- `GET /events/:id` - Get event by ID
- `PATCH /events/:id` - Update an event
- `DELETE /events/:id` - Delete an event

### Google Calendar Integration
- `GET /google-calendar/auth-url` - Get Google OAuth authorization URL
- `POST /google-calendar/auth/callback` - Handle OAuth callback
- `POST /google-calendar/sync-to-google/:eventId` - Sync local event to Google Calendar
- `POST /google-calendar/sync-from-google` - Sync events from Google Calendar

### Authentication
- `POST /auth/users` - Create a new user
- `GET /auth/users/:uid` - Get user by UID
- `PATCH /auth/users/:uid` - Update user

## Project Structure

```
src/
├── auth/                 # Authentication module
├── events/              # Events management module
├── firebase/            # Firebase service and configuration
├── google-calendar/     # Google Calendar integration
├── app.module.ts        # Main application module
└── main.ts             # Application entry point
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key | Yes |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes |
| `GOOGLE_REDIRECT_URI` | Google OAuth redirect URI | Yes |
| `PORT` | Application port | No (default: 4000) |
| `NODE_ENV` | Environment mode | No (default: development) |
| `FRONTEND_URL` | Frontend application URL for CORS | No (default: http://localhost:3000) |

## Development

### Building the Project
```bash
npm run build
```

### Running Tests
```bash
npm run test
```

### Linting
```bash
npm run lint
```

## Troubleshooting

### Common Issues

1. **Firebase Authentication Error**: Ensure your service account key is properly formatted in the `.env` file
2. **Google Calendar API Error**: Verify that the Calendar API is enabled and OAuth credentials are correct
3. **CORS Issues**: Make sure `FRONTEND_URL` matches your frontend application URL

### Logs

The application logs important information to the console. Check the logs for detailed error messages.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
