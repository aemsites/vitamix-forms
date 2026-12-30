import { describe, test, expect } from '@jest/globals';
import {
  FORMS, LOCALES, resolveForm, isPlausibleEmail, isValidPageUrl,
} from '../src/forms.js';

describe('forms registry', () => {
  test('lists the nine storefront forms', () => {
    expect(Object.keys(FORMS).sort()).toEqual([
      'consult-expert', 'contact-foundation', 'contact-us', 'media-contact', 'newsletter',
      'order-status', 'product-registration', 'sales-advice', 'wellness-program',
    ]);
    expect(LOCALES).toEqual(['us', 'ca', 'mx', 'vr']);
  });

  test.each(Object.keys(FORMS))('resolves %s in every locale', (name) => {
    LOCALES.forEach((locale) => {
      expect(resolveForm(`${locale}/en_us/${name}`)).toMatchObject({
        formId: `${locale}/en_us/${name}`, locale, language: 'en_us', name, config: FORMS[name],
      });
      expect(resolveForm(`stage/${locale}/fr_ca/${name}`)?.formId).toBe(`stage/${locale}/fr_ca/${name}`);
    });
  });

  test.each([undefined, null, 1, '', 'us/en_us', 'us/en_us/__proto__', 'us/en_us/constructor'])(
    'does not resolve %j',
    (formId) => {
      expect(resolveForm(formId)).toBeNull();
    },
  );

  test('the registry cannot be changed at runtime', () => {
    expect(Object.isFrozen(FORMS)).toBe(true);
  });
});

describe('isPlausibleEmail', () => {
  test.each(['a@b.co', 'x+y@example.com', ' a@b.co '])('accepts %j', (v) => {
    expect(isPlausibleEmail(v)).toBe(true);
  });
  test.each(['a@b', 'a b@c.d', '', null, `${'a'.repeat(243)}@example.com`])('rejects %j', (v) => {
    expect(isPlausibleEmail(v)).toBe(false);
  });
});

describe('isValidPageUrl', () => {
  test.each([
    ['https://www.vitamix.com/', true],
    ['https://vitamix.com/', true],
    ['https://a.aem.live/', true],
    ['http://localhost/', true],
    ['https://evilvitamix.com/', false],
    ['https://vitamix.com.example.com/', false],
    ['https://aem.live/', false],
    ['https://localhost.example.com/', false],
  ])('%s → %s', (url, expected) => {
    expect(isValidPageUrl(url)).toBe(expected);
  });
});
