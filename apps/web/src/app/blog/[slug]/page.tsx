import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { PostAuthor, PostCard, PostCover, RecentPosts } from '@/features/blog/BlogParts';
import { getPost, getPosts } from '@/features/blog/blogApi';
import PostViewTracker from '@/features/blog/PostViewTracker';
import styles from '@/features/blog/Blog.module.css';
import { JsonLd } from '@/shared/seo/JsonLd';
import { blogPostJsonLd } from '@/shared/seo/structuredData';
import { createPageMetadata } from '@/shared/seo/metadata';

type Props = { params: Promise<{ slug: string }> };

// A static export needs at least one path. With no posts yet, this placeholder renders the 404 page.
const EMPTY_SLUG = 'no-posts-yet';

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: EMPTY_SLUG }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === EMPTY_SLUG ? null : await getPost(slug);
  if (!post) return { robots: { index: false } };
  const meta = createPageMetadata(post.title, post.excerpt, `/blog/${post.slug}`);
  const images = post.coverImageUrl ? [{ url: post.coverImageUrl, alt: post.coverImageAlt || post.title }] : meta.openGraph?.images;
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      ...(post.category ? { section: post.category } : {}),
      images,
    },
    twitter: { ...meta.twitter, ...(post.coverImageUrl ? { images: [post.coverImageUrl] } : {}) },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = slug === EMPTY_SLUG ? null : await getPost(slug);
  if (!post) notFound();
  const others = (await getPosts()).filter((p) => p.slug !== post.slug);

  return (
    <>
      <JsonLd data={blogPostJsonLd(post)} />
      <PostViewTracker slug={post.slug} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <article>
            <header className={styles.postHero}>
              <nav aria-label="Breadcrumb" className={styles.crumbs}>
                <Link href="/blog">Blog</Link>
                {post.category && <><span aria-hidden="true">/</span><span>{post.category}</span></>}
              </nav>
              <h1 className={styles.postTitle}>{post.title}</h1>
              {post.excerpt && <p className={styles.heroText}>{post.excerpt}</p>}
              <div className={styles.postMeta}>
                <PostAuthor post={post} />
                <span className={styles.date}>{post.readingMinutes} min read</span>
              </div>
            </header>

            {post.coverImageUrl && <PostCover post={post} className={styles.postCover} />}

            <div className={styles.layout}>
              {/* contentHtml is made by the TuneOnus API from Markdown, with all typed HTML escaped. */}
              <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
              <aside className={styles.sidebar}>
                <RecentPosts posts={others.slice(0, 5)} />
                <section className={styles.sideBox}>
                  <h2 className={styles.sideTitle}>Have a project in mind?</h2>
                  <p className={styles.muted}>Tell us what you want to build. We reply within one business day.</p>
                  <Link href="/#contact-form" className={styles.solidButton}>Talk to us</Link>
                </section>
              </aside>
            </div>
          </article>

          {others.length > 0 && (
            <section aria-labelledby="more-articles" className={styles.more}>
              <h2 id="more-articles" className={styles.moreTitle}>More articles</h2>
              <div className={styles.grid}>
                {others.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}
              </div>
              <div className={styles.moreAction}>
                <Link href="/blog" className={styles.ghostButton}>View all articles <span aria-hidden="true">→</span></Link>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
