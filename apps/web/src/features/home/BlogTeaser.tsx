import Link from 'next/link';
import { getPosts } from '@/features/blog/blogApi';
import { PostCard } from '@/features/blog/BlogParts';
import blogStyles from '@/features/blog/Blog.module.css';
import styles from './BlogTeaser.module.css';

/** Home page: the 3 newest blog posts, read at build time. Hidden when there are no posts. */
export default async function BlogTeaser() {
  const posts = (await getPosts()).slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="section" aria-labelledby="home-blog-title">
      <div className="container">
        <div className={`text-center ${styles.header}`}>
          <span className={styles.eyebrow}>From the blog</span>
          <h2 id="home-blog-title">Latest Insights</h2>
          <p className="subtitle">Notes from TuneOnus on AI, apps and building digital products.</p>
        </div>
        <div className={blogStyles.grid}>
          {posts.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
        <div className={blogStyles.moreAction}>
          <Link href="/blog" className={blogStyles.ghostButton}>View all articles <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
