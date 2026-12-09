import { RecaptchaActions } from '@/constants/recaptcha';
import { classifyCaptchaToken } from '@/utils/contactRequest';

export const RECAPTCHA_SITEVERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
export const RECAPTCHA_VERIFY_TIMEOUT_MS = 5000;
export const DEFAULT_RECAPTCHA_MIN_SCORE = 0.5;

export const RecaptchaFailureReasons = {
  NOT_CONFIGURED: 'captcha-not-configured',
  ALLOWLIST_EMPTY: 'captcha-allowlist-empty',
  MALFORMED: 'captcha-token-malformed',
  PROVIDER: 'captcha-provider',
  TIMEOUT: 'captcha-timeout',
  REJECTED: 'captcha-rejected',
  ACTION: 'captcha-action',
  HOSTNAME: 'captcha-hostname',
  SCORE: 'captcha-score',
} as const;

export type RecaptchaFailureReason =
  (typeof RecaptchaFailureReasons)[keyof typeof RecaptchaFailureReasons];

export type RecaptchaVerificationResult =
  | { ok: true }
  | { ok: false; reason: RecaptchaFailureReason };

export type RecaptchaVerifyEnv = NodeJS.ProcessEnv;

export type RecaptchaFetch = (
  url: string,
  init: {
    method: 'POST';
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' };
    body: string;
    redirect: 'error';
    signal: AbortSignal;
  },
) => Promise<{
  ok: boolean;
  text: () => Promise<string>;
}>;

const HOSTNAME_PATTERN =
  /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isTimeoutError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object' || !('name' in error)) {
    return false;
  }

  return error.name === 'AbortError' || error.name === 'TimeoutError';
};

export const parseRecaptchaMinScore = (raw: string | undefined): number => {
  if (!raw) {
    return DEFAULT_RECAPTCHA_MIN_SCORE;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
    return DEFAULT_RECAPTCHA_MIN_SCORE;
  }

  return parsed;
};

export const parseHostnameAllowlist = (raw: string | undefined): readonly string[] => {
  if (!raw) {
    return [];
  }

  return raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => HOSTNAME_PATTERN.test(entry));
};

export const readDeploymentHostname = (vercelUrl: string | undefined): string | null => {
  if (!vercelUrl) {
    return null;
  }

  const withoutProtocol = vercelUrl
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  const hostAndPort = withoutProtocol.split('/')[0] ?? '';
  const hostname = hostAndPort.replace(/:\d+$/, '');

  if (!HOSTNAME_PATTERN.test(hostname)) {
    return null;
  }

  return hostname;
};

export const isAllowedRecaptchaHostname = (
  reportedHostname: string,
  env: RecaptchaVerifyEnv,
): boolean => {
  const hostname = reportedHostname.trim().toLowerCase();
  if (!HOSTNAME_PATTERN.test(hostname)) {
    return false;
  }

  if (parseHostnameAllowlist(env.RECAPTCHA_ALLOWED_HOSTNAMES).includes(hostname)) {
    return true;
  }

  if (env.VERCEL_ENV !== 'preview') {
    return false;
  }

  const deploymentHost = readDeploymentHostname(env.VERCEL_URL);
  return (
    deploymentHost !== null && hostname === deploymentHost && deploymentHost.endsWith('.vercel.app')
  );
};

export const canEvaluateRecaptchaHostnames = (env: RecaptchaVerifyEnv): boolean => {
  if (parseHostnameAllowlist(env.RECAPTCHA_ALLOWED_HOSTNAMES).length > 0) {
    return true;
  }

  if (env.VERCEL_ENV !== 'preview') {
    return false;
  }

  const deploymentHost = readDeploymentHostname(env.VERCEL_URL);
  return deploymentHost !== null && deploymentHost.endsWith('.vercel.app');
};

const defaultFetch: RecaptchaFetch = async (url, init) => fetch(url, init);

export const verifyRecaptchaToken = async (
  token: string,
  options?: {
    env?: RecaptchaVerifyEnv;
    fetchImpl?: RecaptchaFetch;
    timeoutMs?: number;
  },
): Promise<RecaptchaVerificationResult> => {
  if (classifyCaptchaToken(token) !== 'present') {
    return { ok: false, reason: RecaptchaFailureReasons.MALFORMED };
  }

  const env: RecaptchaVerifyEnv = options?.env ?? process.env;
  const secret = env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: false, reason: RecaptchaFailureReasons.NOT_CONFIGURED };
  }

  if (!canEvaluateRecaptchaHostnames(env)) {
    return { ok: false, reason: RecaptchaFailureReasons.ALLOWLIST_EMPTY };
  }

  const params = new URLSearchParams({
    secret,
    response: token,
  });
  const fetchImpl = options?.fetchImpl ?? defaultFetch;
  const timeoutMs = options?.timeoutMs ?? RECAPTCHA_VERIFY_TIMEOUT_MS;

  let response: { ok: boolean; text: () => Promise<string> };
  try {
    response = await fetchImpl(RECAPTCHA_SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    return {
      ok: false,
      reason: isTimeoutError(error)
        ? RecaptchaFailureReasons.TIMEOUT
        : RecaptchaFailureReasons.PROVIDER,
    };
  }

  if (!response.ok) {
    return { ok: false, reason: RecaptchaFailureReasons.PROVIDER };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(await response.text());
  } catch {
    return { ok: false, reason: RecaptchaFailureReasons.PROVIDER };
  }

  if (!isRecord(payload) || payload.success !== true) {
    return { ok: false, reason: RecaptchaFailureReasons.REJECTED };
  }

  if (payload.action !== RecaptchaActions.CONTACT_FORM_SUBMIT) {
    return { ok: false, reason: RecaptchaFailureReasons.ACTION };
  }

  if (typeof payload.hostname !== 'string' || !isAllowedRecaptchaHostname(payload.hostname, env)) {
    return { ok: false, reason: RecaptchaFailureReasons.HOSTNAME };
  }

  const minScore = parseRecaptchaMinScore(env.RECAPTCHA_MIN_SCORE);
  if (
    typeof payload.score !== 'number' ||
    !Number.isFinite(payload.score) ||
    payload.score < 0 ||
    payload.score > 1 ||
    payload.score < minScore
  ) {
    return { ok: false, reason: RecaptchaFailureReasons.SCORE };
  }

  return { ok: true };
};
