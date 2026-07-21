import { Channel } from '../types';
import { NotificationProvider } from './notification.provider';

export class SmsProvider implements NotificationProvider {
  readonly channel = Channel.SMS;

  async send(recipient: string, title: string, body: string): Promise<boolean> {
    console.log(`[SMS] Sending to ${recipient}`);
    console.log(`  Message: ${title} - ${body}`);
    console.log(`[SMS] Delivered successfully to ${recipient}`);
    return true;
  }
}
