const { Router } = require('express');

function createNotificationRouter(controller) {
  const router = Router();

  router.post('/send', controller.sendNotification);
  router.get('/history', controller.getHistory);

  return router;
}

module.exports = { createNotificationRouter };
