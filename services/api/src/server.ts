import { config } from './config';
import { initDb } from './db';
import { createApp } from './app';
import { neonLeadStore } from './leads/store';
import { createResendMailer } from './leads/email';
import { neonAdminStore } from './auth/store';
import { leadAdminStore } from './admin/store';
import { neonBlogStore } from './blog/store';

void initDb();

const app = createApp({
  store: neonLeadStore,
  mailer: createResendMailer(),
  admin: { users: neonAdminStore, leads: leadAdminStore },
  blog: { store: neonBlogStore },
});
app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
