const INDIA_TIME_ZONE = 'Asia/Kolkata';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const [year, month, day] = trimmed.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Returns today's calendar date in India Standard Time (Asia/Kolkata) as YYYY-MM-DD.
 */
export function getTodayIsoInIndia(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: INDIA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

function isoToUtcDayMs(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

/**
 * Compares an ISO date against today's date in India time (Asia/Kolkata).
 * Returns { status: 'passed' | 'today' | 'tomorrow' | 'upcoming', diffDays } or null.
 */
export function getLastDateStatus(isoDate, now = new Date()) {
  if (!isValidIsoDate(isoDate)) return null;
  const todayIso = getTodayIsoInIndia(now);
  const diffDays = Math.round(
    (isoToUtcDayMs(isoDate.trim()) - isoToUtcDayMs(todayIso)) / MS_PER_DAY
  );

  if (diffDays < 0) return { status: 'passed', diffDays };
  if (diffDays === 0) return { status: 'today', diffDays: 0 };
  if (diffDays === 1) return { status: 'tomorrow', diffDays: 1 };
  return { status: 'upcoming', diffDays };
}

export function formatLastDateBadge(statusObj, t) {
  if (!statusObj) return null;
  if (statusObj.status === 'passed') return t.datePassed;
  if (statusObj.status === 'today') return t.dateToday;
  if (statusObj.status === 'tomorrow') return t.dateOneDayLeft;
  return t.dateDaysLeft.replace('{days}', String(statusObj.diffDays));
}

export function formatDisplayDate(isoDate, language = 'en') {
  if (!isValidIsoDate(isoDate)) return isoDate || null;
  const [year, month, day] = isoDate.trim().split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const locale = language === 'ml' ? 'ml-IN' : 'en-IN';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(utcDate);
  } catch {
    return isoDate;
  }
}

const FOREIGN_CURRENCY_REGEX = /(\$|€|£|¥|AED|USD|EUR|GBP|SGD|AUD|CAD|SAR|QAR|KWD|OMR)/i;
const RUPEE_PREFIX_REGEX = /^(?:₹|rs\.?|inr)\s*/i;
const NUMERIC_AMOUNT_REGEX = /^([+-]?)\s*(\d[\d,]*(?:\.\d{1,2})?)\s*$/;

/**
 * Formats an extracted monetary amount in Indian rupee format (e.g. ₹1,350.00).
 * Keeps non-INR foreign currencies unchanged and returns null for missing values.
 */
export function formatRupeeAmount(rawValue) {
  if (typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;

  if (FOREIGN_CURRENCY_REGEX.test(trimmed)) {
    return trimmed;
  }

  const withoutPrefix = trimmed.replace(RUPEE_PREFIX_REGEX, '').trim();
  const match = NUMERIC_AMOUNT_REGEX.exec(withoutPrefix);
  if (!match) {
    return trimmed;
  }

  const sign = match[1] === '-' ? -1 : 1;
  const numericStr = match[2].replace(/,/g, '');
  const amount = Number(numericStr) * sign;
  if (!Number.isFinite(amount)) {
    return trimmed;
  }

  const hasDecimals = numericStr.includes('.') && !/\.00$/.test(numericStr);
  const preserveZeroDecimals = /\.00$/.test(numericStr);
  const minFraction = hasDecimals || preserveZeroDecimals ? 2 : 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: minFraction,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Client-side defense-in-depth redaction before copying or sharing text.
 */
export function redactSensitiveText(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[redacted]')
    .replace(/(?<!\d)\d(?:[\s-]?\d){11,}(?!\d)/g, '[redacted]')
    .replace(
      /(?<!\w)(?:\+\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)\d{3}[\s-]?\d{4}(?!\d)/g,
      '[redacted]'
    )
    .replace(/(?<!\d)[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, '[redacted]');
}

/**
 * Builds clean plain text for Copy / Share in the result's own language.
 * Strips ID, PAN, account, card, and phone numbers.
 */
export function buildShareText(result, t, language) {
  const lines = [];
  const docType = result.documentType
    ? redactSensitiveText(result.documentType)
    : t.notFound;
  const sender = result.sender ? redactSensitiveText(result.sender) : t.notFound;

  lines.push(`${t.sectionType}: ${docType}`);
  lines.push(`${t.sectionSender}: ${sender}`);

  if (result.warnings?.length > 0) {
    lines.push('');
    lines.push(`${t.sectionWarnings}:`);
    for (const warning of result.warnings) {
      lines.push(`- ${redactSensitiveText(warning)}`);
    }
  }

  lines.push('');
  lines.push(`${t.sectionSummary}:`);
  lines.push(
    result.summary ? redactSensitiveText(result.summary) : t.notFound
  );

  if (result.unclearParts?.length > 0) {
    lines.push(
      `${t.unclearInlineLabel} ${result.unclearParts
        .map((part) => redactSensitiveText(part))
        .join(', ')}`
    );
  }

  lines.push('');
  if (result.lastDate) {
    const statusText = formatLastDateBadge(
      getLastDateStatus(result.lastDate),
      t
    );
    const formattedDate = formatDisplayDate(result.lastDate, language);
    lines.push(
      `${t.sectionLastDate}: ${formattedDate}${statusText ? ` (${statusText})` : ''}`
    );
  } else {
    lines.push(`${t.sectionLastDate}: ${t.notFound}`);
  }

  const formattedAmount = formatRupeeAmount(result.amountPayable);
  lines.push(`${t.sectionAmount}: ${formattedAmount || t.notFound}`);

  lines.push('');
  lines.push(`${t.sectionActions}:`);
  if (result.actions?.length > 0) {
    for (const action of result.actions) {
      lines.push(`- ${redactSensitiveText(action)}`);
    }
  } else {
    lines.push(t.noActions);
  }

  lines.push('');
  lines.push(t.checkOriginalNote);

  return lines.join('\n');
}

/**
 * Builds speech narration containing ONLY the explanation text.
 * Does not include actions, dates, amounts, or headings.
 */
export function buildSpeechText(result) {
  if (!result || typeof result.summary !== 'string') return '';
  return redactSensitiveText(result.summary).trim();
}
