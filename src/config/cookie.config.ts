import { ENV } from './env.Config';

export const COOKIE_OPTIONS = {
  httpOnly: true, // 🔥 prevents XSS stealing cookies
  secure: ENV.NODE_ENV === 'prod', // HTTPS only in prod
  sameSite: 'strict' as const, // CSRF protection
  signed: true,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
};
