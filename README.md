# Notification System

A unified backend service for routing notifications across multiple channels (Email, SMS, Push, In-App) while respecting user opt-in preferences.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** SQLite via Prisma ORM
- **Testing:** Jest + ts-jest

## Project Structure

```
notification-system/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Seed data
│   └── migrations/            # Auto-generated migrations
├── src/
│   ├── controllers/           # Request handlers
│   │   ├── notification.controller.ts
│   │   └── user.controller.ts
│   ├── services/              # Business logic
│   │   ├── notification.service.ts
│   │   └── user.service.ts
│   ├── providers/             # Channel implementations
│   │   ├── notification.provider.ts   # Interface
│   │   ├── email.provider.ts
│   │   ├── sms.provider.ts
│   │   ├── push.provider.ts
│   │   └── inapp.provider.ts
│   ├── routes/                # Route definitions
│   │   ├── notification.routes.ts
│   │   └── user.routes.ts
│   ├── middleware/            # Error handling
│   │   └── error.middleware.ts
│   ├── validators/            # Request validation
│   │   ├── notification.validator.ts
│   │   └── user.validator.ts
│   ├── types/                 # TypeScript types & enums
│   │   └── index.ts
│   ├── app.ts                 # Express app factory
│   └── server.ts              # Entry point
├── tests/                     # Unit tests
│   ├── notification.test.ts
│   ├── user.test.ts
│   └── validation.test.ts
├── docs/                      # Diagrams
│   ├── class-diagram.md
│   └── er-diagram.md
└── package.json
```

## Architecture & Approach

The project follows a layered architecture:

1. **Routes** → define HTTP endpoints
2. **Controllers** → handle request/response, validation
3. **Services** → contain business logic (preference checking, dispatching)
4. **Providers** → implement the `NotificationProvider` interface per channel

The Strategy Pattern is used for notification providers — each channel implements the same interface, making it trivial to add new channels. The service layer maps requested channels to providers, checks user preferences, and logs every dispatch.

## Setup & Run

### Prerequisites

- Node.js 18+
- npm

### Quick Setup

```bash
npm run setup
```

This installs dependencies, generates the Prisma client, runs migrations, and seeds the database.

### Manual Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migration
npx prisma migrate dev --name init

# Seed sample data
npx ts-node prisma/seed.ts
```

### Start the Server

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

Server runs on `http://localhost:3000` by default.

### Run Tests

```bash
npm test

# With coverage
npm run test:coverage
```

## API Endpoints

### Health Check

```
GET /health
```

### Users

```
POST   /api/users                  # Create user
GET    /api/users                  # List all users
GET    /api/users/:id              # Get user by ID
GET    /api/users/:id/preferences  # Get user preferences
PUT    /api/users/:id/preferences  # Update user preferences
```

### Notifications

```
POST   /api/notifications/send     # Send notification
GET    /api/notifications/history   # Get notification logs (?userId=xxx)
```

## Testing with cURL

### 1. Create a User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Abhay", "email": "abhay@test.com", "phone": "+919999999999"}'
```

### 2. Check User Preferences

```bash
curl http://localhost:3000/api/users/<USER_ID>/preferences
```

### 3. Update Preferences

```bash
curl -X PUT http://localhost:3000/api/users/<USER_ID>/preferences \
  -H "Content-Type: application/json" \
  -d '{"sms": true, "push": true}'
```

### 4. Send a Notification

```bash
curl -X POST http://localhost:3000/api/notifications/send \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "<USER_ID>",
    "title": "Welcome!",
    "body": "Thanks for signing up.",
    "channels": ["email", "sms", "push", "in_app"]
  }'
```

### 5. View Notification History

```bash
curl http://localhost:3000/api/notifications/history
curl "http://localhost:3000/api/notifications/history?userId=<USER_ID>"
```

## Valid Channel Values

| Channel | Value    |
|---------|----------|
| Email   | `email`  |
| SMS     | `sms`    |
| Push    | `push`   |
| In-App  | `in_app` |

## Class Diagram

```
┌──────────────────────────┐
│  «interface»             │
│  NotificationProvider    │
├──────────────────────────┤
│ + channel: Channel       │
│ + send(recipient, title, │
│   body): Promise<bool>   │
└─────────┬────────────────┘
          │ implements
    ┌─────┼──────────┬──────────────┐
    │     │          │              │
┌───┴───┐ ┌──┴───┐ ┌──┴────┐ ┌─────┴──┐
│ Email │ │ SMS  │ │ Push  │ │ InApp  │
│Provider│ │Provider│ │Provider│ │Provider│
└───────┘ └──────┘ └───────┘ └────────┘

┌──────────────────────────┐     ┌────────────────────────┐
│ NotificationService      │────→│ NotificationProvider[] │
├──────────────────────────┤     └────────────────────────┘
│ - providers: Map         │
│ - prisma: PrismaClient   │
├──────────────────────────┤
│ + send(request)          │
│ + getHistory(userId?)    │
│ - isChannelOptedIn()     │
│ - log()                  │
└──────────────────────────┘

┌──────────────────────────┐
│ UserService              │
├──────────────────────────┤
│ - prisma: PrismaClient   │
├──────────────────────────┤
│ + createUser(data)       │
│ + getUserById(id)        │
│ + getAllUsers()           │
│ + updatePreferences()    │
│ + getPreferences()       │
└──────────────────────────┘

┌──────────────────────────┐     ┌────────────────────────┐
│ NotificationController   │────→│ NotificationService    │
├──────────────────────────┤     └────────────────────────┘
│ + sendNotification()     │
│ + getHistory()           │
└──────────────────────────┘

┌──────────────────────────┐     ┌────────────────────────┐
│ UserController           │────→│ UserService            │
├──────────────────────────┤     └────────────────────────┘
│ + createUser()           │
│ + getUser()              │
│ + getAllUsers()           │
│ + updatePreferences()    │
│ + getPreferences()       │
└──────────────────────────┘
```

## ER Diagram

```
┌───────────────────────┐       ┌─────────────────────────┐
│         User          │       │    UserPreference        │
├───────────────────────┤       ├─────────────────────────┤
│ id        : UUID (PK) │──1:1─→│ id     : UUID (PK)     │
│ name      : String    │       │ userId : UUID (FK, UQ)  │
│ email     : String(UQ)│       │ email  : Boolean        │
│ phone     : String?   │       │ sms    : Boolean        │
│ createdAt : DateTime  │       │ push   : Boolean        │
│ updatedAt : DateTime  │       │ inApp  : Boolean        │
└───────────┬───────────┘       └─────────────────────────┘
            │
            │ 1:N
            ▼
┌───────────────────────────┐
│     NotificationLog       │
├───────────────────────────┤
│ id        : UUID (PK)    │
│ userId    : UUID (FK)     │
│ channel   : String        │
│ title     : String        │
│ body      : String        │
│ status    : String        │
│ error     : String?       │
│ createdAt : DateTime      │
└───────────────────────────┘
```

### Relationships

- **User → UserPreference:** One-to-One (each user has one preference record)
- **User → NotificationLog:** One-to-Many (each user can have many notification logs)

## Environment Variables

| Variable     | Description          | Default           |
|-------------|----------------------|-------------------|
| DATABASE_URL | SQLite database path | `file:./dev.db`   |
| PORT         | Server port          | `3000`            |
| NODE_ENV     | Environment          | `development`     |

## Design Decisions

- **SQLite** — zero-config database, perfect for local development and assessment demos
- **Strategy Pattern** — providers implement a shared interface; adding a new channel means adding one file
- **Mock Providers** — log to console simulating real delivery; swap with real SDKs in production
- **Default Preferences** — new users opt into Email and In-App by default, matching common real-world defaults
