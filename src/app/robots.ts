import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/*/design-system', '/*/staff'] }], sitemap: `${SITE.url}/sitemap.xml` };
}
