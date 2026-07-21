import { Channel } from '../types';
import { NotificationProvider } from './notification.provider';

export class PushProvider implements NotificationProvider {
  readonly channel = Channel.PUSH;

  async send(recipient: string, title: string, body: string): Promise<boolean> {
    console.log(`[PUSH] Sending push notification to ${recipient}`);
    console.log(`  Title: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[PUSH] Delivered successfully to ${recipient}`);
    return true;
  }
}
