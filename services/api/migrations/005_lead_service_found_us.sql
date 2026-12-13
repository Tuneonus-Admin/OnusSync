-- Contact form: which service the visitor needs and how they found TuneOnus.
-- Safe to run more than once. The API server also adds these on start.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service VARCHAR(60);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS found_us VARCHAR(60);
