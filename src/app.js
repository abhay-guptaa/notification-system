const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { createUserRouter } = require('./routes/user.routes');
const { createNotificationRouter } = require('./routes/notification.routes');
const { UserController } = require('./controllers/user.controller');
const { NotificationController } = require('./controllers/notification.controller');
const { UserService } = require('./services/user.service');
const { NotificationService } = require('./services/notification.service');
const { EmailProvider } = require('./providers/email.provider');
const { SmsProvider } = require('./providers/sms.provider');
const { PushProvider } = require('./providers/push.provider');
const { InAppProvider } = require('./providers/inapp.provider');
const { errorHandler } = require('./middleware/error.middleware');

function createApp(prisma) {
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

module.exports = { createApp };
