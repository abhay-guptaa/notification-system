# Notification System

A unified backend service for routing notifications across multiple channels (Email, SMS, Push, In-App) while respecting user opt-in preferences.

## Tech Stack

* **Runtime:** Node.js (JavaScript)
* **Framework:** Express.js
* **Database:** SQLite
* **ORM:** Prisma
* **Testing:** Jest

---

## Project Structure

```
notification-system/
├── prisma/
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
├── src/
│   ├── controllers/
│   ├── services/
│   ├── providers/
│   ├── routes/
│   ├── middleware/
│   ├── validators/
│   ├── types/
│   ├── app.js
│   └── server.js
├── tests/
└── package.json
```

---

## Setup & Run

### Install Dependencies

```bash
npm install
```

### Setup Database

```bash
npm run setup
```

This command will:

* Generate Prisma client
* Run database migrations
* Seed initial data

### Start Server

```bash
npm start
```

Server runs at:

```
http://localhost:3000
```

### Run Tests

```bash
npm test
```

---

## API Endpoints

### Health Check

```
GET /health
```

---

## Users

| Method | Endpoint                     | Description                     |
| ------ | ---------------------------- | ------------------------------- |
| POST   | `/api/users`                 | Create a new user               |
| GET    | `/api/users`                 | Get all users                   |
| GET    | `/api/users/:id`             | Get user by ID                  |
| GET    | `/api/users/:id/preferences` | Get notification preferences    |
| PUT    | `/api/users/:id/preferences` | Update notification preferences |

---

## Notifications

| Method | Endpoint                                       | Description              |
| ------ | ---------------------------------------------- | ------------------------ |
| POST   | `/api/notifications/send`                      | Send notification        |
| GET    | `/api/notifications/history?userId=<optional>` | Get notification history |

---

## Supported Notification Channels

| Channel | Value    |
| ------- | -------- |
| Email   | `email`  |
| SMS     | `sms`    |
| Push    | `push`   |
| In-App  | `in_app` |

---

## Testing with cURL

### Create a User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Abhay", "email": "abhay@test.com", "phone": "+919999999999"}'
```

---

### Send a Notification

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

---

## Environment Variables

Create a `.env` file in the root directory:

| Variable     | Description          | Default         |
| ------------ | -------------------- | --------------- |
| DATABASE_URL | SQLite database path | `file:./dev.db` |
| PORT         | Server port          | `3000`          |

Example:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
```

---

## Architecture

The application follows a layered architecture:

### 1. Routes / Controllers

Responsible for:

* Handling HTTP requests
* Request validation
* Sending HTTP responses

### 2. Services

Responsible for:

* Business logic
* Checking user notification preferences
* Processing notification requests
* Dispatching notifications

### 3. Providers

Uses the Strategy Pattern to handle different notification channels:

* Email Provider
* SMS Provider
* Push Provider
* In-App Provider

Each provider implements its own notification delivery logic.

---

## Notification Flow

```
Client Request
      |
      ↓
Routes
      |
      ↓
Controller
      |
      ↓
Notification Service
      |
      ↓
Check User Preferences
      |
      ↓
Notification Providers
      |
      ↓
Store Notification History
      |
      ↓
Response
```

---

## Features

* Multi-channel notification support
* User notification preferences
* Opt-in/Opt-out handling
* Notification history tracking
* Layered architecture
* Provider-based extensibility
* Prisma ORM integration
* Automated testing with Jest
