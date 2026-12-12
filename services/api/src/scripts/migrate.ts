// Runs every SQL file in services/api/migrations in name order. All files are safe to re-run.
// Usage: npm run db:migrate   (needs DATABASE_URL in .env)
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { sql } from '../db';
import { config } from '../config';

async function main() {
  if (!config.databaseUrl) throw new Error('DATABASE_URL is missing.');
  const dir = path.join(__dirname, '..', '..', 'migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    const text = readFileSync(path.join(dir, file), 'utf8')
      .split('\n').filter((line) => !line.trim().startsWith('--')).join('\n');
    const statements = text.split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean);
    for (const statement of statements) await sql.query(statement);
    console.log(`Applied ${file} (${statements.length} statements)`);
  }
}

main().catch((e) => {
  console.error('Migration failed:', e instanceof Error ? e.message : e);
  process.exit(1);
});
