'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BlogPostSummary } from './blogApi';
import { FeaturedPost, PostRow, RecentPosts } from './BlogParts';
import styles from './Blog.module.css';

export default function BlogIndex({ posts }: { posts: BlogPostSummary[] }) {
  const [category, setCategory] = useState<string | null>(null);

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
        <section aria-label="Articles" className={styles.list} aria-live="polite">
          {category && <h2 className={styles.listTitle}>{category}</h2>}
          {shown.map((p) => <PostRow key={p.slug} post={p} />)}
          {!shown.length && <p className={styles.muted}>No more articles yet.</p>}
        </section>
        <aside className={styles.sidebar}>
          {categories.length > 0 && (
            <section className={styles.sideBox} aria-labelledby="blog-categories">
              <h2 id="blog-categories" className={styles.sideTitle}>Categories</h2>
              <div className={styles.chips} role="group" aria-label="Filter by category">
                <button type="button" className={styles.chip} aria-pressed={category === null} onClick={() => setCategory(null)}>
                  All <span className={styles.count}>{posts.length}</span>
                </button>
                {categories.map((c) => (
                  <button key={c} type="button" className={styles.chip} aria-pressed={category === c} onClick={() => setCategory(c)}>
                    {c} <span className={styles.count}>{counts[c]}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          <RecentPosts posts={posts.slice(0, 5)} />
        </aside>
      </div>
    </>
  );
}
