/**
 * Content access layer.
 *
 * Every function is async on purpose: today they read the JSON files in ./data, later they can call a headless CMS
 * (Sanity, Payload, Strapi) or a database without touching any page. See docs/CONTENT_MODEL.md.
 */
import type {
  Article, BlogData, Course, PayersData, Purchasable, ServicesData, ShopData, Tour, Video, Workshop,
} from './types';
import services from './data/services.json';
import purchasables from './data/purchasables.json';
import payers from './data/payers.json';
import shop from './data/shop.json';
import blog from './data/blog.json';
import videos from './data/videos.json';
import courses from './data/courses.json';
import workshops from './data/workshops.json';
import tours from './data/tours.json';
import usStates from './data/us-states.json';

export * from './types';

export async function getServices(): Promise<ServicesData> { return services as unknown as ServicesData; }
export async function getPurchasables(): Promise<Record<string, Purchasable>> { return purchasables as unknown as Record<string, Purchasable>; }
export async function getPayers(): Promise<PayersData> { return payers as unknown as PayersData; }
export async function getShop(): Promise<ShopData> { return shop as unknown as ShopData; }
export async function getBlog(): Promise<BlogData> { return blog as unknown as BlogData; }
export async function getArticle(slug: string): Promise<Article | undefined> { return (await getBlog()).articles.find((a) => a.slug === slug); }
export async function getVideos(): Promise<Video[]> { return videos as unknown as Video[]; }
export async function getCourses(): Promise<Course[]> { return courses as unknown as Course[]; }
export async function getCourse(slug: string): Promise<Course | undefined> { return (await getCourses()).find((c) => c.slug === slug); }
export async function getWorkshops(): Promise<Workshop[]> { return workshops as unknown as Workshop[]; }
export async function getTours(): Promise<Tour[]> { return tours as unknown as Tour[]; }
export async function getUsStates(): Promise<[string, string][]> { return usStates as unknown as [string, string][]; }

/** Estimated reading time for the Chinese notes (about 380 characters a minute). */
export function readingMinutes(a: Article): number {
  const n = a.body.reduce((sum, b) => sum + (typeof b[1] === 'string' ? b[1].length : b[1].join('').length), 0);
  return Math.max(2, Math.round(n / 380));
}
