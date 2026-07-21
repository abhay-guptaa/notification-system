import { PrismaClient } from '@prisma/client';
import { UserService } from '../src/services/user.service';

const prisma = new PrismaClient();
const userService = new UserService(prisma);

const createdUserIds: string[] = [];

afterAll(async () => {
  for (const id of createdUserIds) {
    await prisma.userPreference.deleteMany({ where: { userId: id } });
    await prisma.user.deleteMany({ where: { id } });
  }
  await prisma.$disconnect();
});

describe('UserService', () => {
  test('should create a user with default preferences', async () => {
    const user = await userService.createUser({
      name: 'New User',
      email: `new-${Date.now()}@example.com`,
    });
    createdUserIds.push(user.id);

    expect(user).toHaveProperty('id');
    expect(user.name).toBe('New User');
    expect(user.preferences).toBeDefined();
    expect(user.preferences?.email).toBe(true);
    expect(user.preferences?.sms).toBe(false);
    expect(user.preferences?.push).toBe(false);
    expect(user.preferences?.inApp).toBe(true);
  });

  test('should reject duplicate email', async () => {
    const email = `dup-${Date.now()}@example.com`;

    const user = await userService.createUser({ name: 'First', email });
    createdUserIds.push(user.id);

    await expect(userService.createUser({ name: 'Second', email })).rejects.toThrow(
      'User with this email already exists',
    );
  });

  test('should get user by id', async () => {
    const created = await userService.createUser({
      name: 'Get User',
      email: `get-${Date.now()}@example.com`,
    });
    createdUserIds.push(created.id);

    const user = await userService.getUserById(created.id);
    expect(user.id).toBe(created.id);
    expect(user.name).toBe('Get User');
  });

  test('should throw for non-existent user', async () => {
    await expect(userService.getUserById('non-existent')).rejects.toThrow('User not found');
  });

  test('should update user preferences', async () => {
    const user = await userService.createUser({
      name: 'Prefs User',
      email: `prefs-${Date.now()}@example.com`,
    });
    createdUserIds.push(user.id);

    const updated = await userService.updatePreferences(user.id, {
      sms: true,
      push: true,
    });

    expect(updated.sms).toBe(true);
    expect(updated.push).toBe(true);
    expect(updated.email).toBe(true);
    expect(updated.inApp).toBe(true);
  });

  test('should get user preferences', async () => {
    const user = await userService.createUser({
      name: 'Get Prefs',
      email: `getprefs-${Date.now()}@example.com`,
    });
    createdUserIds.push(user.id);

    const prefs = await userService.getPreferences(user.id);
    expect(prefs.userId).toBe(user.id);
    expect(prefs).toHaveProperty('email');
    expect(prefs).toHaveProperty('sms');
    expect(prefs).toHaveProperty('push');
    expect(prefs).toHaveProperty('inApp');
  });
});
