export const ContactAbuseWindows = {
  TEN_MINUTES_MS: 10 * 60 * 1000,
  DAY_MS: 24 * 60 * 60 * 1000,
  WEEK_MS: 7 * 24 * 60 * 60 * 1000,
} as const;

export const ContactAbuseLimits = {
  IP_REQUESTS_10_MINUTES: 8,
  IP_REQUESTS_24_HOURS: 20,
  RECIPIENT_CONFIRMATIONS_24_HOURS: 3,
  RECIPIENT_CONFIRMATIONS_7_DAYS: 5,
  GLOBAL_CONFIRMATIONS_24_HOURS: 15,
  GLOBAL_INQUIRIES_24_HOURS: 10,
  GLOBAL_INQUIRIES_7_DAYS: 25,
  GLOBAL_EMAILS_24_HOURS: 30,
} as const;

export const ContactAbuseTiming = {
  REDIS_TIMEOUT_MS: 1500,
  CLAIM_HOLD_MS: 20_000,
  RECORD_TTL_MS: ContactAbuseWindows.DAY_MS,
} as const;

export const ContactAbuseCommandBudget = {
  REQUEST_ATTEMPT: 1,
  EMAIL_AUTHORIZATION: 1,
  DELIVERY_RECORD: 1,
  UNCERTAIN_RETRY_PER_CALL: 1,
} as const;
