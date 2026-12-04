import { notFound } from 'next/navigation';
import { isLang, type Lang } from './config';

/** Validate the [lang] route segment. Unknown languages 404. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
