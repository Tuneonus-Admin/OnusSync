import Link from 'next/link';
import type { BlogPostSummary } from './blogApi';
import { categorySlug } from './blogApi';
import { FeaturedPost, PostRow, RecentPosts } from './BlogParts';
import styles from './Blog.module.css';

/** Blog list with a category sidebar. With `category`, shows only that category's posts. */
export default function BlogIndex({ posts, category }: { posts: BlogPostSummary[]; category?: string }) {
  if (!posts.length) {
    return (
      <div className={styles.empty}>
        <h2>Articles are on the way</h2>
        <p>We are writing our first posts. Meanwhile, see what we build or tell us about your project.</p>
        <div className={styles.emptyActions}>
          <Link href="/case-studies" className={styles.ghostButton}>See case studies</Link>
          <Link href="/#contact-form" className={styles.solidButton}>Talk to us</Link>
        </div>
      </div>
    );
  }

  const counts = posts.reduce<Record<string, number>>((acc, p) => {
    if (p.category) acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});
  const categories = Object.keys(counts).sort();
  const [featured, ...rest] = posts;
  const shown = category ? posts.filter((p) => p.category === category) : rest;

  return (
    <>
      {!category && featured && <FeaturedPost post={featured} />}
      <div className={styles.layout}>
        <section aria-label="Articles" className={styles.list}>
          {category && <h2 className={styles.listTitle}>{category}</h2>}
          {shown.map((p) => <PostRow key={p.slug} post={p} />)}
          {!shown.length && <p className={styles.muted}>No more articles yet.</p>}
        </section>
        <aside className={styles.sidebar}>
          {categories.length > 0 && (
            <nav className={styles.sideBox} aria-labelledby="blog-categories">
              <h2 id="blog-categories" className={styles.sideTitle}>Categories</h2>
              <div className={styles.chips}>
                <Link href="/blog" className={styles.chip} aria-current={!category ? 'page' : undefined}>
                  All <span className={styles.count}>{posts.length}</span>
                </Link>
                {categories.map((c) => (
                  <Link key={c} href={`/blog/category/${categorySlug(c)}`} className={styles.chip} aria-current={category === c ? 'page' : undefined}>
                    {c} <span className={styles.count}>{counts[c]}</span>
                  </Link>
                ))}
              </div>
            </nav>
          )}
          <RecentPosts posts={posts.slice(0, 5)} />
        </aside>
      </div>
    </>
  );
}
