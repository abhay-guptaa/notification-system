const { validateNotificationRequest } = require('../src/validators/notification.validator');
const { validateCreateUser, validateUpdatePreferences } = require('../src/validators/user.validator');
const { Channel } = require('../src/types');

describe('Notification Validator', () => {
  test('should pass valid request', () => {
    const result = validateNotificationRequest({
      userId: 'abc-123',
      title: 'Hello',
      body: 'World',
      channels: [Channel.EMAIL],
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('should fail when userId is missing', () => {
    const result = validateNotificationRequest({
      title: 'Hello',
      body: 'World',
      channels: [Channel.EMAIL],
    });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('userId');
  });

  test('should fail when channels is empty', () => {
    const result = validateNotificationRequest({
      userId: 'abc',
      title: 'Hello',
      body: 'World',
      channels: [],
    });
    expect(result.valid).toBe(false);
  });

  test('should fail for invalid channel', () => {
    const result = validateNotificationRequest({
      userId: 'abc',
      title: 'Hello',
      body: 'World',
      channels: ['telegram'],
    });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('Invalid channels');
  });

  test('should fail when multiple fields are missing', () => {
    const result = validateNotificationRequest({});
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe('User Validator', () => {
  test('should pass valid create user request', () => {
    const result = validateCreateUser({ name: 'John', email: 'john@test.com' });
    expect(result.valid).toBe(true);
  });

  test('should fail for invalid email', () => {
    const result = validateCreateUser({ name: 'John', email: 'not-an-email' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('valid email');
  });

  test('should fail when name is missing', () => {
    const result = validateCreateUser({ email: 'john@test.com' });
    expect(result.valid).toBe(false);
  });
});

describe('Preferences Validator', () => {
  test('should pass valid preferences', () => {
    const result = validateUpdatePreferences({ email: true, sms: false });
    expect(result.valid).toBe(true);
  });

  test('should fail for empty body', () => {
    const result = validateUpdatePreferences({});
    expect(result.valid).toBe(false);
  });

  test('should fail for non-boolean values', () => {
    const result = validateUpdatePreferences({ email: 'yes' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('boolean');
  });

  test('should fail for unknown preference keys', () => {
    const result = validateUpdatePreferences({ whatsapp: true });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('Unknown preference');
  });
});
