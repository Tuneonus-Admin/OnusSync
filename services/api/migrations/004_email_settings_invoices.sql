-- Email settings (texts of the emails the API sends) and invoices.
-- Safe to run more than once. Run with `npm run db:migrate` or paste into the Neon SQL editor.
-- No API keys or passwords live here: RESEND_API_KEY stays in the environment.

-- One row per email. A missing row means "use the default text in the code".
CREATE TABLE IF NOT EXISTS email_templates (
  key VARCHAR(40) PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT true,
  subject VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  -- Alert emails only: comma separated addresses. Empty = the env default.
  recipients VARCHAR(1000) NOT NULL DEFAULT '',
  updated_by VARCHAR(100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Business details printed on invoices. Always one row (id = 1). Fill these in from the dashboard.
CREATE TABLE IF NOT EXISTS company_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name VARCHAR(150) NOT NULL DEFAULT 'TuneOnus',
  address TEXT NOT NULL DEFAULT '',
  email VARCHAR(254) NOT NULL DEFAULT '',
  phone VARCHAR(30) NOT NULL DEFAULT '',
  website VARCHAR(200) NOT NULL DEFAULT '',
  gstin VARCHAR(20) NOT NULL DEFAULT '',
  pan VARCHAR(20) NOT NULL DEFAULT '',
  sac_code VARCHAR(20) NOT NULL DEFAULT '',
  bank_details TEXT NOT NULL DEFAULT '',
  invoice_prefix VARCHAR(12) NOT NULL DEFAULT 'INV',
  default_currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  default_tax_label VARCHAR(30) NOT NULL DEFAULT 'GST',
  default_tax_percent NUMERIC(5,2) NOT NULL DEFAULT 18,
  default_notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO company_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Invoice numbers count up per financial year (April to March), e.g. INV/2026-27/0001.
CREATE TABLE IF NOT EXISTS invoice_counters (
  fy VARCHAR(7) PRIMARY KEY,
  last_number INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  number VARCHAR(40) NOT NULL UNIQUE,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  client_name VARCHAR(150) NOT NULL,
  client_business VARCHAR(150),
  client_email VARCHAR(254),
  client_phone VARCHAR(30),
  client_address TEXT,
  client_gstin VARCHAR(20),
  currency VARCHAR(3) NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD')),
  -- [{ "description": "...", "details": "...", "quantity": 1, "rate": 1000 }]
  items JSONB NOT NULL DEFAULT '[]',
  tax_label VARCHAR(30) NOT NULL DEFAULT 'GST',
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  discount_type VARCHAR(7) NOT NULL DEFAULT 'amount' CHECK (discount_type IN ('amount', 'percent')),
  discount_value NUMERIC(14,2) NOT NULL DEFAULT 0,
  -- Totals are worked out by the API from the items, so they always match.
  subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
  total NUMERIC(14,2) NOT NULL DEFAULT 0,
  notes TEXT,
  status VARCHAR(5) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid')),
  sent_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_by VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS invoices_created_idx ON invoices (created_at DESC);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON invoices (status);
