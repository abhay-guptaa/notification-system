const { AppError } = require('../middleware/error.middleware');
const { validateCreateUser, validateUpdatePreferences } = require('../validators/user.validator');

class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  createUser = async (req, res, next) => {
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

  getUser = async (req, res, next) => {
    try {
      const user = await this.userService.getUserById(req.params.id);
      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  };

  getAllUsers = async (_req, res, next) => {
    try {
      const users = await this.userService.getAllUsers();
      res.json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  };

  updatePreferences = async (req, res, next) => {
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

  getPreferences = async (req, res, next) => {
    try {
      const preferences = await this.userService.getPreferences(req.params.id);
      res.json({ success: true, data: preferences });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { UserController };
