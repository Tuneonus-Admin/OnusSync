-- Blog posts for www.tuneonus.com/blog, managed from the admin dashboard.
-- Safe to run more than once. Run with `npm run db:migrate` or paste into the Neon SQL editor.

CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  excerpt VARCHAR(300) NOT NULL DEFAULT '',
  content_md TEXT NOT NULL,
  -- HTML made from content_md by the API (escaped, no raw HTML from the editor).
  content_html TEXT NOT NULL,
  cover_image_url VARCHAR(1000),
  cover_image_alt VARCHAR(200),
  category VARCHAR(60),
  author_name VARCHAR(100) NOT NULL DEFAULT 'TuneOnus',
  reading_minutes SMALLINT NOT NULL DEFAULT 1,
  status VARCHAR(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  -- Set on first publish, kept when a post is unpublished and published again.
  published_at TIMESTAMPTZ,
  created_by VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS blog_posts_published_idx ON blog_posts (status, published_at DESC);
