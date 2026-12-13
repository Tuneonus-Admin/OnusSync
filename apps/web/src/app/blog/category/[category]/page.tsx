import type { Metadata } from 'next';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import BlogIndex from '@/features/blog/BlogIndex';
import { BlogHero } from '@/features/blog/BlogParts';
import { categorySlug, getPosts } from '@/features/blog/blogApi';
import styles from '@/features/blog/Blog.module.css';
import { createPageMetadata } from '@/shared/seo/metadata';

type Props = { params: Promise<{ category: string }> };

// A static export needs at least one path. With no categories yet, this placeholder shows the empty blog.
const EMPTY_CATEGORY = 'general';

export const dynamicParams = false;

async function findCategory(slug: string) {
  const posts = await getPosts();
  const name = posts.map((p) => p.category).find((c): c is string => !!c && categorySlug(c) === slug);
  return { posts, name };
}

export async function generateStaticParams() {
  const posts = await getPosts();
  const slugs = [...new Set(posts.map((p) => p.category).filter((c): c is string => !!c).map(categorySlug))];
  return (slugs.length ? slugs : [EMPTY_CATEGORY]).map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const { name } = await findCategory(category);
  if (!name) return { robots: { index: false } };
  return createPageMetadata(`${name} Articles`, `TuneOnus articles on ${name}: guides and build notes from our team.`, `/blog/category/${category}`);
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  const { posts, name } = await findCategory(category);
  return (
    <>
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <BlogHero
            title={name ?? 'Blog'}
            highlight="from the TuneOnus team."
            text={name ? `Every article we have written on ${name}.` : 'Practical writing on AI products, web and mobile apps, and automation.'}
          />
          <BlogIndex posts={name ? posts : []} category={name} />
        </div>
      </main>
      <Footer />
    </>
  );
}
