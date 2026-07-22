const { PrismaClient } = require('@prisma/client');
const { NotificationService } = require('../src/services/notification.service');
const { EmailProvider } = require('../src/providers/email.provider');
const { SmsProvider } = require('../src/providers/sms.provider');
const { PushProvider } = require('../src/providers/push.provider');
const { InAppProvider } = require('../src/providers/inapp.provider');
const { Channel, DeliveryStatus } = require('../src/types');

const prisma = new PrismaClient();

let testUserId;
let service;

beforeAll(async () => {
  const providers = [new EmailProvider(), new SmsProvider(), new PushProvider(), new InAppProvider()];
  service = new NotificationService(prisma, providers);

  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      email: `test-notif-${Date.now()}@example.com`,
      phone: '+910000000000',
      preferences: {
        create: { email: true, sms: false, push: true, inApp: true },
      },
    },
    include: { preferences: true },
  });
  testUserId = user.id;
});

afterAll(async () => {
  await prisma.notificationLog.deleteMany({ where: { userId: testUserId } });
  await prisma.userPreference.deleteMany({ where: { userId: testUserId } });
  await prisma.user.deleteMany({ where: { id: testUserId } });
  await prisma.$disconnect();
});

describe('NotificationService', () => {
  test('should send notification to opted-in channels', async () => {
    const results = await service.send({
      userId: testUserId,
      title: 'Test Title',
      body: 'Test Body',
      channels: [Channel.EMAIL, Channel.PUSH],
    });

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({ channel: Channel.EMAIL, status: DeliveryStatus.SENT });
    expect(results[1]).toEqual({ channel: Channel.PUSH, status: DeliveryStatus.SENT });
  });

  test('should skip notifications for opted-out channels', async () => {
    const results = await service.send({
      userId: testUserId,
      title: 'SMS Test',
      body: 'Should be skipped',
      channels: [Channel.SMS],
    });

    expect(results).toHaveLength(1);
    expect(results[0].channel).toBe(Channel.SMS);
    expect(results[0].status).toBe(DeliveryStatus.SKIPPED);
    expect(results[0].error).toContain('opted out');
  });

  test('should handle mixed opted-in and opted-out channels', async () => {
    const results = await service.send({
      userId: testUserId,
      title: 'Mixed Test',
      body: 'Mixed channels',
      channels: [Channel.EMAIL, Channel.SMS, Channel.IN_APP],
    });

    expect(results).toHaveLength(3);

    const emailResult = results.find((r) => r.channel === Channel.EMAIL);
    const smsResult = results.find((r) => r.channel === Channel.SMS);
    const inAppResult = results.find((r) => r.channel === Channel.IN_APP);

    expect(emailResult?.status).toBe(DeliveryStatus.SENT);
    expect(smsResult?.status).toBe(DeliveryStatus.SKIPPED);
    expect(inAppResult?.status).toBe(DeliveryStatus.SENT);
  });

  test('should throw error for non-existent user', async () => {
    await expect(
      service.send({
        userId: 'non-existent-id',
        title: 'Fail',
        body: 'Should fail',
        channels: [Channel.EMAIL],
      }),
    ).rejects.toThrow('User not found');
  });

  test('should log notification history', async () => {
    const history = await service.getHistory(testUserId);
    expect(history.length).toBeGreaterThan(0);

    const entry = history[0];
    expect(entry).toHaveProperty('userId', testUserId);
    expect(entry).toHaveProperty('channel');
    expect(entry).toHaveProperty('status');
    expect(entry).toHaveProperty('createdAt');
  });
});
