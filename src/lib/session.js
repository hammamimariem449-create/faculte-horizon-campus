import { cookies } from 'next/headers';
import { readDb } from './db.js';
import { sanitizeUser, verifySessionToken } from './crypto.js';
import { ROLE_HOME, ROLE_LABELS } from './roles.js';

export const SESSION_COOKIE_NAME = 'horizon_session';
export { ROLE_HOME, ROLE_LABELS };

/**
 * Retrieve the currently authenticated user from the HTTP-only session cookie.
 * Returns null if unauthenticated, expired, or inactive.
 */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = await readDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user || !user.active) return null;
  return sanitizeUser(user);
}

/**
 * Helper for API Route Handlers to enforce authentication and optional roles.
 * @param {string[]} [allowedRoles]
 */
export async function requireApiUser(allowedRoles) {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, errorStatus: 401, errorMessage: 'Authentification requise.' };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      errorStatus: 403,
      errorMessage: 'Accès refusé pour ce rôle.'
    };
  }
  return { user, errorStatus: null, errorMessage: null };
}
