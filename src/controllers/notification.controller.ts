import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { validateNotificationRequest } from '../validators/notification.validator';
import { AppError } from '../middleware/error.middleware';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  sendNotification = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = validateNotificationRequest(req.body);
      if (!validation.valid) {
        throw new AppError(400, validation.errors.join('; '));
      }
      const results = await this.notificationService.send(req.body);
      res.status(200).json({ success: true, data: results });
    } catch (err) {
      next(err);
    }
  };

  getHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.query.userId as string | undefined;
      const logs = await this.notificationService.getHistory(userId);
      res.json({ success: true, data: logs });
    } catch (err) {
      next(err);
    }
  };
}
