// controller/auth.js
const crypto = require('crypto');

// Prototype shared secret (for demo). Replace with session keys later.
const SHARED_KEY = process.env.SHARED_KEY || 'supersecretkey123';

function signPayload(payloadStr) {
  return crypto.createHmac('sha256', SHARED_KEY).update(payloadStr).digest('hex');
}

function verifyPayload(payloadStr, signature) {
  const expected = signPayload(payloadStr);
  // constant-time compare
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

module.exports = { signPayload, verifyPayload };
    