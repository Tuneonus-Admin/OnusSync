import type { ServiceFaq } from '@/features/services/content/services';

export type IndustryPoint = { title: string; text: string };

export type IndustryPage = {
  slug: string;
  name: string;
  shortName: string;
  title: string;
  description: string;
  eyebrow: string;
  hero: string;
  /** Slug of the TuneOnus app shown as proof on this page. */
  product: string;
  productNote: string;
  challenges: IndustryPoint[];
  solutions: IndustryPoint[];
  aiUses: string[];
  technologies: string[];
  services: string[];
  faqs: ServiceFaq[];
};

export const industryPages: IndustryPage[] = [
  {
    slug: 'fintech',
    name: 'Fintech App Development',
    shortName: 'Fintech',
    title: 'Fintech and Personal Finance App Development',
    description: 'TuneOnus builds personal finance, budgeting and money-tracking apps with AI insights, privacy-first data handling and clear, simple screens.',
    eyebrow: 'Finance and money apps',
    hero: 'Money apps that people trust, understand and open every day.',
    product: 'paisiq',
    productNote: 'PaisiQ is our own expense and budget tracker on Google Play. It keeps records on the device, supports many currencies and exports to PDF, CSV and JSON. We bring the same habits to client work: careful data handling, fast entry and reports people can read.',
    challenges: [
      { title: 'Trust comes first', text: 'Users share sensitive numbers only when they know where the data lives and who can see it.' },
      { title: 'Entry must be quick', text: 'If adding an expense takes more than a few taps, people stop tracking within a week.' },
      { title: 'Reports must be clear', text: 'Raw tables do not help. People want to see where money went and what to change.' },
      { title: 'Rules keep changing', text: 'Payment flows, consent and data rules need a design that can change without a rewrite.' },
    ],
    solutions: [
      { title: 'Privacy-first design', text: 'Local-first storage where it fits, least-privilege access and plain-language privacy screens.' },
      { title: 'Fast capture', text: 'Short forms, smart defaults, categories and reminders that keep tracking a habit.' },
      { title: 'AI insights', text: 'Spending summaries, category suggestions and budget alerts written in plain words.' },
      { title: 'Clean architecture', text: 'Modular code and APIs so new rules, currencies and features can be added safely.' },
    ],
    aiUses: ['Automatic expense categorisation', 'Monthly spending summaries in plain language', 'Budget overrun alerts', 'Receipt and SMS text extraction', 'Chat assistant for "where did my money go?" questions', 'Anomaly hints for unusual spending'],
    technologies: ['Android', 'React Native', 'TypeScript', 'Node.js', 'PostgreSQL', 'Python', 'LLM APIs'],
    services: ['ai-development', 'mobile-development', 'backend-api-development'],
    faqs: [
      { question: 'Can TuneOnus build a personal finance or budgeting app?', answer: 'Yes. We built PaisiQ, our own expense and budget tracker, and can build similar apps for Android, iOS and the web, scoped to your users and data needs.' },
      { question: 'How do you handle sensitive financial data?', answer: 'We keep data on the device where possible, collect only what the feature needs, protect data in transit and at rest, and explain storage clearly to users.' },
      { question: 'Can AI features be added to an existing finance app?', answer: 'Yes. Categorisation, summaries, alerts and assistants can be added to an existing app after we review its data, architecture and privacy needs.' },
    ],
  },
  {
    slug: 'health-fitness',
    name: 'Health and Fitness App Development',
    shortName: 'Health & Fitness',
    title: 'Health and Fitness App Development with AI Coaching',
    description: 'TuneOnus builds fitness, workout and nutrition apps with AI coaching, progress tracking and simple logging that keeps users coming back.',
    eyebrow: 'Fitness and wellness apps',
    hero: 'Fitness apps with an AI coach that keeps people moving.',
    product: 'fitonus',
    productNote: 'FitOnus is our own fitness app with a Gemini-powered AI coach, workout and meal logging, barcode scanning, voice input and body progress tracking. Client projects get the same practical AI and logging patterns.',
    challenges: [
      { title: 'People drop off fast', text: 'Most fitness apps lose users in the first weeks when logging feels like work.' },
      { title: 'Generic plans do not stick', text: 'Users expect advice that fits their goal, level and schedule, not a fixed template.' },
      { title: 'Food logging is slow', text: 'Typing every meal by hand is the main reason nutrition tracking stops.' },
      { title: 'Progress is hard to see', text: 'Without clear charts and milestones, users do not notice they are improving.' },
    ],
    solutions: [
      { title: 'AI coach', text: 'A coach that answers questions, suggests next workouts and keeps a friendly tone, with safe limits.' },
      { title: 'Quick logging', text: 'Barcode scan, photo and voice input so a meal or set takes seconds to log.' },
      { title: 'Progress views', text: 'Weight, measurements, personal records and streaks shown in simple charts.' },
      { title: 'Habit features', text: 'Reminders, routines and goals that help users build a steady habit.' },
    ],
    aiUses: ['Personal AI fitness coach chat', 'Workout suggestions from history and goals', 'Meal photo and voice logging', 'Nutrition estimates from barcodes', 'Weekly progress summaries', 'Motivation nudges at the right time'],
    technologies: ['Android', 'React Native', 'TypeScript', 'Node.js', 'PostgreSQL', 'Gemini API'],
    services: ['ai-development', 'mobile-development', 'ai-agent-development'],
    faqs: [
      { question: 'Can TuneOnus build a fitness app with an AI coach?', answer: 'Yes. FitOnus, our own app, uses a Gemini-powered coach. We can build a similar coach for your app, tuned to your users, content and safety limits.' },
      { question: 'Does an AI fitness coach replace a doctor or trainer?', answer: 'No. The coach gives general guidance and motivation. We design clear limits and messages that point users to professionals for medical questions.' },
      { question: 'Can you add AI features to our existing fitness app?', answer: 'Yes. Coaching chat, smart logging and progress summaries can be added after we review your app, data and goals.' },
    ],
  },
];

export const industriesBySlug: Record<string, IndustryPage> = Object.fromEntries(industryPages.map((i) => [i.slug, i]));
