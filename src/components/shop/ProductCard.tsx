import type { Lang } from '@/i18n/config';
import { loc } from '@/i18n/translate';
import type { ShopCategory, ShopProduct } from '@/content/types';
import { money } from '@/lib/format';
import { ProductArt } from '@/components/art/Art';
import { Lk } from '@/components/ui/Lk';

export function ProductCard({ p, cat, lang, subLabel }: { p: ShopProduct; cat: ShopCategory; lang: Lang; subLabel: string }) {
  return (
    <Lk lang={lang} to={`/shop/p/${p.slug}`} className="pcard">
      <div className={`pimg tint-${cat.tint}`}><ProductArt kind={p.art} /></div>
      <h3>{loc(p.name, lang)}</h3><p className="pshort">{loc(p.short, lang)}</p>
      <div className="pmeta"><span className="pprice">{money(p.price)}</span>{p.sub && <span className="psub">{subLabel}</span>}</div>
    </Lk>
  );
}
