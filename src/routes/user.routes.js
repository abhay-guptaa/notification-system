const { Router } = require('express');

function createUserRouter(controller) {
  const router = Router();

  router.post('/', controller.createUser);
  router.get('/', controller.getAllUsers);
  router.get('/:id', controller.getUser);
  router.put('/:id/preferences', controller.updatePreferences);
  router.get('/:id/preferences', controller.getPreferences);

  return router;
}

module.exports = { createUserRouter };
