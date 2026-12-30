/**
 * `forms/submit` with the real `src/context.js`: Runtime merges the package
 * inputs and its own `__ow_*` params with the submitted fields, and the checks
 * must only ever see the fields.
 */
import { readFile } from 'node:fs/promises';
import {
  jest, describe, test, expect, beforeEach,
} from '@jest/globals';

const mockPublishEvent = jest.fn();

jest.unstable_mockModule('../src/auth.js', () => ({ getAccessToken: async () => 'token' }));
jest.unstable_mockModule('../src/events.js', () => ({ publishEvent: mockPublishEvent }));
jest.unstable_mockModule('../src/ebs.js', () => ({ queryOrder: jest.fn(), createProductRegistration: jest.fn() }));
jest.unstable_mockModule('../src/proxy.js', () => ({ proxyFetch: jest.fn() }));

const { main } = await import('../src/actions/submit/index.js');

/** Names of the inputs the `forms` package passes to its actions. */
async function formsPackageInputs() {
  const config = await readFile(new URL('../app.config.yaml', import.meta.url), 'utf8');
  const block = config.match(/\n {6}forms:\n[\s\S]*?\n {8}inputs:\n([\s\S]*?)\n {8}\S/)[1];
  return [...block.matchAll(/^ {10}(\w+):/gm)].map(([, name]) => name);
}

const FIELDS = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  additionalComments: 'Hello',
};

describe('submit with Runtime params', () => {
  let runtimeParams;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPublishEvent.mockResolvedValue({ ok: true });
    const inputs = await formsPackageInputs();
    runtimeParams = {
      // objects, so an input that isn't stripped fails the nested-data check
      ...Object.fromEntries(inputs.map((name) => [name, { input: name }])),
      LOG_LEVEL: 'error',
      __ow_method: 'post',
      __ow_headers: {
        'content-type': 'application/json',
        referer: 'https://www.vitamix.com/us/en_us/customer-service/contact-us',
        'x-forwarded-for': '192.0.2.1',
      },
      __ow_path: '',
    };
  });

  test('reads the package inputs from app.config.yaml', async () => {
    expect(await formsPackageInputs()).toEqual(expect.arrayContaining(['ORG', 'AIO_CLIENTID', 'EBS_BASE_URL']));
  });

  test.each([
    ['flat', { ...FIELDS }],
    ['nested', { data: { ...FIELDS } }],
  ])('accepts a %s submission and publishes only its fields', async (_, submitted) => {
    const result = await main({ ...runtimeParams, formId: 'us/en_us/contact-us', ...submitted });

    expect(result.statusCode).toBe(201);
    expect(mockPublishEvent).toHaveBeenCalledTimes(1);
    const [, type, event] = mockPublishEvent.mock.calls[0];
    expect(type).toBe('form.submitted');
    expect(event).toEqual({
      formId: 'us/en_us/contact-us',
      data: { ...FIELDS, IP: '192.0.2.1', timestamp: expect.any(String) },
    });
  });
});
