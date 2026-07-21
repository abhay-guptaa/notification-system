import { Channel } from '../types';

export interface NotificationProvider {
  readonly channel: Channel;
  send(recipient: string, title: string, body: string): Promise<boolean>;
}
