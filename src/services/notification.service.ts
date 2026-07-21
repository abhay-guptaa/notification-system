import { PrismaClient } from '@prisma/client';
import { Channel, DeliveryStatus, NotificationResult, SendNotificationRequest } from '../types';
import { NotificationProvider } from '../providers/notification.provider';
import { AppError } from '../middleware/error.middleware';

export class NotificationService {
  private providers: Map<Channel, NotificationProvider>;

  constructor(
    private prisma: PrismaClient,
    providers: NotificationProvider[],
  ) {
    this.providers = new Map(providers.map((p) => [p.channel, p]));
  }

  async send(request: SendNotificationRequest): Promise<NotificationResult[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: request.userId },
      include: { preferences: true },
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const preferences = user.preferences;
    const results: NotificationResult[] = [];

    for (const channel of request.channels) {
      const optedIn = this.isChannelOptedIn(preferences, channel);

      if (!optedIn) {
        const result: NotificationResult = {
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
        const result: NotificationResult = {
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

  async getHistory(userId?: string) {
    const where = userId ? { userId } : {};
    return this.prisma.notificationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  private isChannelOptedIn(preferences: any, channel: Channel): boolean {
    if (!preferences) return false;
    const mapping: Record<Channel, string> = {
      [Channel.EMAIL]: 'email',
      [Channel.SMS]: 'sms',
      [Channel.PUSH]: 'push',
      [Channel.IN_APP]: 'inApp',
    };
    return preferences[mapping[channel]] === true;
  }

  private async log(
    userId: string,
    channel: Channel,
    title: string,
    body: string,
    status: DeliveryStatus,
    error?: string,
  ) {
    await this.prisma.notificationLog.create({
      data: { userId, channel, title, body, status, error },
    });
  }
}
