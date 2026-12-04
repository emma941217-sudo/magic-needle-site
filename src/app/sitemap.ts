import type { MetadataRoute } from 'next';
import { HTML_LANG, LANGS } from '@/i18n/config';
import { SITE } from '@/config/site';
import { getBlog, getCourses, getShop, getVideos } from '@/content';

/** One entry per page and language, each pointing at its translations (hreflang). Booking, checkout and legal placeholders are left out on purpose. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [shop, blog, courses, videos] = await Promise.all([getShop(), getBlog(), getCourses(), getVideos()]);
  const paths = [
    '', '/clinic', '/doctors', '/doctors/eason-wan', '/doctors/maggie-koo', '/services', '/insurance', '/contact',
    '/camp', '/camp/culture', '/camp/wellness', '/shop', ...shop.categories.map((c) => `/shop/${c.slug}`), ...shop.products.map((p) => `/shop/p/${p.slug}`),
    '/blog', ...blog.articles.map((a) => `/blog/${a.slug}`), '/videos', ...videos.map((v) => `/videos/${v.id}`),
    '/courses', ...courses.map((c) => `/courses/${c.slug}`), '/workshops', '/tours',
  ];
  return paths.flatMap((path) =>
    LANGS.map((lang) => ({
      url: `${SITE.url}/${lang}${path}`,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], `${SITE.url}/${l}${path}`])) },
    })),
  );
}
