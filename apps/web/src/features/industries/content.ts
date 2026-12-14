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
  /** Systems the app usually connects to. */
  integrationsIntro: string;
  integrations: IndustryPoint[];
  /** How data is kept safe; badges are practices we follow, not certificates. */
  securityIntro: string;
  security: IndustryPoint[];
  securityBadges: string[];
  /** Where the field is heading: first line, then the closing line with its highlighted words. */
  futureIntro: string;
  future: { lead: string; close: string; highlight: string };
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
    integrationsIntro: 'A money app is only as useful as the data it can reach, so we plan its connections from day one.',
    integrations: [
      { title: 'Payments and banking data', text: 'Payment gateways, UPI flows and bank statement imports (CSV, PDF, SMS) so records stay complete without manual typing.' },
      { title: 'Reports and back office', text: 'Exports to PDF, CSV and JSON, accounting tools and admin dashboards, so users and teams see the same numbers.' },
    ],
    securityIntro: 'Financial data is personal. Every feature is built so users stay in control of what is stored and shared.',
    security: [
      { title: 'Data kept to a minimum', text: 'We collect only what a feature needs, keep data on the device where it fits and explain storage in plain words.' },
      { title: 'Protected access', text: 'Encrypted connections, least-privilege roles, secure sign-in and app lock options for sensitive screens.' },
      { title: 'Ready for change', text: 'Consent screens, data export and delete options designed in, so new rules do not need a rewrite.' },
    ],
    securityBadges: ['Encrypted in transit', 'Least-privilege access', 'Privacy-first design'],
    futureIntro: 'Personal finance is moving from record keeping to guidance.',
    future: {
      lead: 'AI that explains spending, predicts the month ahead and spots unusual charges will soon be a basic part of every money app.',
      close: 'Teams that build clean data and trusted AI features now will be ready to',
      highlight: 'win and keep users as expectations rise',
    },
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
    integrationsIntro: 'Fitness data lives in many places. We connect the app to the sources users already rely on.',
    integrations: [
      { title: 'Health and device data', text: 'Health Connect, Apple Health, step counters and wearables, so activity and sleep data flow in without extra effort.' },
      { title: 'Food, payments and messages', text: 'Barcode and nutrition databases, subscription billing and push or WhatsApp reminders that keep users on track.' },
    ],
    securityIntro: 'Body measurements and health notes are sensitive. We treat them that way from the first screen to the last backup.',
    security: [
      { title: 'Clear consent', text: 'Users choose what to share, with simple screens that explain why each permission is needed.' },
      { title: 'Protected records', text: 'Encrypted connections, secure sign-in and role-based access for coaches and admins.' },
      { title: 'Safe AI limits', text: 'The AI coach stays within general guidance and points users to professionals for medical questions.' },
    ],
    securityBadges: ['Encrypted in transit', 'Consent-based sharing', 'Safe AI guidance'],
    futureIntro: 'Fitness apps are becoming personal coaches that learn from every workout and meal.',
    future: {
      lead: 'AI coaching, voice and photo logging, and data from wearables are turning simple trackers into daily companions.',
      close: 'Products that add useful, safe AI now will be best placed to',
      highlight: 'keep users moving for the long term',
    },
    faqs: [
      { question: 'Can TuneOnus build a fitness app with an AI coach?', answer: 'Yes. FitOnus, our own app, uses a Gemini-powered coach. We can build a similar coach for your app, tuned to your users, content and safety limits.' },
      { question: 'Does an AI fitness coach replace a doctor or trainer?', answer: 'No. The coach gives general guidance and motivation. We design clear limits and messages that point users to professionals for medical questions.' },
      { question: 'Can you add AI features to our existing fitness app?', answer: 'Yes. Coaching chat, smart logging and progress summaries can be added after we review your app, data and goals.' },
    ],
  },
];

export const industriesBySlug: Record<string, IndustryPage> = Object.fromEntries(industryPages.map((i) => [i.slug, i]));
