import { Channel } from '../types';
import { NotificationProvider } from './notification.provider';

export class InAppProvider implements NotificationProvider {
  readonly channel = Channel.IN_APP;

  async send(recipient: string, title: string, body: string): Promise<boolean> {
    console.log(`[IN-APP] Storing notification for ${recipient}`);
    console.log(`  Title: ${title}`);
    console.log(`  Body: ${body}`);
    console.log(`[IN-APP] Notification stored for ${recipient}`);
    return true;
  }
}
