import type { Metadata } from 'next';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import BlogIndex from '@/features/blog/BlogIndex';
import { BlogHero } from '@/features/blog/BlogParts';
import { getPosts } from '@/features/blog/blogApi';
import styles from '@/features/blog/Blog.module.css';
import { JsonLd } from '@/shared/seo/JsonLd';
import { blogListJsonLd } from '@/shared/seo/structuredData';
import { createPageMetadata } from '@/shared/seo/metadata';

const description =
  'Guides and build notes from TuneOnus on AI products, web and mobile apps, automation and backend systems.';

export const metadata: Metadata = {
  ...createPageMetadata('Blog', description, '/blog'),
  title: { absolute: 'Blog | TuneOnus' },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={blogListJsonLd(posts)} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <BlogHero
            title="Learn, build and ship"
            highlight="with the TuneOnus team."
            text="Practical writing on AI products, web and mobile apps, automation, and what we learn while building them."
          />
          <BlogIndex posts={posts} />
        </div>
      </main>
      <Footer />
    </>
  );
}
