/**
 * Payloads as the storefront sends them to `forms/submit`, one builder per caller.
 *
 * Each builder mirrors the caller's code: `Object.fromEntries(new FormData(form))`
 * in DOM order (unchecked radios and checkboxes are absent, empty optional inputs
 * are ''), then `pageUrl` and `formId`. Fields a caller sets to `undefined` are
 * left out, as `JSON.stringify` drops them. Values are example data.
 *
 * Sources (storefront repo):
 * - contactUs:            widgets/forms/contact-us.js + contact-us.html
 * - contactFoundation:    widgets/forms/contact-foundation.js + contact-foundation.html
 * - mediaContact:         widgets/forms/media-contact.js + media-contact.html
 * - salesAdvice:          widgets/forms/sales-advice.js + sales-advice.html
 * - consultExpert:        widgets/forms/consult-expert.js + consult-expert.html
 * - wellnessProgram:      widgets/forms/wellness-program.js + wellness-program.html
 * - productRegistration:  widgets/forms/product-registration.js (buildRegistrationPayload)
 *                         + product-registration.html
 * - orderStatus:          widgets/forms/order-status-lookup.js (performOrderStatusLookup)
 * - newsletterFooter:     blocks/form/form.js (enableFooterSignUp)
 * - newsletterCheckout:   blocks/checkout/checkout-order.js (subscribeNewsletter)
 * - newsletterAccount:    widgets/account/account.js (submitCommunicationsPreference)
 *
 * The locale and language come from the page path (getLocaleAndLanguage in
 * scripts/scripts.js).
 */

/** Locale / language pairs the storefront serves. */
export const LOCALES = [
  ['us', 'en_us'],
  ['ca', 'en_us'],
  ['ca', 'fr_ca'],
  ['mx', 'es_mx'],
  ['mx', 'en_us'],
  ['vr', 'en_us'],
];

const SMS_CONSENT = 'By checking this box, I am opting in to receive promotional SMS'
  + ' messages from Vitamix. Message frequency varies. Text HELP for help. Text STOP to'
  + ' end. Msg & data rates may apply. By leaving this box unchecked, I will not be'
  + ' opting in for SMS messages at this time.';

const page = (locale, language, path, host = 'www.vitamix.com') => `https://${host}/${locale}/${language}${path}`;

/** @typedef {(locale: string, language: string, host?: string) => Record<string, unknown>} PayloadBuilder */

/** @type {Record<string, PayloadBuilder>} */
export const STOREFRONT_PAYLOADS = {
  // reason "warranty-registration": serial fields shown, order number hidden ('' after reset)
  contactUs: (locale, language, host) => ({
    firstName: 'Zoë',
    lastName: "O'Brien-Lefèvre",
    email: 'zoe.obrien+contact@example.com',
    typeOfRequest: 'domestic',
    reasonForCommunication: 'warranty-registration',
    orderNumber: '',
    phoneNumber: '2165551212',
    contactPreference: 'telephone',
    serialNumber: '067881201029626223',
    additionalComments: 'Le couvercle est fissuré.\nMerci de me rappeler après 17 h.',
    pageUrl: page(locale, language, '/customer-service/contact-us?utm_source=email&utm_medium=newsletter', host),
    formId: `${locale}/${language}/contact-us`,
  }),

  // optional message left empty
  contactFoundation: (locale, language, host) => ({
    firstName: 'José',
    lastName: 'Núñez',
    title: 'Directora',
    organization: 'Fundación Ejemplo',
    email: 'jose@example.org',
    focusArea: 'first-2000-days',
    message: '',
    pageUrl: page(locale, language, '/corporate-information/foundation/contact', host),
    formId: `${locale}/${language}/contact-foundation`,
  }),

  mediaContact: (locale, language, host) => ({
    businessLine: 'commercial',
    publicationCompany: '',
    firstName: '李',
    lastName: '王',
    email: 'press@example.com',
    phone: '+1 (216) 555-1212',
    reasonForContact: 'media-request',
    additionalComments: '',
    pageUrl: page(locale, language, '/corporate-information/media-center/media-request', host),
    formId: `${locale}/${language}/media-contact`,
  }),

  // marketing checkbox ticked: value "yes"
  salesAdvice: (locale, language, host) => ({
    firstName: 'Anaïs',
    lastName: 'Côté',
    professionalTitle: 'Chef de cuisine',
    email: 'anais@example.ca',
    phoneNumber: '5145551212',
    businessName: 'Café Exemple',
    typeOfBusiness: 'specialty-coffee-beverage-bar',
    numberOfLocations: '1-5',
    state: 'QC',
    zipCode: 'H2X 1Y4',
    country: 'Canada',
    reasonForExpert: 'pricing-quote',
    marketingOptIn: 'yes',
    pageUrl: page(locale, language, '/commercial/sales-advice', host),
    formId: `${locale}/${language}/sales-advice`,
  }),

  // email input is named emailAddress; optional fields left empty
  consultExpert: (locale, language, host) => ({
    firstName: 'Mónica',
    lastName: 'García',
    businessName: 'Restaurante Ejemplo',
    businessAddressLine1: 'Av. Reforma 123',
    businessAddressLine2: '',
    city: 'Ciudad de México',
    state: 'CMX',
    zipCode: '06600',
    country: 'México',
    emailAddress: 'monica@example.mx',
    phoneNumber: '5555551212',
    typeOfBusiness: 'casual-bar-dining',
    numberOfLocations: '6-10',
    howMayWeHelp: '',
    pageUrl: page(locale, language, '/commercial/consult-expert', host),
    formId: `${locale}/${language}/consult-expert`,
  }),

  // email input is named emailAddress
  wellnessProgram: (locale, language, host) => ({
    firstName: 'Ana',
    lastName: 'Silva',
    companyName: 'Example Corp',
    jobTitle: 'HR Manager',
    phoneNumber: '2165551212',
    emailAddress: 'ana.silva@example.com',
    otherRemarks: '',
    pageUrl: page(locale, language, '/wellness-program', host),
    formId: `${locale}/${language}/wellness-program`,
  }),

  // all boxes ticked (value "yes"); mobile mirrors phone; leadSource from getLeadSource
  productRegistration: (locale, language, host) => ({
    serialNumber: '067881201029626223',
    planToUse: 'at-home',
    purchasedFrom: 'amazon',
    purchasedOn: '2026-01-15',
    firstName: 'Hélène',
    lastName: 'Dubé',
    address: '123 Rue Principale',
    addressLine2: '',
    city: 'Montréal',
    province: 'QC',
    postalCode: 'H2X 1Y4',
    phone: '5145551212',
    smsOptIn: 'yes',
    email: 'helene@example.ca',
    marketingOptIn: 'yes',
    acceptTerms: 'yes',
    mobile: '5145551212',
    formId: `${locale}/${language}/product-registration`,
    pageUrl: page(locale, language, '/customer-service/product-registration', host),
    leadSource: locale === 'us' ? 'sub-emsms-reg-us' : `sub-em-reg-${locale}`,
  }),

  orderStatus: (locale, language, host) => ({
    orderNumber: 'om2101481269',
    formId: `${locale}/${language}/order-status`,
    pageUrl: page(locale, language, '/order-status', host),
  }),

  // footer / popup sign-up: `mobile` absent when the form has no mobile input
  // (undefined, dropped by JSON), smsOptIn is Boolean(optIn)
  newsletterFooter: (locale, language, host) => ({
    formId: `${locale}/${language}/newsletter`,
    pageUrl: page(locale, language, '/', host),
    email: 'reader@example.com',
    smsOptIn: false,
    emailOptIn: true,
    leadSource: `sub-em-footer-${locale}`,
  }),

  // checkout opt-in: names may be '', no pageUrl
  newsletterCheckout: (locale, language) => ({
    formId: `${locale}/${language}/newsletter`,
    email: 'buyer@example.com',
    emailOptIn: true,
    firstName: '',
    lastName: 'Æsir',
    country: locale,
    leadSource: `sub-em-cart-${locale}`,
  }),

  // account communication preferences
  newsletterAccount: (locale, language, host) => ({
    formId: `${locale}/${language}/newsletter`,
    pageUrl: page(locale, language, '/account', host),
    email: 'member@example.com',
    mobile: '',
    smsOptIn: false,
    emailOptIn: false,
    leadSource: `sub-em-acc-${locale}`,
  }),
};

/**
 * Newsletter sign-up where the SMS checkbox's value is its whole consent sentence
 * (a checkbox posts its `value` attribute; see isOptedIn in the submit action).
 * @type {PayloadBuilder}
 */
export const newsletterConsentSentence = (locale, language, host) => ({
  formId: `${locale}/${language}/newsletter`,
  pageUrl: page(locale, language, '/', host),
  email: 'reader@example.com',
  mobile: '2165551212',
  smsOptIn: SMS_CONSENT,
  emailOptIn: true,
  leadSource: `sub-emsms-modal-${locale}`,
});
