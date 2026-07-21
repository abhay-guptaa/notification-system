import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';

export function createNotificationRouter(controller: NotificationController): Router {
  const router = Router();

  router.post('/send', controller.sendNotification);
  router.get('/history', controller.getHistory);

  return router;
}
