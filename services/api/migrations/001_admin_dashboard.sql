-- Admin dashboard: lead status tracking, status history and admin users.
-- Safe to run more than once. Run with `npm run db:migrate` or paste into the Neon SQL editor.

ALTER TABLE leads ADD COLUMN IF NOT EXISTS status SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS next_follow_up_at TIMESTAMPTZ;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_created_at_idx ON leads (status, created_at DESC);

-- Status: 0 Cancelled, 1 New, 2 Contacted, 3 Converted
CREATE TABLE IF NOT EXISTS lead_status_history (
  id SERIAL PRIMARY KEY,
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  status SMALLINT NOT NULL CHECK (status BETWEEN 0 AND 3),
  changed_by VARCHAR(100) NOT NULL,
  assigned_to VARCHAR(100),
  note VARCHAR(1000),
  follow_up_at TIMESTAMPTZ,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lead_status_history_lead_idx ON lead_status_history (lead_id, changed_at DESC);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  -- Bump this to sign the user out everywhere (invalidates refresh tokens).
  token_version INTEGER NOT NULL DEFAULT 0,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
