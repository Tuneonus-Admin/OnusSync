-- Blog view counts for the admin blog list. One view per visitor per post per day.
-- Safe to run more than once. Run with `npm run db:migrate` or paste into the Neon SQL editor.

ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0;

-- visitor is a one-way hash of the visitor's IP and the day, never the raw IP.
-- Old rows are cleaned up by the API, so this table stays small.
CREATE TABLE IF NOT EXISTS blog_post_views (
  post_id INTEGER NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  visitor CHAR(64) NOT NULL,
  day DATE NOT NULL DEFAULT current_date,
  PRIMARY KEY (post_id, visitor, day)
);
CREATE INDEX IF NOT EXISTS blog_post_views_day_idx ON blog_post_views (day);
