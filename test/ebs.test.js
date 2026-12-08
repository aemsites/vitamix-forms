import { jest, describe, test, expect, beforeEach } from '@jest/globals';

const mockProxyFetch = jest.fn();

jest.unstable_mockModule('../src/proxy.js', () => ({
  proxyFetch: mockProxyFetch,
}));

const { createProductRegistration } = await import('../src/ebs.js');

const ctx = { log: { info: jest.fn(), error: jest.fn() } };
const opts = { baseUrl: 'https://ebs.example.com', apiKey: 'key' };

const data = {
  purchasedFrom: 'Amazon',
  purchasedOn: '2026-01-15T00:00:00.000Z',
  address: '123 Main St',
  city: 'Cleveland',
  province: 'OH',
  postalCode: '44101',
  country: 'US',
  phone: '2165551212',
  email: 'jane@example.com',
  firstName: 'Jane',
  lastName: 'Doe',
  serialNumber: '067881201029626223',
};

function sentXml() {
  const [, , init] = mockProxyFetch.mock.calls[0];
  return decodeURIComponent(init.body);
}

describe('createProductRegistration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockProxyFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<RegistrationResponse Succeeded="true" Outcome="Success"/>',
    });
  });

  test('posts to the registration endpoint', async () => {
    await createProductRegistration(ctx, data, opts);
    const [, url] = mockProxyFetch.mock.calls[0];
    expect(url).toBe('https://ebs.example.com/VITOTCProdRegistration');
  });

  test('sends the fixed FormCode', async () => {
    await createProductRegistration(ctx, data, opts);
    expect(sentXml()).toContain('<prod:Registration FormCode="GoodData" ');
  });

  test('ignores client-supplied formCode and formId', async () => {
    await createProductRegistration(ctx, { ...data, formCode: 'other', formId: 'us/en_us/product-registration' }, opts);
    const xml = sentXml();
    expect(xml).toContain('FormCode="GoodData"');
    expect(xml).not.toContain('other');
    expect(xml).not.toContain('product-registration');
  });
});
