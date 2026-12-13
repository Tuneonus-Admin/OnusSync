export interface ContactValues {
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  service: string;
  foundUs: string; // optional
  message: string;
  website: string; // honeypot, must stay empty
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export const emptyValues: ContactValues = {
  name: '',
  email: '',
  countryCode: '+91',
  phone: '',
  service: '',
  foundUs: '',
  message: '',
  website: '',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validate(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (v.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL.test(v.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!v.countryCode) errors.countryCode = 'Please choose a country code.';
  const digits = v.phone.replace(/[\s()-]/g, '');
  if (!digits) errors.phone = 'Phone number is required.';
  else if (!/^\d{6,14}$/.test(digits)) errors.phone = 'Please enter a valid phone number.';
  if (!v.service) errors.service = 'Please choose a service.';
  if (v.message.trim().length < 10) errors.message = 'Please tell us a little more (at least 10 characters).';
  return errors;
}
