import { Channel } from '../types';
import { NotificationProvider } from './notification.provider';

export class EmailProvider implements NotificationProvider {
  readonly channel = Channel.EMAIL;

  async send(recipient: string, title: string, body: string): Promise<boolean> {
    console.log(`[EMAIL] Sending to ${recipient}`);
    console.log(`  Subject: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[EMAIL] Delivered successfully to ${recipient}`);
    return true;
  }
}
