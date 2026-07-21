export function validateCreateUser(body: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!body.name || typeof body.name !== 'string') {
    errors.push('name is required and must be a string');
  }

  if (!body.email || typeof body.email !== 'string') {
    errors.push('email is required and must be a string');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.push('email must be a valid email address');
  }

  if (body.phone !== undefined && typeof body.phone !== 'string') {
    errors.push('phone must be a string');
  }

  return { valid: errors.length === 0, errors };
}

export function validateUpdatePreferences(body: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const validKeys = ['email', 'sms', 'push', 'inApp'];

  const keys = Object.keys(body);
  if (keys.length === 0) {
    errors.push('At least one preference must be provided');
  }

  for (const key of keys) {
    if (!validKeys.includes(key)) {
      errors.push(`Unknown preference: ${key}. Valid preferences: ${validKeys.join(', ')}`);
    } else if (typeof body[key] !== 'boolean') {
      errors.push(`${key} must be a boolean`);
    }
  }

  return { valid: errors.length === 0, errors };
}
