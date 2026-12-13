import { config } from './config';
import { initDb } from './db';
import { createApp } from './app';
import { neonLeadStore } from './leads/store';
import { createResendMailer } from './leads/email';
import { neonAdminStore } from './auth/store';
import { leadAdminStore } from './admin/store';
import { neonBlogStore } from './blog/store';
import { neonCareersStore } from './careers/store';
import { createResendCareersMailer } from './careers/email';
import { createTemplateSource, neonEmailTemplateStore } from './settings/emailTemplates';
import { neonCompanyStore } from './settings/company';
import { neonInvoiceStore } from './invoices/store';
import { createResendInvoiceMailer } from './invoices/email';

void initDb();

// Email texts edited in the dashboard (Settings > Email). Defaults apply until saved.
const templates = createTemplateSource(neonEmailTemplateStore);

const app = createApp({
  store: neonLeadStore,
  mailer: createResendMailer(templates),
  admin: { users: neonAdminStore, leads: leadAdminStore },
  blog: { store: neonBlogStore },
  careers: { store: neonCareersStore, mailer: createResendCareersMailer(templates) },
  settings: { templates: neonEmailTemplateStore, source: templates, company: neonCompanyStore },
  invoices: { store: neonInvoiceStore, mailer: createResendInvoiceMailer() },
});
app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
