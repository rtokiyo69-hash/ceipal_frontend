const configuredAppUrl = import.meta.env.VITE_APP_URL?.trim();

if (configuredAppUrl) {
  try {
    new URL(configuredAppUrl);
  } catch (error) {
    throw new Error('VITE_APP_URL must be an absolute URL.', { cause: error });
  }
}

export const appConfig = Object.freeze({
  appUrl: configuredAppUrl?.replace(/\/+$/, '') || undefined,
  mode: import.meta.env.MODE,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD
});
