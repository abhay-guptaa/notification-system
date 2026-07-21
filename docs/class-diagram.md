# Class Diagram

```mermaid
classDiagram
    class NotificationProvider {
        <<interface>>
        +channel: Channel
        +send(recipient, title, body) Promise~boolean~
    }

    class EmailProvider {
        +channel: Channel
        +send(recipient, title, body) Promise~boolean~
    }

    class SmsProvider {
        +channel: Channel
        +send(recipient, title, body) Promise~boolean~
    }

    class PushProvider {
        +channel: Channel
        +send(recipient, title, body) Promise~boolean~
    }

    class InAppProvider {
        +channel: Channel
        +send(recipient, title, body) Promise~boolean~
    }

    class NotificationService {
        -providers: Map~Channel, NotificationProvider~
        -prisma: PrismaClient
        +send(request: SendNotificationRequest) Promise~NotificationResult[]~
        +getHistory(userId?: string) Promise~NotificationLog[]~
        -isChannelOptedIn(preferences, channel) boolean
        -log(userId, channel, title, body, status, error?) void
    }

    class UserService {
        -prisma: PrismaClient
        +createUser(data: CreateUserRequest) Promise~User~
        +getUserById(id: string) Promise~User~
        +getAllUsers() Promise~User[]~
        +updatePreferences(userId, data) Promise~UserPreference~
        +getPreferences(userId) Promise~UserPreference~
    }

    class NotificationController {
        -notificationService: NotificationService
        +sendNotification(req, res, next) void
        +getHistory(req, res, next) void
    }

    class UserController {
        -userService: UserService
        +createUser(req, res, next) void
        +getUser(req, res, next) void
        +getAllUsers(req, res, next) void
        +updatePreferences(req, res, next) void
        +getPreferences(req, res, next) void
    }

    NotificationProvider <|.. EmailProvider
    NotificationProvider <|.. SmsProvider
    NotificationProvider <|.. PushProvider
    NotificationProvider <|.. InAppProvider
    NotificationService --> NotificationProvider : uses
    NotificationController --> NotificationService : depends on
    UserController --> UserService : depends on
```
