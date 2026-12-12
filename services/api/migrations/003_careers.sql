-- Careers: open roles for www.tuneonus.com/careers and the applications people send.
-- Safe to run more than once. Run with `npm run db:migrate` or paste into the Neon SQL editor.

CREATE TABLE IF NOT EXISTS job_roles (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  department VARCHAR(80),
  location VARCHAR(100),
  employment_type VARCHAR(40),
  work_mode VARCHAR(40),
  summary VARCHAR(300) NOT NULL DEFAULT '',
  description_md TEXT NOT NULL,
  -- HTML made from description_md by the API (escaped, no raw HTML from the editor).
  description_html TEXT NOT NULL,
  -- draft: not on the site. open: on the site, takes applications. closed: off the site, applications kept.
  status VARCHAR(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed')),
  opened_at TIMESTAMPTZ,
  created_by VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_roles_status_idx ON job_roles (status, opened_at DESC);

CREATE TABLE IF NOT EXISTS job_applications (
  id SERIAL PRIMARY KEY,
  -- Kept when a role is deleted; role_title keeps the name the person applied for.
  role_id INTEGER REFERENCES job_roles(id) ON DELETE SET NULL,
  role_title VARCHAR(150) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  location VARCHAR(100),
  experience VARCHAR(60),
  -- A link to the resume (Google Drive, Dropbox, OneDrive...). No files are stored.
  resume_url VARCHAR(1000) NOT NULL,
  linkedin_url VARCHAR(500),
  portfolio_url VARCHAR(500),
  message TEXT,
  status VARCHAR(12) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewing', 'shortlisted', 'interview', 'offered', 'hired', 'rejected')),
  notes TEXT,
  ip_hash VARCHAR(64),
  user_agent VARCHAR(300),
  alert_error VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_applications_created_idx ON job_applications (created_at DESC);
CREATE INDEX IF NOT EXISTS job_applications_role_idx ON job_applications (role_id);
