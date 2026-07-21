import { Channel, SendNotificationRequest } from '../types';

const VALID_CHANNELS = Object.values(Channel);

export function validateNotificationRequest(body: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!body.userId || typeof body.userId !== 'string') {
    errors.push('userId is required and must be a string');
  }

  if (!body.title || typeof body.title !== 'string') {
    errors.push('title is required and must be a string');
  }

  if (!body.body || typeof body.body !== 'string') {
    errors.push('body is required and must be a string');
  }

  if (!body.channels || !Array.isArray(body.channels) || body.channels.length === 0) {
    errors.push('channels is required and must be a non-empty array');
  } else {
    const invalid = body.channels.filter((ch: string) => !VALID_CHANNELS.includes(ch as Channel));
    if (invalid.length > 0) {
      errors.push(`Invalid channels: ${invalid.join(', ')}. Valid channels: ${VALID_CHANNELS.join(', ')}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
