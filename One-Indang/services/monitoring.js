// Central place to report errors. Sentry is used when its package and a DSN are present:
//   npx expo install @sentry/react-native   and set EXPO_PUBLIC_SENTRY_DSN
// Without them, errors go to the console in development and are dropped in release builds.
let Sentry = null;
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
if (dsn) {
  try {
    Sentry = require('@sentry/react-native');
    Sentry.init({ dsn, environment: process.env.EXPO_PUBLIC_APP_ENV ?? 'development', tracesSampleRate: 0.1 });
  } catch {
    Sentry = null;
  }
}

export function reportError(error, context) {
  if (Sentry) Sentry.captureException(error, context ? { extra: { context } } : undefined);
  else if (__DEV__) console.error(context ?? 'error', error);
}
