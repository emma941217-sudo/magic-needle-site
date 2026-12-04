'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Lang } from '@/i18n/config';
import { href } from '@/lib/format';

/** Pages that already end with their own call to action do not repeat the "Ready to begin?" row. */
const SKIP = ['/book', '/clinic', '/doctors/', '/camp', '/checkout'];

export function FooterCta({ lang, title, text, button }: { lang: Lang; title: string; text: string; button: string }) {
  const pathname = usePathname().replace(new RegExp(`^/${lang}`), '') || '/';
  if (SKIP.some((s) => (s.endsWith('/') ? pathname.startsWith(s) : pathname === s || pathname.startsWith(`${s}/`)))) return null;
  return (
    <div className="foot-cta">
      <div><h2>{title}</h2><p>{text}</p></div>
      <Link className="btn btn-primary" href={href(lang, '/book')}>{button}</Link>
    </div>
  );
}
