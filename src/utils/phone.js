export const COUNTRY_CODES = [
  { code: '+91', iso: 'IN', label: 'India (+91)', minDigits: 10, maxDigits: 10 },
  { code: '+1', iso: 'US', label: 'USA / Canada (+1)', minDigits: 10, maxDigits: 10 },
  { code: '+44', iso: 'GB', label: 'UK (+44)', minDigits: 10, maxDigits: 10 },
  { code: '+971', iso: 'AE', label: 'UAE (+971)', minDigits: 9, maxDigits: 9 },
  { code: '+65', iso: 'SG', label: 'Singapore (+65)', minDigits: 8, maxDigits: 8 },
  { code: '+61', iso: 'AU', label: 'Australia (+61)', minDigits: 9, maxDigits: 9 },
  { code: '+977', iso: 'NP', label: 'Nepal (+977)', minDigits: 10, maxDigits: 10 },
  { code: '+975', iso: 'BT', label: 'Bhutan (+975)', minDigits: 8, maxDigits: 8 },
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formats and validates a local phone number + country code into strict E.164 format.
 * Returns { valid: boolean, e164: string, error: string }.
 */
export function normalizeToE164(countryCode, rawNumber) {
  const cleanCode = String(countryCode || '+91').startsWith('+')
    ? String(countryCode || '+91')
    : `+${String(countryCode).replace(/\D/g, '')}`;
  const codeDigits = cleanCode.replace(/\D/g, '');
  let national = String(rawNumber || '').replace(/\D/g, '');

  // Strip leading trunk zero if typed (e.g., 09876543210 -> 9876543210)
  if (national.length > 10 && national.startsWith('0')) {
    national = national.replace(/^0+/, '');
  }
  // If user pasted full E.164 starting with the same country code, strip duplicate prefix
  if (national.length > 10 && national.startsWith(codeDigits)) {
    national = national.slice(codeDigits.length);
  }

  const rule = COUNTRY_CODES.find((c) => c.code === cleanCode);
  const min = rule?.minDigits ?? 7;
  const max = rule?.maxDigits ?? Math.max(7, 15 - codeDigits.length);

  if (!national) {
    return { valid: false, e164: '', error: 'Please enter your mobile number.' };
  }
  if (national.length < min || national.length > max) {
    const expected = min === max ? `${min} digits` : `${min}–${max} digits`;
    return {
      valid: false,
      e164: '',
      error: `Please enter a valid ${expected} mobile number for ${rule?.label || cleanCode}.`,
    };
  }

  const totalDigits = codeDigits.length + national.length;
  if (totalDigits < 8 || totalDigits > 15) {
    return {
      valid: false,
      e164: '',
      error: 'Please enter a valid international mobile number.',
    };
  }

  return { valid: true, e164: `+${codeDigits}${national}`, error: '' };
}

export function formatPhoneDisplay(e164) {
  if (!e164) return '';
  const clean = e164.startsWith('+') ? e164 : `+${e164}`;
  if (clean.startsWith('+91') && clean.length === 13) {
    return `+91 ${clean.slice(3, 8)} ${clean.slice(8)}`;
  }
  return clean;
}
