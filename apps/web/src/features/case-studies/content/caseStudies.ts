/**
 * TuneOnus case studies: our own products only.
 * Every fact here comes from what the TuneOnus site already says.
 * `todo` lists facts the owner still has to fill in. It is never shown on the site.
 */

export type CaseStudyStatus = 'Live on Google Play' | 'Live' | 'Coming soon';
export type CaseStudyCategory = 'Mobile app' | 'AI automation';

export type CaseStudy = {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  category: CaseStudyCategory;
  industry: string;
  platform: string;
  status: CaseStudyStatus;
  image?: { src: string; width: number; height: number; alt: string };
  links: { label: string; href: string; external?: boolean }[];
  challenge: string[];
  approach: { title: string; description: string }[];
  features: { title: string; description: string }[];
  stack: string[];
  outcome: string[];
  todo: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'onussync',
    name: 'OnusSync',
    headline: 'AI that answers customers and replies to reviews for a business.',
    summary:
      'An AI-powered business automation and customer engagement platform with a website chatbot and AI review replies.',
    category: 'AI automation',
    industry: 'Business automation',
    platform: 'Web',
    status: 'Live',
    links: [{ label: 'Visit OnusSync', href: 'https://onussync.tuneonus.com', external: true }],
    challenge: [
      'Small businesses get the same customer questions every day, often outside working hours.',
      'Online reviews need a timely, polite reply, and writing each one by hand takes time away from running the business.',
    ],
    approach: [
      { title: 'Start from daily work', description: 'Focus on the two tasks that repeat most: answering website visitors and replying to reviews.' },
      { title: 'AI with the business voice', description: 'Use AI to draft answers and replies that fit the business, not generic text.' },
      { title: 'Connect, then automate', description: 'Connect the business tools first, then automate the everyday steps around them.' },
    ],
    features: [
      { title: 'Website chatbot', description: 'An AI chat widget that answers visitor questions on the business website.' },
      { title: 'AI review replies', description: 'AI-written replies to customer reviews.' },
      { title: 'Business automation', description: 'Connects business tools and automates everyday customer work.' },
    ],
    stack: ['AI', 'Web app', 'Website chat widget'],
    outcome: [
      'Live for businesses at onussync.tuneonus.com.',
      'The first product on ai.tuneonus.com, the TuneOnus home for AI products.',
    ],
    todo: [
      'Product screenshot or banner image (none on the site yet)',
      'Tech stack: framework, AI model and hosting used',
      'Launch date',
      'Real results, if you want to share any (for example number of businesses or replies sent)',
    ],
  },
  {
    slug: 'paisiq',
    name: 'PaisiQ',
    headline: 'A local-first expense tracker that keeps money data on the phone.',
    summary:
      'A personal finance app for tracking expenses and budgets, with records stored on the device, multiple currencies and exports.',
    category: 'Mobile app',
    industry: 'Personal finance',
    platform: 'Android',
    status: 'Live on Google Play',
    image: { src: '/apps/paisiq/showcase.webp', width: 1794, height: 876, alt: 'PaisiQ expense tracker screens' },
    links: [
      { label: 'Get it on Google Play', href: 'https://play.google.com/store/apps/details?id=com.tuneonus.paisiq', external: true },
      { label: 'App details', href: '/apps/paisiq' },
    ],
    challenge: [
      'Many expense apps ask people to send their financial records to a server.',
      'People who care about privacy still want budgets, reminders and an easy way to export their data.',
    ],
    approach: [
      { title: 'Local-first by design', description: 'Store expenses, categories, budgets and savings goals in a local SQLite database on the device.' },
      { title: 'Opt-in extras', description: 'Keep reminders and budget alerts optional, behind the notification permission.' },
      { title: 'Data stays portable', description: 'Let people export their own records whenever they choose.' },
    ],
    features: [
      { title: 'Expenses and budgets', description: 'Track personal expenses and manage budgets on the device.' },
      { title: 'Multiple currencies', description: 'Keep track of money in more than one currency.' },
      { title: 'Data exports', description: 'Export records as PDF, CSV or JSON.' },
      { title: 'Optional reminders', description: 'Local reminders and budget alerts when you allow notifications.' },
    ],
    stack: ['Android', 'SQLite (on-device)', 'Local notifications'],
    outcome: ['Live on Google Play for Android users.'],
    todo: [
      'Tech stack: app framework and language',
      'Launch date',
      'Download count or rating, if you want to show it',
    ],
  },
  {
    slug: 'tunestack',
    name: 'TuneStack',
    headline: 'Offline inventory and stock management for small shops.',
    summary:
      'An Android app to manage products, track stock, record sales and purchases, and follow estimated profit, with records on the device.',
    category: 'Mobile app',
    industry: 'Retail & inventory',
    platform: 'Android',
    status: 'Live on Google Play',
    image: { src: '/apps/tunestack/TuneStack_Feature_Graphic_1024x500.png', width: 1024, height: 500, alt: 'TuneStack inventory app feature graphic' },
    links: [
      { label: 'Get it on Google Play', href: 'https://play.google.com/store/apps/details?id=com.tuneonus.tunestack', external: true },
      { label: 'App details', href: '/apps/tunestack' },
    ],
    challenge: [
      'Small shops often track stock in notebooks or spreadsheets, and lose count of what came in and went out.',
      'Many shops have weak internet, and staff may prefer Tamil or Hindi over English.',
    ],
    approach: [
      { title: 'Offline first', description: 'Keep business records on the device, so the app works without internet.' },
      { title: 'Every movement recorded', description: 'Log stock in, stock out and adjustments with a full movement history.' },
      { title: 'Built for local shops', description: 'Support English, Tamil and Hindi, plus barcode scanning to find products fast.' },
    ],
    features: [
      { title: 'Product catalogue', description: 'Products with photos, SKUs, barcodes, categories and prices.' },
      { title: 'Stock movements', description: 'Stock in, stock out and adjustments with history.' },
      { title: 'Sales and purchases', description: 'Record transactions, payments and returns.' },
      { title: 'Backups and exports', description: 'Backups and exports that the shop owner controls.' },
    ],
    stack: ['Android', 'Offline storage', 'Barcode scanning', 'English, Tamil, Hindi'],
    outcome: ['Live on Google Play for Android users.'],
    todo: [
      'Tech stack: app framework, language and database',
      'Launch date',
      'Download count, rating or a shop story, if you want to show it',
    ],
  },
  {
    slug: 'onusfit',
    name: 'OnusFit',
    headline: 'A fitness companion with a Gemini-powered AI coach.',
    summary:
      'An Android fitness app to track workouts, log meals by barcode, photo or voice, follow body progress and get coaching from an AI coach.',
    category: 'Mobile app',
    industry: 'Health & fitness',
    platform: 'Android',
    status: 'Coming soon',
    image: { src: '/apps/onusfit/showcase.png', width: 1774, height: 887, alt: 'OnusFit AI fitness app screens' },
    links: [{ label: 'App details', href: '/apps/onusfit' }],
    challenge: [
      'People switch between separate apps for workouts, food logging and progress, and lose the full picture.',
      'Generic workout plans do not answer the questions people have in the middle of a session.',
    ],
    approach: [
      { title: 'One place for training and food', description: 'Bring workouts, meals and body measurements into one app.' },
      { title: 'Coaching with context', description: 'Use Google Gemini so the AI coach answers with your own training in mind.' },
      { title: 'Fast logging', description: 'Log meals by barcode, meal photo or multilingual voice input.' },
    ],
    features: [
      { title: 'AI fitness coach', description: 'Workout guidance, technique tips and motivation powered by Google Gemini.' },
      { title: 'Workout tracking', description: 'Exercises, sets, reps and weights with custom routines and history.' },
      { title: 'Smart nutrition', description: 'Barcode scanning, meal photo analysis and voice logging.' },
      { title: 'Body progress', description: 'Body weight, measurements and milestones over time.' },
    ],
    stack: ['Android', 'Google Gemini', 'Firebase Cloud Messaging'],
    outcome: ['Coming soon to Google Play.'],
    todo: [
      'Confirm the public name: the site uses OnusFit (FitOnus links redirect to it)',
      'Tech stack: app framework, language and backend',
      'Expected launch date',
    ],
  },
];

export const caseStudiesBySlug: Record<string, CaseStudy> = Object.fromEntries(
  caseStudies.map((study) => [study.slug, study]),
);

export const caseStudyCategories: CaseStudyCategory[] = ['Mobile app', 'AI automation'];
