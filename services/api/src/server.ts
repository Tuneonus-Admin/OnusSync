import { config } from './config';
import { initDb } from './db';
import { createApp } from './app';
import { neonLeadStore } from './leads/store';
import { createResendMailer } from './leads/email';

void initDb();

const app = createApp({ store: neonLeadStore, mailer: createResendMailer() });
app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
