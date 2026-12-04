import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { Icon } from '@/components/ui/Icon';
import { PortraitArt } from '@/components/art/Art';

export const metadata: Metadata = { title: 'Design system', robots: { index: false } };

const SWATCHES: [name: string, hex: string, use: string, dark?: boolean][] = [
  ['Ivory', '#FAF9F6', 'page'], ['Sage mist', '#E8EFE6', 'bands'], ['Oat', '#F3EDE2', 'warm bands'], ['Apricot', '#F8EAE1', 'women, cosmetic, camp'],
  ['Celadon', '#E3EEF0', 'sleep, insurance'], ['Pine ink', '#2B3A2F', 'text only', true], ['Moss', '#4F7A5E', 'buttons, links', true], ['Moss deep', '#3C6049', 'hover, link text', true],
];

/** Reference page for the design system. Internal: not in the sitemap, noindex. */
export default async function DesignSystem({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  return (
    <section className="plain bg-ivory">
      <div className="wrap">
        <h1>Design system</h1>
        <p className="lead prose">Natural healing: warm ivory and sage, rounded forms, one recurring arch (the moon gate), bands that stack like hills. Tokens live in src/styles/00-tokens-base.css.</p>
        <div className="ds-block"><h2>Color</h2>
          <div className="ds-grid">{SWATCHES.map(([name, hex, use, dark]) => <div key={name} className="swatch" style={{ background: hex, color: dark ? '#fff' : '#2B3A2F' }}><b>{name}</b><span style={{ color: 'inherit', opacity: 0.85 }}>{hex}, {use}</span></div>)}</div></div>
        <div className="ds-block"><h2>Type</h2>
          <div className="ds-type">
            <div><small>Display: Young Serif (EN, ES) / Noto Serif SC (中文). Body: Figtree / Noto Sans SC.</small><h1 style={{ margin: 0 }}>Precision classical medicine</h1></div>
            <div><h2 style={{ margin: 0 }}>经典为根，现代力学为用</h2></div><div><h2 style={{ margin: 0 }}>Raíces clásicas, mecánica moderna</h2></div>
            <div><h3 style={{ margin: '0 0 6px' }}>Section title, 24px</h3><p className="prose" style={{ margin: 0 }}>Body copy is 17px with generous leading. Lines stay under 40em so they read comfortably on every screen, in all three languages.</p></div>
          </div></div>
        <div className="ds-block"><h2>Buttons and links</h2><div className="ds-row"><a className="btn btn-primary" href="#">Book online</a><a className="btn btn-quiet" href="#">Services & pricing</a><a className="btn btn-primary btn-sm" href="#">Small</a><a className="link" href="#">Text link</a></div></div>
        <div className="ds-block"><h2>The arch</h2>
          <div className="ds-row">
            <span className="arch-icon" style={{ background: 'var(--sage)' }}><Icon name="needle" /></span><span className="arch-icon" style={{ background: 'var(--apricot)' }}><Icon name="peaks" /></span><span className="arch-icon" style={{ background: 'var(--celadon)' }}><Icon name="book" /></span>
            <div className="doc-portrait" style={{ width: 150, margin: 0 }}><PortraitArt kind="maggie" lang={lang} /></div>
          </div></div>
        <div className="ds-block"><h2>Form fields</h2>
          <div style={{ maxWidth: 420 }}><div className="field"><label htmlFor="ds-a">Email address</label><input id="ds-a" type="email" placeholder="name@example.com" /></div><div className="field"><label htmlFor="ds-b">Chief concern</label><textarea id="ds-b" /></div></div></div>
      </div>
    </section>
  );
}
