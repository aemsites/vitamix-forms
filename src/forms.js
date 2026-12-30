/**
 * Form registry and payload checks for `forms/submit`.
 *
 * The rule behind every check: reject what can't come from a storefront form,
 * and stay lenient about everything else. Losing a real submission is worse
 * than saving a bad one, so only a few fields are required and unknown fields
 * within the limits are kept.
 *
 * Adding a form: add one entry to `FORMS`, then create its folder under
 * `/incoming/{locale}/{language}/{form}` (the processor writes submissions for
 * a known form with no folder to `/incoming/deadletter/`).
 */

/**
 * Known forms, keyed by the last segment of the formId.
 *
 * - `contact`: saved to a sheet (and emailed when configured). Requires a
 *   non-blank `firstName` and `lastName` and a plausible email in `emailField`
 *   (either `email` or `emailAddress` is accepted, so renaming the input on the
 *   storefront doesn't lose submissions).
 * - `newsletter`, `product-registration`, `order-status`: have their own
 *   handlers and checks in the submit action.
 *
 * @type {Readonly<Record<string, Readonly<{ type: 'contact' | 'newsletter' | 'product-registration' | 'order-status', emailField?: 'email' | 'emailAddress' }>>>}
 */
export const FORMS = Object.freeze({
  'contact-us': { type: 'contact', emailField: 'email' },
  'contact-foundation': { type: 'contact', emailField: 'email' },
  'media-contact': { type: 'contact', emailField: 'email' },
  'sales-advice': { type: 'contact', emailField: 'email' },
  'consult-expert': { type: 'contact', emailField: 'emailAddress' },
  'wellness-program': { type: 'contact', emailField: 'emailAddress' },
  newsletter: { type: 'newsletter' },
  'product-registration': { type: 'product-registration' },
  'order-status': { type: 'order-status' },
});

/** Locales the storefront serves (first path segment). */
export const LOCALES = Object.freeze(['us', 'ca', 'mx', 'vr']);

/** Language segment, e.g. `en_us`, `fr_ca`, `es_mx`. */
const LANGUAGE_PATTERN = /^[a-z]{2}_[a-z]{2}$/;

/** Field names: letters, digits, `_`, `.` and `-`. */
const FIELD_NAME_PATTERN = /^[\w.-]{1,64}$/;

export const MAX_FIELDS = 60;
export const MAX_VALUE_LENGTH = 10_000;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_PAGE_URL_LENGTH = 2_048;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Hosts whose pages may be stored as `pageUrl` (the host itself or a subdomain). */
const PAGE_URL_DOMAINS = Object.freeze(['vitamix.com']);
/** Hosts whose subdomains may be stored as `pageUrl`. */
const PAGE_URL_SUBDOMAIN_OF = Object.freeze(['aem.page', 'aem.live', 'aem.network']);

/**
 * @typedef {Object} ResolvedForm
 * @property {string} formId normalized formId (lowercase, `stage/` kept if sent)
 * @property {string} locale
 * @property {string} language
 * @property {string} name form name, a key of `FORMS`
 * @property {typeof FORMS[keyof typeof FORMS]} config
 */

/**
 * Resolve a formId against the registry.
 * Expects `[stage/]{locale}/{language}/{form}`, ignoring case and surrounding whitespace.
 * @param {string} formId
 * @returns {ResolvedForm|null} null when the form is unknown
 */
export function resolveForm(formId) {
  if (typeof formId !== 'string') return null;
  const normalized = formId.trim().toLowerCase();
  const segments = normalized.split('/');
  if (segments[0] === 'stage') segments.shift();
  if (segments.length !== 3) return null;
  const [locale, language, name] = segments;
  if (!LOCALES.includes(locale)) return null;
  if (!LANGUAGE_PATTERN.test(language)) return null;
  if (!Object.hasOwn(FORMS, name)) return null;
  return { formId: normalized, locale, language, name, config: FORMS[name] };
}

/**
 * Checks that apply to every form: field count, field names, value types and lengths.
 * Messages name the field, never its value.
 * @param {Record<string, unknown>} fields submitted fields (without formId)
 * @returns {string|undefined} error message if invalid
 */
export function validateFields(fields) {
  const entries = Object.entries(fields);
  if (entries.length > MAX_FIELDS) {
    return 'too many fields';
  }
  for (const [name] of entries) {
    if (!FIELD_NAME_PATTERN.test(name)) {
      // the name itself is untrusted, so it isn't echoed
      return 'invalid field name';
    }
  }
  for (const [name, value] of entries) {
    if (value !== null && typeof value === 'object') {
      return 'payload contains nested data';
    }
    if (value !== null && !['string', 'number', 'boolean'].includes(typeof value)) {
      return `invalid ${name}`;
    }
    if (typeof value === 'string' && value.length > MAX_VALUE_LENGTH) {
      return `${name} is too long`;
    }
  }
  return undefined;
}

/**
 * @param {unknown} value
 * @returns {boolean} true for a non-blank string
 */
function isNonBlank(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Loose email check: something@domain.tld, at most 254 characters.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isPlausibleEmail(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(trimmed);
}

/**
 * Checks for contact-type forms. Requires nothing beyond name and email, even
 * fields the storefront marks as required, so the form can change without
 * breaking submissions.
 * @param {ResolvedForm} form
 * @param {Record<string, unknown>} fields
 * @returns {string|undefined} error message if invalid
 */
export function validateContactFields(form, fields) {
  if (!isNonBlank(fields.firstName)) {
    return 'missing or invalid firstName';
  }
  if (!isNonBlank(fields.lastName)) {
    return 'missing or invalid lastName';
  }
  const preferred = form.config.emailField ?? 'email';
  const other = preferred === 'email' ? 'emailAddress' : 'email';
  const sent = [preferred, other].filter((key) => Object.hasOwn(fields, key));
  if (!sent.some((key) => isPlausibleEmail(fields[key]))) {
    // name the input the form actually has, so the storefront can mark it
    const field = sent.length === 1 ? sent[0] : preferred;
    return `missing or invalid ${field}`;
  }
  return undefined;
}

/**
 * Whether a hostname is one we serve pages from.
 * @param {string} hostname lowercase hostname, as parsed by URL
 * @returns {boolean}
 */
function isKnownPageHost(hostname) {
  if (hostname === 'localhost') return true;
  if (PAGE_URL_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) return true;
  return PAGE_URL_SUBDOMAIN_OF.some((d) => hostname.endsWith(`.${d}`));
}

/**
 * Whether `pageUrl` is an http(s) URL on a site we use.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidPageUrl(value) {
  if (typeof value !== 'string' || value.length > MAX_PAGE_URL_LENGTH) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  return isKnownPageHost(url.hostname);
}

/**
 * Clear `pageUrl` (in place) when it isn't a URL on a site we use.
 * The submission is still accepted.
 * @param {Record<string, unknown>} fields
 * @returns {boolean} true when the value was cleared
 */
export function sanitizePageUrl(fields) {
  if (!Object.hasOwn(fields, 'pageUrl') || fields.pageUrl === '' || isValidPageUrl(fields.pageUrl)) {
    return false;
  }
  fields.pageUrl = '';
  return true;
}
