import Image from 'next/image';
import Link from 'next/link';
import { formatPostDate, type BlogPostSummary } from './blogApi';
import styles from './Blog.module.css';

export function PostCover({ post, className }: { post: BlogPostSummary; className?: string }) {
  if (!post.coverImageUrl) {
    return <div className={`${styles.coverFallback} ${className ?? ''}`} aria-hidden="true"><span>{post.category || 'TuneOnus'}</span></div>;
  }
  return (
    // Cover images are external URLs set in the dashboard, so a plain img is used.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={post.coverImageUrl} alt={post.coverImageAlt || post.title} className={`${styles.coverImage} ${className ?? ''}`} loading="lazy" />
  );
}

export function PostAuthor({ post }: { post: BlogPostSummary }) {
  return (
    <div className={styles.author}>
      <span className={styles.authorInfo}>
        <Image src="/logo.svg" alt="" width={32} height={32} className={styles.authorLogo} />
        <span className={styles.authorName}>{post.authorName}</span>
      </span>
      <time dateTime={post.publishedAt} className={styles.date}>{formatPostDate(post.publishedAt)}</time>
    </div>
  );
}

/** Large post at the top of /blog: image left, text right. */
export function FeaturedPost({ post }: { post: BlogPostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className={styles.featured}>
      <div className={styles.featuredMedia}><PostCover post={post} /></div>
      <div className={styles.featuredBody}>
        {post.category && <span className={styles.category}>{post.category}</span>}
        <h2 className={styles.featuredTitle}>{post.title}</h2>
        <p className={styles.excerpt}>{post.excerpt}</p>
        <PostAuthor post={post} />
      </div>
    </Link>
  );
}

/** Row in the /blog list: image and text side by side. */
export function PostRow({ post }: { post: BlogPostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className={styles.row}>
      <div className={styles.rowMedia}><PostCover post={post} /></div>
      <div className={styles.rowBody}>
        {post.category && <span className={styles.category}>{post.category}</span>}
        <h3 className={styles.rowTitle}>{post.title}</h3>
        <p className={`${styles.excerpt} ${styles.clamp2}`}>{post.excerpt}</p>
        <PostAuthor post={post} />
      </div>
    </Link>
  );
}

/** Grid card, used for "More articles". */
export function PostCard({ post }: { post: BlogPostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className={styles.card}>
      <div className={styles.cardMedia}>
        <PostCover post={post} />
        {post.category && <span className={styles.badge}>{post.category}</span>}
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{post.title}</h3>
        <p className={`${styles.excerpt} ${styles.clamp2}`}>{post.excerpt}</p>
        <div className={styles.cardFooter}><PostAuthor post={post} /></div>
      </div>
    </Link>
  );
}

export function RecentPosts({ posts, title = 'Recent posts' }: { posts: BlogPostSummary[]; title?: string }) {
  if (!posts.length) return null;
  return (
    <section className={styles.sideBox} aria-labelledby="recent-posts">
      <h2 id="recent-posts" className={styles.sideTitle}>{title}</h2>
      <ul className={styles.recent}>
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className={styles.recentLink}>{p.title}</Link>
            <time dateTime={p.publishedAt} className={styles.date}>{formatPostDate(p.publishedAt)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BlogHero({ title, highlight, text }: { title: string; highlight: string; text: string }) {
  return (
    <header className={styles.hero}>
      <h1 className={styles.heroTitle}>
        <span>{title}</span>
        <span className={styles.heroHighlight}>{highlight}</span>
      </h1>
      <p className={styles.heroText}>{text}</p>
    </header>
  );
}
