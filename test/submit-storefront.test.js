import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import { LOCALES, STOREFRONT_PAYLOADS, newsletterConsentSentence } from './fixtures/storefront-payloads.js';

const mockPublishEvent = jest.fn();
const mockMakeContext = jest.fn();
const mockQueryOrder = jest.fn();
const mockCreateProductRegistration = jest.fn();
const mockProxyFetch = jest.fn();

jest.unstable_mockModule('../src/events.js', () => ({
  publishEvent: mockPublishEvent,
}));

jest.unstable_mockModule('../src/context.js', () => ({
  default: mockMakeContext,
}));

jest.unstable_mockModule('../src/ebs.js', () => ({
  queryOrder: mockQueryOrder,
  createProductRegistration: mockCreateProductRegistration,
}));

jest.unstable_mockModule('../src/proxy.js', () => ({
  proxyFetch: mockProxyFetch,
}));

const { main } = await import('../src/actions/submit/index.js');

const HOSTS = [
  // production: referer on www.vitamix.com
  { host: 'www.vitamix.com', referer: 'https://www.vitamix.com/', stage: false },
  // preview: posts through the aem.network endpoint, stage prefix added
  { host: 'main--vitamix--aemsites.aem.page', referer: 'https://main--vitamix--aemsites.aem.page/', stage: true },
];

/**
 * Context for a payload, round-tripped through JSON as the browser sends it.
 * @param {Record<string, unknown>} payload
 * @param {string} referer
 */
function makeCtx(payload, referer) {
  return {
    env: {
      ORG: 'test-org',
      SITE: 'test-site',
      EBS_BASE_URL: 'https://ebs.example.com',
      EBS_API_KEY: 'key',
      EBS_BASE_URL_STAGE: 'https://ebs-stage.example.com',
      EBS_API_KEY_STAGE: 'stage-key',
      EBS_JSON_BASE_URL: 'https://newsletter.example.com/prod',
      EBS_JSON_API_KEY: 'nl-key',
      EBS_JSON_BASE_URL_STAGE: 'https://newsletter.example.com/stage',
      EBS_JSON_API_KEY_STAGE: 'nl-stage-key',
    },
    log: { info: jest.fn(), debug: jest.fn(), warn: jest.fn(), error: jest.fn() },
    data: JSON.parse(JSON.stringify(payload)),
    info: {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7', referer },
      path: '/submit',
    },
    events: { apiKey: 'key', token: 'token', orgId: 'org', providerId: 'provider' },
  };
}

const CONTACT_FORMS = {
  contactUs: 'contact-us',
  contactFoundation: 'contact-foundation',
  mediaContact: 'media-contact',
  salesAdvice: 'sales-advice',
  consultExpert: 'consult-expert',
  wellnessProgram: 'wellness-program',
};

const NEWSLETTER = {
  newsletterFooter: STOREFRONT_PAYLOADS.newsletterFooter,
  newsletterCheckout: STOREFRONT_PAYLOADS.newsletterCheckout,
  newsletterAccount: STOREFRONT_PAYLOADS.newsletterAccount,
  newsletterConsentSentence,
};

const cases = (names) => LOCALES.flatMap(([locale, language]) => HOSTS.flatMap(
  ({ host, referer, stage }) => names.map((name) => [name, locale, language, host, referer, stage]),
));

describe('storefront payloads are accepted', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPublishEvent.mockResolvedValue({ ok: true });
    mockCreateProductRegistration.mockResolvedValue({
      status: 200,
      body: { RegistrationResponse: { '@_Succeeded': 'true', '@_Outcome': 'Success', '@_Id': 'reg-1' } },
    });
    mockQueryOrder.mockResolvedValue({
      status: 200,
      body: { Response: { '@_Succeeded': 'true', '@_Outcome': 'Success', Order: { '@_Key': 'om2101481269' } } },
    });
    mockProxyFetch.mockResolvedValue({ status: 200, json: jest.fn().mockResolvedValue({}) });
  });

  test.each(cases(Object.keys(CONTACT_FORMS)))(
    '%s %s/%s on %s',
    async (name, locale, language, host, referer, stage) => {
      const payload = STOREFRONT_PAYLOADS[name](locale, language, host);
      mockMakeContext.mockResolvedValue(makeCtx(payload, referer));

      const result = await main({});

      expect(result.error).toBeUndefined();
      expect(result.statusCode).toBe(201);
      const formId = `${stage ? 'stage/' : ''}${locale}/${language}/${CONTACT_FORMS[name]}`;
      expect(result.body).toEqual({ formId });
      expect(mockPublishEvent).toHaveBeenCalledTimes(1);
      const [, type, event] = mockPublishEvent.mock.calls[0];
      expect(type).toBe('form.submitted');
      expect(event.formId).toBe(formId);
      // every submitted field is kept as sent, pageUrl included
      const fields = { ...payload };
      delete fields.formId;
      expect(event.data).toEqual({ ...fields, timestamp: expect.any(String), IP: '203.0.113.7' });
    },
  );

  test.each(cases(['productRegistration']))(
    '%s %s/%s on %s',
    async (name, locale, language, host, referer) => {
      const payload = STOREFRONT_PAYLOADS[name](locale, language, host);
      mockMakeContext.mockResolvedValue(makeCtx(payload, referer));

      const result = await main({});

      expect(result.error).toBeUndefined();
      expect(result.statusCode).toBe(200);
      expect(mockCreateProductRegistration).toHaveBeenCalledTimes(1);
      const [, data] = mockCreateProductRegistration.mock.calls[0];
      expect(data.country).toBe(locale.toUpperCase());
      expect(data.pageUrl).toBe(payload.pageUrl);
      // marketing opt-in subscribes to the newsletter
      expect(mockProxyFetch).toHaveBeenCalledTimes(1);
      expect(mockPublishEvent).not.toHaveBeenCalled();
    },
  );

  test.each(cases(['orderStatus']))(
    '%s %s/%s on %s',
    async (name, locale, language, host, referer) => {
      mockMakeContext.mockResolvedValue(makeCtx(STOREFRONT_PAYLOADS[name](locale, language, host), referer));

      const result = await main({});

      expect(result.error).toBeUndefined();
      expect(result.statusCode).toBe(200);
      expect(mockQueryOrder).toHaveBeenCalledWith(expect.anything(), 'om2101481269', expect.anything());
    },
  );

  test.each(cases(Object.keys(NEWSLETTER)))(
    '%s %s/%s on %s',
    async (name, locale, language, host, referer, stage) => {
      mockMakeContext.mockResolvedValue(makeCtx(NEWSLETTER[name](locale, language, host), referer));

      const result = await main({});

      expect(result.error).toBeUndefined();
      expect(result.statusCode).toBe(200);
      expect(mockProxyFetch).toHaveBeenCalledTimes(1);
      const [, url] = mockProxyFetch.mock.calls[0];
      expect(url).toBe(`https://newsletter.example.com/${stage ? 'stage' : 'prod'}/VITNewsletterSignUp`);
    },
  );
});
