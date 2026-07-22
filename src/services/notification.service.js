const { Channel, DeliveryStatus } = require('../types');
const { AppError } = require('../middleware/error.middleware');

class NotificationService {
  constructor(prisma, providers) {
    this.prisma = prisma;
    this.providers = new Map(providers.map((p) => [p.channel, p]));
  }

  async send(request) {
    const user = await this.prisma.user.findUnique({
      where: { id: request.userId },
      include: { preferences: true },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const preferences = user.preferences;
    const results = [];

    for (const channel of request.channels) {
      const optedIn = this.isChannelOptedIn(preferences, channel);

      if (!optedIn) {
        const result = {
          channel,
          status: DeliveryStatus.SKIPPED,
          error: `User has opted out of ${channel} notifications`,
        };
        results.push(result);
        await this.log(request.userId, channel, request.title, request.body, result.status, result.error);
        continue;
      }

      const provider = this.providers.get(channel);
      if (!provider) {
        const result = {
          channel,
          status: DeliveryStatus.FAILED,
          error: `No provider configured for channel: ${channel}`,
        };
        results.push(result);
        await this.log(request.userId, channel, request.title, request.body, result.status, result.error);
        continue;
      }

      try {
        const success = await provider.send(user.id, request.title, request.body);
        const status = success ? DeliveryStatus.SENT : DeliveryStatus.FAILED;
        const error = success ? undefined : 'Provider returned failure';
        results.push({ channel, status, error });
        await this.log(request.userId, channel, request.title, request.body, status, error);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        results.push({ channel, status: DeliveryStatus.FAILED, error: errorMessage });
        await this.log(request.userId, channel, request.title, request.body, DeliveryStatus.FAILED, errorMessage);
      }
    }

    return results;
  }

  async getHistory(userId) {
    const where = userId ? { userId } : {};
    return this.prisma.notificationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  isChannelOptedIn(preferences, channel) {
    if (!preferences) return false;
    const mapping = {
      [Channel.EMAIL]: 'email',
      [Channel.SMS]: 'sms',
      [Channel.PUSH]: 'push',
      [Channel.IN_APP]: 'inApp',
    };
    return preferences[mapping[channel]] === true;
  }

  async log(userId, channel, title, body, status, error) {
    await this.prisma.notificationLog.create({
      data: { userId, channel, title, body, status, error },
    });
  }
}

module.exports = { NotificationService };
