import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { validateCreateUser, validateUpdatePreferences } from '../validators/user.validator';
import { AppError } from '../middleware/error.middleware';

export class UserController {
  constructor(private userService: UserService) {}

  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = validateCreateUser(req.body);
      if (!validation.valid) {
        throw new AppError(400, validation.errors.join('; '));
      }
      const user = await this.userService.createUser(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  };

  getUser = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.getUserById(req.params.id);
      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  };

  getAllUsers = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await this.userService.getAllUsers();
      res.json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  };

  updatePreferences = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
      const validation = validateUpdatePreferences(req.body);
      if (!validation.valid) {
        throw new AppError(400, validation.errors.join('; '));
      }
      const preferences = await this.userService.updatePreferences(req.params.id, req.body);
      res.json({ success: true, data: preferences });
    } catch (err) {
      next(err);
    }
  };

  getPreferences = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
      const preferences = await this.userService.getPreferences(req.params.id);
      res.json({ success: true, data: preferences });
    } catch (err) {
      next(err);
    }
  };
}
