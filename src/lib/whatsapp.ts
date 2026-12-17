export const BUSINESS_NAME = 'ANANTHA DEVELOPERS & REALTY';
export const BUSINESS_LOCATION = 'Nustulapur Village, Timmapur Mandal, Karimnagar, Telangana';
export const BUSINESS_SITE_OFFICE_ADDRESS =
  'Ramakrishna Colony (Beside Angarika Township), Nustulapur Village, Timmapur Mandal, Karimnagar, Telangana';
export const BUSINESS_CORPORATE_OFFICE_ADDRESS =
  'Plot No. 38, C Lane No. 10, MLA Colony, Banjara Hills, Hyderabad, Telangana';
export const BUSINESS_OFFICE_ADDRESS = BUSINESS_SITE_OFFICE_ADDRESS;
export const GOOGLE_MAPS_LOCATION_URL =
  'https://www.google.com/maps/search/?api=1&query=Nustulapur+Village+Timmapur+Mandal+Karimnagar+Telangana';
export const BUSINESS_EMAIL = 'ananthadevelopers04@gmail.com';
export const BUSINESS_DOMAIN = 'www.ananthadevelopers.com';
export const WHATSAPP_DIGITS = '919959556776';
export const DISPLAY_PHONE = '+91 99595 56776';
export const TEL_LINK = 'tel:+919959556776';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppReplyUrl(rawPhone: string, message: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
}

export function formatIndianDateTime(date: Date | null | undefined): string {
  if (!date) return 'Just now';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

export function parseNumericPrice(priceLabel: string): number {
  const cleaned = priceLabel.toLowerCase().replace(/,/g, '').trim();
  const numMatch = cleaned.match(/[\d.]+/);
  if (!numMatch) return 0;
  const base = parseFloat(numMatch[0]);
  if (Number.isNaN(base)) return 0;
  if (cleaned.includes('cr')) return Math.round(base * 10000000);
  if (cleaned.includes('lakh') || cleaned.includes('lac')) return Math.round(base * 100000);
  return Math.round(base);
}
