/**
 * Registered business details shown in the site header and footer.
 * Edit here only: every page reads from this file.
 */
export const BUSINESS = {
  legalName: 'Simplified Learning', // name as on the GST registration
  brandName: 'Scholaris',
  wordmark: 'Scholaris™', // large line of the logo; legalName is the small line under it
  logoUrl: '/scholaris-logo.png',
  gstin: '07AOKPV9680B1ZF',
  // GST-registered address. Leave empty to hide the address line.
  address: '',
  phone: '+91 9599807150',
  whatsapp: '+91 9599807150',
  email: 'scholaris@thescholaris.com',
};

/** Digits only, for tel: and wa.me links. */
export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}
