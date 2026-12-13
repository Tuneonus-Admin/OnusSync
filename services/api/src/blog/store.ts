import { sql } from '../db';

export type PostStatus = 'draft' | 'published';

export interface PostInput {
  slug: string; title: string; excerpt: string; contentMd: string; contentHtml: string;
  coverImageUrl: string | null; coverImageAlt: string | null; category: string | null;
  authorName: string; readingMinutes: number; status: PostStatus;
}

export interface Post {
  id: number; slug: string; title: string; excerpt: string; contentMd: string; contentHtml: string;
  coverImageUrl: string | null; coverImageAlt: string | null; category: string | null; authorName: string;
  readingMinutes: number; status: PostStatus; publishedAt: string | null; createdBy: string | null;
  createdAt: string; updatedAt: string;
}

export interface AdminListFilters { status?: PostStatus; search?: string }

export interface BlogStore {
  listPublished(): Promise<Post[]>;
  getPublished(slug: string): Promise<Post | null>;
  listAll(f: AdminListFilters): Promise<Post[]>;
  get(id: number): Promise<Post | null>;
  slugTaken(slug: string, exceptId?: number): Promise<boolean>;
  create(input: PostInput, createdBy: string): Promise<Post>;
  update(id: number, input: PostInput): Promise<Post | null>;
  setStatus(id: number, status: PostStatus): Promise<Post | null>;
  remove(id: number): Promise<boolean>;
}

type Row = {
  id: number; slug: string; title: string; excerpt: string; content_md: string; content_html: string;
  cover_image_url: string | null; cover_image_alt: string | null; category: string | null; author_name: string;
  reading_minutes: number; status: PostStatus; published_at: string | null; created_by: string | null;
  created_at: string; updated_at: string;
};

const toPost = (r: Row): Post => ({
  id: r.id, slug: r.slug, title: r.title, excerpt: r.excerpt, contentMd: r.content_md, contentHtml: r.content_html,
  coverImageUrl: r.cover_image_url, coverImageAlt: r.cover_image_alt, category: r.category, authorName: r.author_name,
  readingMinutes: r.reading_minutes, status: r.status, publishedAt: r.published_at, createdBy: r.created_by,
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const q = async (text: string, params: unknown[] = []) => (await sql.query(text, params)) as Row[];
const likeEscape = (v: string) => `%${v.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
// First publish sets published_at; unpublish keeps it so the original date stays.
const publishedAtSql = (n: string) => `CASE WHEN ${n}::text = 'published' THEN COALESCE(published_at, now()) ELSE published_at END`;

export const neonBlogStore: BlogStore = {
  async listPublished() {
    return (await q(`SELECT * FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC, id DESC`)).map(toPost);
  },
  async getPublished(slug) {
    const rows = await q(`SELECT * FROM blog_posts WHERE status = 'published' AND slug = $1`, [slug]);
    return rows[0] ? toPost(rows[0]) : null;
  },
  async listAll(f) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (f.status) { params.push(f.status); where.push(`status = $${params.length}`); }
    if (f.search) { params.push(likeEscape(f.search)); where.push(`(title ILIKE $${params.length} OR slug ILIKE $${params.length})`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    return (await q(`SELECT * FROM blog_posts ${whereSql} ORDER BY updated_at DESC, id DESC`, params)).map(toPost);
  },
  async get(id) {
    const rows = await q(`SELECT * FROM blog_posts WHERE id = $1`, [id]);
    return rows[0] ? toPost(rows[0]) : null;
  },
  async slugTaken(slug, exceptId) {
    const rows = await q(`SELECT id FROM blog_posts WHERE slug = $1 AND id <> $2`, [slug, exceptId ?? 0]);
    return rows.length > 0;
  },
  async create(p, createdBy) {
    const rows = await q(
      `INSERT INTO blog_posts (slug, title, excerpt, content_md, content_html, cover_image_url, cover_image_alt, category,
        author_name, reading_minutes, status, published_at, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::text, CASE WHEN $11::text = 'published' THEN now() END, $12) RETURNING *`,
      [p.slug, p.title, p.excerpt, p.contentMd, p.contentHtml, p.coverImageUrl, p.coverImageAlt, p.category,
        p.authorName, p.readingMinutes, p.status, createdBy]);
    return toPost(rows[0] as Row);
  },
  async update(id, p) {
    const rows = await q(
      `UPDATE blog_posts SET slug=$2, title=$3, excerpt=$4, content_md=$5, content_html=$6, cover_image_url=$7,
        cover_image_alt=$8, category=$9, author_name=$10, reading_minutes=$11, status=$12::text,
        published_at=${publishedAtSql('$12')}, updated_at=now()
       WHERE id = $1 RETURNING *`,
      [id, p.slug, p.title, p.excerpt, p.contentMd, p.contentHtml, p.coverImageUrl, p.coverImageAlt, p.category,
        p.authorName, p.readingMinutes, p.status]);
    return rows[0] ? toPost(rows[0]) : null;
  },
  async setStatus(id, status) {
    const rows = await q(
      `UPDATE blog_posts SET status=$2::text, published_at=${publishedAtSql('$2')}, updated_at=now() WHERE id=$1 RETURNING *`,
      [id, status]);
    return rows[0] ? toPost(rows[0]) : null;
  },
  async remove(id) {
    return (await q(`DELETE FROM blog_posts WHERE id = $1 RETURNING id`, [id])).length > 0;
  },
};
