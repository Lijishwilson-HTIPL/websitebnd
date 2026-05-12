import crypto from 'crypto';

const TOKEN_EXPIRY_HOURS = 24;

// Simple in-memory store (will be replaced with database in production)
const tokens = new Map();
const bookedSlots = new Map();

export const generateScheduleToken = (leadData) => {
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  tokens.set(token, {
    leadData,
    expiresAt,
    used: false,
    createdAt: new Date()
  });

  return token;
};

export const validateScheduleToken = (token) => {
  if (!tokens.has(token)) {
    return { valid: false, error: 'Invalid token' };
  }

  const record = tokens.get(token);

  if (record.used) {
    return { valid: false, error: 'This link has already been used' };
  }

  if (new Date() > record.expiresAt) {
    return { valid: false, error: 'This link has expired' };
  }

  return { valid: true, data: record };
};

export const markTokenUsed = (token) => {
  if (tokens.has(token)) {
    const record = tokens.get(token);
    record.used = true;
    record.usedAt = new Date();
    tokens.set(token, record);
  }
};

export const isSlotAvailable = (date, time) => {
  const key = `${date}:${time}`;
  return !bookedSlots.has(key);
};

export const bookTimeSlot = (date, time, leadId) => {
  const key = `${date}:${time}`;

  if (bookedSlots.has(key)) {
    return false;
  }

  bookedSlots.set(key, {
    leadId,
    bookedAt: new Date()
  });

  return true;
};

export const getAvailableSlotsForDate = (date) => {
  const allSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  return allSlots.filter(time => {
    const key = `${date}:${time}`;
    return !bookedSlots.has(key);
  });
};

// Cleanup expired tokens every hour
setInterval(() => {
  const now = new Date();
  for (const [token, record] of tokens.entries()) {
    if (now > record.expiresAt) {
      tokens.delete(token);
    }
  }
}, 3600000);
