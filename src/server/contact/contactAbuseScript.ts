import { type Locale, SUPPORTED_LOCALES } from '@/constants/locales';
import type { ContactAbuseEnvironment } from '@/server/contact/contactAbuseConfig';
import { ContactAbuseLimits, ContactAbuseWindows } from '@/server/contact/contactAbuseLimits';

export const ContactInquiryStates = {
  PENDING: 'pending',
  SENT: 'sent',
  UNCERTAIN: 'uncertain',
  FAILED: 'failed',
} as const;

export type ContactInquiryState = (typeof ContactInquiryStates)[keyof typeof ContactInquiryStates];

export const ContactConfirmationStates = {
  PENDING: 'pending',
  SUPPRESSED: 'suppressed',
  SENT: 'sent',
  UNCERTAIN: 'uncertain',
  FAILED: 'failed',
} as const;

export type ContactConfirmationState =
  (typeof ContactConfirmationStates)[keyof typeof ContactConfirmationStates];

export type ContactReservationState = {
  inquiry: ContactInquiryState;
  confirmation: ContactConfirmationState;
  volume: 1 | 2;
  claimAt: number;
  claimToken: string;
  locale: Locale;
  createdAt: number;
};

export const ContactEmailScriptKinds = {
  AUTHORIZED: 'authorized',
  RESUME: 'resume',
  COMPLETE: 'complete',
  BUSY: 'busy',
  REJECTED: 'rejected',
  ERROR: 'error',
  EXPIRED: 'expired',
} as const;

export type ContactEmailScriptKind =
  (typeof ContactEmailScriptKinds)[keyof typeof ContactEmailScriptKinds];

export type ContactEmailScriptResult =
  | { kind: typeof ContactEmailScriptKinds.REJECTED }
  | { kind: typeof ContactEmailScriptKinds.ERROR }
  | { kind: typeof ContactEmailScriptKinds.EXPIRED }
  | {
      kind: Exclude<
        ContactEmailScriptKind,
        | typeof ContactEmailScriptKinds.REJECTED
        | typeof ContactEmailScriptKinds.ERROR
        | typeof ContactEmailScriptKinds.EXPIRED
      >;
      state: ContactReservationState;
    };

const scope = (environment: ContactAbuseEnvironment): string => `contact:{${environment}}`;

export const contactAbuseKeys = (environment: ContactAbuseEnvironment) => {
  const prefix = scope(environment);

  return {
    ip10: (ipHash: string) => `${prefix}:ip10:${ipHash}`,
    ip24: (ipHash: string) => `${prefix}:ip24:${ipHash}`,
    submission: (contentHash: string) => `${prefix}:sub:${contentHash}`,
    recipientDay: (recipientHash: string) => `${prefix}:rcpt24:${recipientHash}`,
    recipientWeek: (recipientHash: string) => `${prefix}:rcpt7:${recipientHash}`,
    globalConfirmations: `${prefix}:gconf`,
    globalInquiriesDay: `${prefix}:ginq24`,
    globalInquiriesWeek: `${prefix}:ginq7`,
    globalVolume: `${prefix}:gvol`,
  };
};

export const REQUEST_ATTEMPT_SCRIPT = `
local nowNum = tonumber(ARGV[1])
local eventId = ARGV[2]
local limit10 = tonumber(ARGV[3])
local window10 = tonumber(ARGV[4])
local limit24 = tonumber(ARGV[5])
local window24 = tonumber(ARGV[6])
if not nowNum or not limit10 or not window10 or not limit24 or not window24 or eventId == '' then
  return 'error'
end

local function count(key, window)
  redis.call('ZREMRANGEBYSCORE', key, '-inf', nowNum - window)
  local n = tonumber(redis.call('ZCARD', key)) or 0
  if n == 0 then
    redis.call('DEL', key)
  else
    redis.call('PEXPIRE', key, window)
  end
  return n
end

local seen10 = redis.call('ZSCORE', KEYS[1], eventId)
local seen24 = redis.call('ZSCORE', KEYS[2], eventId)
if seen10 ~= false or seen24 ~= false then
  if seen10 == false then
    redis.call('ZADD', KEYS[1], nowNum, eventId)
    redis.call('PEXPIRE', KEYS[1], window10)
  end
  if seen24 == false then
    redis.call('ZADD', KEYS[2], nowNum, eventId)
    redis.call('PEXPIRE', KEYS[2], window24)
  end
  return 'allowed'
end

local n10 = count(KEYS[1], window10)
local n24 = count(KEYS[2], window24)
if n10 + 1 > limit10 or n24 + 1 > limit24 then
  return 'rejected'
end

redis.call('ZADD', KEYS[1], nowNum, eventId)
redis.call('PEXPIRE', KEYS[1], window10)
redis.call('ZADD', KEYS[2], nowNum, eventId)
redis.call('PEXPIRE', KEYS[2], window24)
return 'allowed'
`;

export const EMAIL_AUTHORIZATION_SCRIPT = `
local now = ARGV[1]
local claimToken = ARGV[2]
local eventId = ARGV[3]
local claimHold = tonumber(ARGV[4])
local recordTtl = tonumber(ARGV[5])
local locale = ARGV[6]
local limitRcpt24 = tonumber(ARGV[7])
local windowRcpt24 = tonumber(ARGV[8])
local limitRcpt7 = tonumber(ARGV[9])
local windowRcpt7 = tonumber(ARGV[10])
local limitConf = tonumber(ARGV[11])
local windowConf = tonumber(ARGV[12])
local limitInq24 = tonumber(ARGV[13])
local windowInq24 = tonumber(ARGV[14])
local limitInq7 = tonumber(ARGV[15])
local windowInq7 = tonumber(ARGV[16])
local limitVol = tonumber(ARGV[17])
local windowVol = tonumber(ARGV[18])
local nowNum = tonumber(now)
if not nowNum or not claimHold or not recordTtl or claimToken == '' or eventId == '' then
  return 'error'
end
if not limitRcpt24 or not windowRcpt24 or not limitRcpt7 or not windowRcpt7 then
  return 'error'
end
if not limitConf or not windowConf or not limitInq24 or not windowInq24 then
  return 'error'
end
if not limitInq7 or not windowInq7 or not limitVol or not windowVol then
  return 'error'
end

local function count(key, window)
  redis.call('ZREMRANGEBYSCORE', key, '-inf', nowNum - window)
  local n = tonumber(redis.call('ZCARD', key)) or 0
  if n == 0 then
    redis.call('DEL', key)
  else
    redis.call('PEXPIRE', key, window)
  end
  return n
end

local function add(key, window, member)
  redis.call('ZADD', key, nowNum, member)
  redis.call('PEXPIRE', key, window)
end

local function split(value)
  local parts = {}
  local start = 1
  while true do
    local found = string.find(value, '|', start, true)
    if not found then
      parts[#parts + 1] = string.sub(value, start)
      break
    end
    parts[#parts + 1] = string.sub(value, start, found - 1)
    start = found + 1
  end
  return parts
end

local function knownInquiry(value)
  return value == 'pending' or value == 'sent' or value == 'uncertain' or value == 'failed'
end

local function knownConfirmation(value)
  return value == 'pending' or value == 'suppressed' or value == 'sent'
    or value == 'uncertain' or value == 'failed'
end

local function knownLocale(value)
  return value == 'en' or value == 'sl' or value == 'de'
end

local function encode(parts)
  return table.concat(parts, '|')
end

local raw = redis.call('GET', KEYS[1])
if raw and raw ~= false then
  local parts = split(raw)
  if #parts ~= 7 or not knownInquiry(parts[1]) or not knownConfirmation(parts[2]) then
    return 'error'
  end
  local createdAt = tonumber(parts[7])
  if (parts[3] ~= '1' and parts[3] ~= '2') or not tonumber(parts[4]) or not knownLocale(parts[6]) or not createdAt then
    return 'error'
  end
  local remaining = createdAt + recordTtl - nowNum
  if remaining > recordTtl then
    remaining = recordTtl
  end
  if parts[1] == 'sent' and (parts[2] == 'sent' or parts[2] == 'suppressed') then
    return 'complete|' .. raw
  end
  if remaining <= 0 then
    return 'expired'
  end
  local claimAt = tonumber(parts[4]) or 0
  if parts[5] ~= claimToken and claimAt > 0 and (nowNum - claimAt) < claimHold then
    return 'busy|' .. raw
  end
  parts[4] = now
  parts[5] = claimToken
  local updated = encode(parts)
  redis.call('SET', KEYS[1], updated, 'PX', remaining)
  return 'resume|' .. updated
end

if not knownLocale(locale) then
  return 'error'
end

local nRcpt24 = count(KEYS[2], windowRcpt24)
local nRcpt7 = count(KEYS[3], windowRcpt7)
local nConf = count(KEYS[4], windowConf)
local nInq24 = count(KEYS[5], windowInq24)
local nInq7 = count(KEYS[6], windowInq7)
local nVol = count(KEYS[7], windowVol)
local inquiryFits = nInq24 + 1 <= limitInq24 and nInq7 + 1 <= limitInq7 and nVol + 1 <= limitVol
if not inquiryFits then
  return 'rejected'
end

local confirmationFits = nRcpt24 + 1 <= limitRcpt24 and nRcpt7 + 1 <= limitRcpt7
  and nConf + 1 <= limitConf and nVol + 2 <= limitVol
local confirmation = confirmationFits and 'pending' or 'suppressed'
local volume = confirmationFits and '2' or '1'
add(KEYS[5], windowInq24, eventId .. ':q')
add(KEYS[6], windowInq7, eventId .. ':q')
add(KEYS[7], windowVol, eventId .. ':1')
if confirmationFits then
  add(KEYS[2], windowRcpt24, eventId .. ':c')
  add(KEYS[3], windowRcpt7, eventId .. ':c')
  add(KEYS[4], windowConf, eventId .. ':c')
  add(KEYS[7], windowVol, eventId .. ':2')
end

local state = 'pending|' .. confirmation .. '|' .. volume .. '|' .. now .. '|' .. claimToken .. '|' .. locale .. '|' .. now
redis.call('SET', KEYS[1], state, 'PX', recordTtl)
return 'authorized|' .. state
`;

export const DELIVERY_RECORD_SCRIPT = `
local now = ARGV[1]
local claimToken = ARGV[2]
local nextInquiry = ARGV[3]
local nextConfirmation = ARGV[4]
local recordTtl = tonumber(ARGV[5])
local nowNum = tonumber(now)
if not nowNum or not recordTtl or claimToken == '' then
  return 'error'
end

local function split(value)
  local parts = {}
  local start = 1
  while true do
    local found = string.find(value, '|', start, true)
    if not found then
      parts[#parts + 1] = string.sub(value, start)
      break
    end
    parts[#parts + 1] = string.sub(value, start, found - 1)
    start = found + 1
  end
  return parts
end

local function knownInquiry(value)
  return value == 'pending' or value == 'sent' or value == 'uncertain' or value == 'failed'
end

local function knownConfirmation(value)
  return value == 'pending' or value == 'suppressed' or value == 'sent'
    or value == 'uncertain' or value == 'failed'
end

local function merge(current, incoming)
  if current == 'sent' or current == 'suppressed' then
    return current
  end
  if incoming == 'sent' or incoming == 'suppressed' then
    return incoming
  end
  if current == 'uncertain' or incoming == 'uncertain' then
    return 'uncertain'
  end
  if incoming == 'failed' then
    return 'failed'
  end
  return current
end

local raw = redis.call('GET', KEYS[1])
if not raw or raw == false then
  return 'missing'
end
local parts = split(raw)
local createdAt = tonumber(parts[7])
if #parts ~= 7 or not knownInquiry(parts[1]) or not knownConfirmation(parts[2]) or not createdAt then
  return 'error'
end
if not knownInquiry(nextInquiry) or not knownConfirmation(nextConfirmation) then
  return 'error'
end
if parts[5] ~= '' and parts[5] ~= claimToken then
  return 'conflict'
end
local remaining = createdAt + recordTtl - nowNum
if remaining > recordTtl then
  remaining = recordTtl
end
if remaining <= 0 then
  return 'expired'
end
parts[1] = merge(parts[1], nextInquiry)
parts[2] = merge(parts[2], nextConfirmation)
if parts[1] == 'sent' and (parts[2] == 'sent' or parts[2] == 'suppressed') then
  parts[4] = '0'
  parts[5] = ''
else
  parts[4] = now
  parts[5] = claimToken
end
redis.call('SET', KEYS[1], table.concat(parts, '|'), 'PX', remaining)
return 'ok'
`;

const asInteger = (value: number): string => String(Math.trunc(value));

export const requestAttemptArgs = (now: number, eventId: string): string[] => [
  asInteger(now),
  eventId,
  asInteger(ContactAbuseLimits.IP_REQUESTS_10_MINUTES),
  asInteger(ContactAbuseWindows.TEN_MINUTES_MS),
  asInteger(ContactAbuseLimits.IP_REQUESTS_24_HOURS),
  asInteger(ContactAbuseWindows.DAY_MS),
];

export type EmailAuthorizationLimits = {
  recipientDay: number;
  recipientDayWindow: number;
  recipientWeek: number;
  recipientWeekWindow: number;
  globalConfirmations: number;
  globalConfirmationsWindow: number;
  inquiriesDay: number;
  inquiriesDayWindow: number;
  inquiriesWeek: number;
  inquiriesWeekWindow: number;
  volume: number;
  volumeWindow: number;
};

export const approvedEmailAuthorizationLimits = (): EmailAuthorizationLimits => ({
  recipientDay: ContactAbuseLimits.RECIPIENT_CONFIRMATIONS_24_HOURS,
  recipientDayWindow: ContactAbuseWindows.DAY_MS,
  recipientWeek: ContactAbuseLimits.RECIPIENT_CONFIRMATIONS_7_DAYS,
  recipientWeekWindow: ContactAbuseWindows.WEEK_MS,
  globalConfirmations: ContactAbuseLimits.GLOBAL_CONFIRMATIONS_24_HOURS,
  globalConfirmationsWindow: ContactAbuseWindows.DAY_MS,
  inquiriesDay: ContactAbuseLimits.GLOBAL_INQUIRIES_24_HOURS,
  inquiriesDayWindow: ContactAbuseWindows.DAY_MS,
  inquiriesWeek: ContactAbuseLimits.GLOBAL_INQUIRIES_7_DAYS,
  inquiriesWeekWindow: ContactAbuseWindows.WEEK_MS,
  volume: ContactAbuseLimits.GLOBAL_EMAILS_24_HOURS,
  volumeWindow: ContactAbuseWindows.DAY_MS,
});

export const buildEmailAuthorizationArgs = (
  now: number,
  claimToken: string,
  eventId: string,
  locale: Locale,
  claimHoldMs: number,
  recordTtlMs: number,
  limits: EmailAuthorizationLimits,
): string[] => [
  asInteger(now),
  claimToken,
  eventId,
  asInteger(claimHoldMs),
  asInteger(recordTtlMs),
  locale,
  asInteger(limits.recipientDay),
  asInteger(limits.recipientDayWindow),
  asInteger(limits.recipientWeek),
  asInteger(limits.recipientWeekWindow),
  asInteger(limits.globalConfirmations),
  asInteger(limits.globalConfirmationsWindow),
  asInteger(limits.inquiriesDay),
  asInteger(limits.inquiriesDayWindow),
  asInteger(limits.inquiriesWeek),
  asInteger(limits.inquiriesWeekWindow),
  asInteger(limits.volume),
  asInteger(limits.volumeWindow),
];

export const emailAuthorizationArgs = (
  now: number,
  claimToken: string,
  eventId: string,
  locale: Locale,
  claimHoldMs: number,
  recordTtlMs: number,
): string[] =>
  buildEmailAuthorizationArgs(
    now,
    claimToken,
    eventId,
    locale,
    claimHoldMs,
    recordTtlMs,
    approvedEmailAuthorizationLimits(),
  );

const isInquiryState = (value: string): value is ContactInquiryState =>
  value === ContactInquiryStates.PENDING ||
  value === ContactInquiryStates.SENT ||
  value === ContactInquiryStates.UNCERTAIN ||
  value === ContactInquiryStates.FAILED;

const isConfirmationState = (value: string): value is ContactConfirmationState =>
  value === ContactConfirmationStates.PENDING ||
  value === ContactConfirmationStates.SUPPRESSED ||
  value === ContactConfirmationStates.SENT ||
  value === ContactConfirmationStates.UNCERTAIN ||
  value === ContactConfirmationStates.FAILED;

const isLocale = (value: string): value is Locale =>
  SUPPORTED_LOCALES.some((locale) => locale === value);

export const parseReservationState = (value: string): ContactReservationState | null => {
  const parts = value.split('|');
  if (parts.length !== 7) {
    return null;
  }

  const [inquiry, confirmation, volume, claimAt, claimToken, locale, createdAt] = parts;
  if (
    !inquiry ||
    !confirmation ||
    !volume ||
    claimAt === undefined ||
    claimToken === undefined ||
    !locale ||
    !createdAt
  ) {
    return null;
  }

  if (!isInquiryState(inquiry) || !isConfirmationState(confirmation) || !isLocale(locale)) {
    return null;
  }

  if (volume !== '1' && volume !== '2') {
    return null;
  }

  if (!/^\d+$/.test(claimAt) || !/^\d+$/.test(createdAt)) {
    return null;
  }

  return {
    inquiry,
    confirmation,
    volume: volume === '1' ? 1 : 2,
    claimAt: Number(claimAt),
    claimToken,
    locale,
    createdAt: Number(createdAt),
  };
};

export const parseEmailScriptResult = (value: string): ContactEmailScriptResult | null => {
  if (value === ContactEmailScriptKinds.REJECTED) {
    return { kind: ContactEmailScriptKinds.REJECTED };
  }

  if (value === ContactEmailScriptKinds.ERROR) {
    return { kind: ContactEmailScriptKinds.ERROR };
  }

  if (value === ContactEmailScriptKinds.EXPIRED) {
    return { kind: ContactEmailScriptKinds.EXPIRED };
  }

  const separator = value.indexOf('|');
  if (separator <= 0) {
    return null;
  }

  const kind = value.slice(0, separator);
  const state = parseReservationState(value.slice(separator + 1));
  if (!state) {
    return null;
  }

  if (
    kind === ContactEmailScriptKinds.AUTHORIZED ||
    kind === ContactEmailScriptKinds.RESUME ||
    kind === ContactEmailScriptKinds.COMPLETE ||
    kind === ContactEmailScriptKinds.BUSY
  ) {
    return { kind, state };
  }

  return null;
};
