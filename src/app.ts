import express from 'express';
import { PrismaClient } from '@prisma/client';
import { createUserRouter } from './routes/user.routes';
import { createNotificationRouter } from './routes/notification.routes';
import { UserController } from './controllers/user.controller';
import { NotificationController } from './controllers/notification.controller';
import { UserService } from './services/user.service';
import { NotificationService } from './services/notification.service';
import { EmailProvider } from './providers/email.provider';
import { SmsProvider } from './providers/sms.provider';
import { PushProvider } from './providers/push.provider';
import { InAppProvider } from './providers/inapp.provider';
import { errorHandler } from './middleware/error.middleware';

export function createApp(prisma?: PrismaClient) {
  const app = express();
  const db = prisma || new PrismaClient();

  app.use(express.json());

  const providers = [
    new EmailProvider(),
    new SmsProvider(),
    new PushProvider(),
    new InAppProvider(),
  ];

  const userService = new UserService(db);
  const notificationService = new NotificationService(db, providers);

  const userController = new UserController(userService);
  const notificationController = new NotificationController(notificationService);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/users', createUserRouter(userController));
  app.use('/api/notifications', createNotificationRouter(notificationController));

  app.use(errorHandler);

  return { app, prisma: db };
}
