import Link from 'next/link';
import type { ComponentProps } from 'react';
import type { Lang } from '@/i18n/config';
import { href } from '@/lib/format';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { lang: Lang; to: string; query?: Record<string, string | number | undefined | null> };

/** Language-aware internal link: <Lk lang="zh" to="/shop" query={{ goal: 'sleep' }}> -> /zh/shop?goal=sleep */
export function Lk({ lang, to, query, ...rest }: Props) {
  return <Link href={href(lang, to, query)} {...rest} />;
}
