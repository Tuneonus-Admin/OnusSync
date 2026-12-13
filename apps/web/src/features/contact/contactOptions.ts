import { serviceNav } from '@/features/services/content/serviceNav';

// Choices for the contact form. The label is what gets saved with the lead.
export const serviceOptions: string[] = [...serviceNav.map((s) => s.shortName), 'Something else'];

export const foundUsOptions: string[] = [
  'Google search',
  'AI assistant (ChatGPT, Gemini and similar)',
  'Social media',
  'Friend or referral',
  'App store',
  'Other',
];

// Where the form was sent from, saved as the lead's source.
export type FormSource = 'contact-page' | 'contact-modal' | 'home-form' | 'service-page' | 'industry-page';
