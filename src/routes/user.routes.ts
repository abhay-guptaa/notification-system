import { Router } from 'express';
import { UserController } from '../controllers/user.controller';

export function createUserRouter(controller: UserController): Router {
  const router = Router();

  router.post('/', controller.createUser);
  router.get('/', controller.getAllUsers);
  router.get('/:id', controller.getUser);
  router.put('/:id/preferences', controller.updatePreferences);
  router.get('/:id/preferences', controller.getPreferences);

  return router;
}
