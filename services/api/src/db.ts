import { neon } from '@neondatabase/serverless';
import { config } from './config';

if (!config.databaseUrl) {
  console.error('Warning: DATABASE_URL environment variable is missing.');
}

export const sql = neon(config.databaseUrl || 'postgresql://missing:missing@localhost/missing');

export async function initDb(): Promise<void> {
  try {
    await sql.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`);
    await sql.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(254) NOT NULL,
        phone_country_code VARCHAR(8) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        source VARCHAR(60),
        page_path VARCHAR(200),
        ip_hash CHAR(64),
        user_agent VARCHAR(300),
        alert_status VARCHAR(10) NOT NULL DEFAULT 'pending',
        alert_error TEXT,
        autoreply_status VARCHAR(10) NOT NULL DEFAULT 'pending',
        autoreply_error TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    await sql.query('ALTER TABLE leads ADD COLUMN IF NOT EXISTS service VARCHAR(60)');
    await sql.query('ALTER TABLE leads ADD COLUMN IF NOT EXISTS found_us VARCHAR(60)');
    console.log('Database initialized: contacts and leads tables are ready.');
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}
