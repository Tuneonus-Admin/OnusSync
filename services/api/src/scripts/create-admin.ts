// Creates an admin user, or resets the password of an existing one (and signs them out everywhere).
// Usage: npm run admin:create -- --email you@tuneonus.com --name "Your Name" [--role superadmin]
// The password is typed at a hidden prompt. It is never passed on the command line or stored in code.
import readline from 'node:readline';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { sql } from '../db';
import { config } from '../config';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => { if (!muted || s.includes('\n')) out.output.write(muted ? '\n' : s); };
    rl.question(question, (answer) => { rl.close(); resolve(answer); });
    muted = true;
  });
}

const input = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Pass a valid --email')),
  name: z.string().trim().min(2, 'Pass --name').max(100),
  role: z.enum(['admin', 'superadmin']).default('superadmin'),
});

async function main() {
  if (!config.databaseUrl) throw new Error('DATABASE_URL is missing.');
  const { email, name, role } = input.parse({ email: arg('email'), name: arg('name'), role: arg('role') });

  const password = await askHidden('Password (min 12 characters): ');
  if (password.length < 12) throw new Error('Password must be at least 12 characters.');
  if (password !== (await askHidden('Repeat password: '))) throw new Error('Passwords do not match.');

  const hash = await bcrypt.hash(password, 12);
  const rows = (await sql.query(`
    INSERT INTO admin_users (email, name, password_hash, role) VALUES ($1, $2, $3, $4)
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash,
      role = EXCLUDED.role, is_active = true, token_version = admin_users.token_version + 1
    RETURNING id, (xmax = 0) AS created`, [email, name, hash, role])) as { id: number; created: boolean }[];
  console.log(`${rows[0]?.created ? 'Created' : 'Updated'} ${role} ${email} (id ${rows[0]?.id}).`);
}

main().catch((e) => {
  console.error(e instanceof z.ZodError ? e.issues.map((i) => i.message).join(', ') : e instanceof Error ? e.message : e);
  process.exit(1);
});
