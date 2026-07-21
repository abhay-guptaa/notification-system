# Entity-Relationship Diagram

```mermaid
erDiagram
    User {
        string id PK "UUID"
        string name
        string email UK
        string phone "nullable"
        datetime createdAt
        datetime updatedAt
    }

    UserPreference {
        string id PK "UUID"
        string userId FK,UK "references User.id"
        boolean email "default: true"
        boolean sms "default: false"
        boolean push "default: false"
        boolean inApp "default: true"
    }

    NotificationLog {
        string id PK "UUID"
        string userId FK "references User.id"
        string channel "EMAIL | SMS | PUSH | IN_APP"
        string title
        string body
        string status "SENT | FAILED | SKIPPED"
        string error "nullable"
        datetime createdAt
    }

    User ||--o| UserPreference : "has one"
    User ||--o{ NotificationLog : "has many"
```
