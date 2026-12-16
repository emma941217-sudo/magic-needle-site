'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import type { Lang } from '@/i18n/config';
import { CAMP } from '@/config/site';
import { href } from '@/lib/format';

/** The thin "Book online" bar on phones. On the booking and staff pages it disappears; on the camp pages it becomes "Join the presale list". */
export function MobileBook({ lang, bookLabel, joinLabel, joinFullLabel }: { lang: Lang; bookLabel: string; joinLabel: string; joinFullLabel: string }) {
  const pathname = usePathname();
  const hidden = pathname === href(lang, '/book') || pathname === href(lang, '/staff');
  const isCamp = pathname.startsWith(href(lang, '/camp'));
  useEffect(() => {
    document.body.classList.toggle('has-mobile-book', !hidden);
    return () => document.body.classList.remove('has-mobile-book');
  }, [hidden]);
  if (hidden) return null;
  return (
    <div className="mobile-book">
      {isCamp ? (
        <button type="button" className="btn btn-primary" onClick={() => document.getElementById('camp-join')?.scrollIntoView({ behavior: 'smooth' })}>{CAMP.full ? joinFullLabel : joinLabel}</button>
      ) : (
        <Link className="btn btn-primary" href={href(lang, '/book')}>{bookLabel}</Link>
      )}
    </div>
  );
}
