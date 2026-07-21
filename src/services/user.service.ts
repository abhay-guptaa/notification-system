import { PrismaClient } from '@prisma/client';
import { CreateUserRequest, UpdatePreferencesRequest } from '../types';
import { AppError } from '../middleware/error.middleware';

export class UserService {
  constructor(private prisma: PrismaClient) {}

  async createUser(data: CreateUserRequest) {
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(409, 'User with this email already exists');
    }

    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        preferences: {
          create: { email: true, sms: false, push: false, inApp: true },
        },
      },
      include: { preferences: true },
    });
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { preferences: true },
    });
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    return user;
  }

  async getAllUsers() {
    return this.prisma.user.findMany({ include: { preferences: true } });
  }

  async updatePreferences(userId: string, data: UpdatePreferencesRequest) {
    await this.getUserById(userId);

    return this.prisma.userPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  async getPreferences(userId: string) {
    await this.getUserById(userId);

    const prefs = await this.prisma.userPreference.findUnique({ where: { userId } });
    if (!prefs) {
      throw new AppError(404, 'Preferences not found for this user');
    }
    return prefs;
  }
}
