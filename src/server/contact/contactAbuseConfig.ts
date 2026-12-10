export const ContactAbuseEnvironments = {
  PRODUCTION: 'production',
  PREVIEW: 'preview',
  DEVELOPMENT: 'development',
} as const;

export type ContactAbuseEnvironment =
  (typeof ContactAbuseEnvironments)[keyof typeof ContactAbuseEnvironments];

export type ContactAbuseConfig = {
  environment: ContactAbuseEnvironment;
  url: string;
  token: string;
  secret: string;
};

const PLACEHOLDER = /^(your_|replace-)/i;
const MIN_TOKEN_LENGTH = 20;
const MIN_SECRET_LENGTH = 32;

const isContactAbuseEnvironment = (value: string): value is ContactAbuseEnvironment =>
  value === ContactAbuseEnvironments.PRODUCTION ||
  value === ContactAbuseEnvironments.PREVIEW ||
  value === ContactAbuseEnvironments.DEVELOPMENT;

export const resolveContactAbuseEnvironment = (
  env: NodeJS.ProcessEnv,
): ContactAbuseEnvironment | null => {
  const raw = env.VERCEL_ENV?.trim() ?? '';
  if (!raw) {
    return ContactAbuseEnvironments.DEVELOPMENT;
  }

  return isContactAbuseEnvironment(raw) ? raw : null;
};

const isHttpsUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' && url.username === '' && url.password === '' && !!url.hostname
    );
  } catch {
    return false;
  }
};

const isUsableSecret = (value: string): boolean =>
  value.length >= MIN_SECRET_LENGTH && !PLACEHOLDER.test(value) && !value.includes('replace-with');

export const readContactAbuseConfig = (env: NodeJS.ProcessEnv): ContactAbuseConfig | null => {
  const environment = resolveContactAbuseEnvironment(env);
  const url = env.UPSTASH_REDIS_REST_URL?.trim() ?? '';
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim() ?? '';
  const secret = env.CONTACT_ABUSE_HASH_SECRET?.trim() ?? '';

  if (
    !environment ||
    !isHttpsUrl(url) ||
    token.length < MIN_TOKEN_LENGTH ||
    PLACEHOLDER.test(token)
  ) {
    return null;
  }

  if (!isUsableSecret(secret)) {
    return null;
  }

  return { environment, url, token, secret };
};
