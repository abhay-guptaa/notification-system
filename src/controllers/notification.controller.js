const { AppError } = require('../middleware/error.middleware');
const { validateNotificationRequest } = require('../validators/notification.validator');

class NotificationController {
  constructor(notificationService) {
    this.notificationService = notificationService;
  }

  sendNotification = async (req, res, next) => {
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

  getHistory = async (req, res, next) => {
    try {
      const userId = req.query.userId;
      const logs = await this.notificationService.getHistory(userId);
      res.json({ success: true, data: logs });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { NotificationController };
