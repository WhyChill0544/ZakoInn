var crypto = require('crypto');

var SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 1000 * 60 * 60 * 8);
var sessions = new Map();

function createSession(user) {
  var token = crypto.randomBytes(32).toString('base64url');
  var now = Date.now();

  sessions.set(token, {
    token: token,
    user: user,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS
  });

  return token;
}

function getSession(token) {
  var session = sessions.get(token);

  if (!session) {
    return null;
  }

  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }

  return session;
}

function revokeSession(token) {
  sessions.delete(token);
}

module.exports = {
  createSession: createSession,
  getSession: getSession,
  revokeSession: revokeSession
};
