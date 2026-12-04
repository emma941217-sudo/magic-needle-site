import type { Metadata } from 'next';
import { langOf } from '@/i18n/params';
import { getT } from '@/i18n/server';
import { loc } from '@/i18n/translate';
import { getServices } from '@/content';
import { SITE } from '@/config/site';
import { money } from '@/lib/format';
import { Lk } from '@/components/ui/Lk';
import { Rich } from '@/components/ui/Rich';
import { Icon } from '@/components/ui/Icon';
import { Btn } from '@/components/ui/Page';
import { CampArt, HeroArt, MapArt, PortraitArt } from '@/components/art/Art';

interface Way { k: 'clinic' | 'shop' | 'learn' | 'exp'; icon: string; tint: string; title: string; text: string; cta: string }
interface Principle { icon: string; title: string; text: string }
interface Faq { q: string; a: string }
interface Doc { name: string; role: string; focus: string; bio: string; cred: string; btnMeet: string; btnBook: string }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['home']);
  return { title: { absolute: t('home.title') } };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const { t } = await getT(lang, ['common', 'home', 'svc']);
  const { main } = await getServices();
  const dest = { clinic: '/clinic', shop: '/shop', learn: '/blog', exp: '/workshops' };
  const docs: [('eason' | 'maggie'), string][] = [['eason', 'eason-wan'], ['maggie', 'maggie-koo']];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="hero-place">{t('home.hero.place')}</p>
            <h1><Rich text={t('home.hero.title')} /></h1>
            <p className="hero-lead">{t('home.hero.lead')}</p>
            <div className="hero-actions">
              <Btn lang={lang} to="/book">{t('home.hero.book')}</Btn>
              <Btn lang={lang} to="/services" kind="quiet">{t('home.hero.services')}</Btn>
            </div>
            <ul className="hero-facts">
              {t<string[]>('home.hero.facts').map((f, i) => <li key={f}><Icon name={['shield', 'calendar', 'clock'][i]} /><span>{f}</span></li>)}
            </ul>
          </div>
          <HeroArt label={t('home.hero.alt')} play />
        </div>
      </section>

      <section className="band bg-oat hill-a" aria-labelledby="ways-h">
        <div className="wrap">
          <div className="section-head"><h2 id="ways-h">{t('home.ways.title')}</h2></div>
          <div className="ways">
            {t<Way[]>('home.ways.items').map((w) => (
              <Lk key={w.k} lang={lang} to={dest[w.k]} className={`way way--${w.tint}`}>
                <span className="arch-icon way-icon"><Icon name={w.icon} /></span>
                <h3>{w.title}</h3><p>{w.text}</p><span className="link">{w.cta}</span>
              </Lk>
            ))}
          </div>
        </div>
      </section>

      <section className="band bg-ivory hill-b" aria-labelledby="approach-h">
        <div className="wrap approach">
          <div className="approach-intro"><h2 id="approach-h">{t('home.approach.title')}</h2><p className="lead prose">{t('home.approach.lead')}</p></div>
          <ul className="principles">
            {t<Principle[]>('home.approach.items').map((p) => (
              <li key={p.title} className="principle"><Icon name={p.icon} /><div><h3>{p.title}</h3><p>{p.text}</p></div></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band bg-sage hill-c" aria-labelledby="docs-h">
        <div className="wrap">
          <div className="section-head"><h2 id="docs-h" className="prose">{t('home.docs.title')}</h2></div>
          <div className="docs">
            {docs.map(([key, slug]) => {
              const d = t<Doc>(`home.docs.${key}`);
              return (
                <article key={key} className="doc">
                  <div className="doc-portrait"><PortraitArt kind={key} lang={lang} /></div>
                  <h3><Rich text={d.name} /></h3><p className="doc-role">{d.role}</p><p className="doc-focus">{d.focus}</p>
                  <p className="doc-bio">{d.bio}</p><p className="doc-cred">{d.cred}</p>
                  <div className="doc-actions">
                    <Btn lang={lang} to="/book" query={{ doctor: key }} small>{d.btnBook}</Btn>
                    <Lk lang={lang} to={`/doctors/${slug}`} className="link">{d.btnMeet}</Lk>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band bg-ivory hill-a" aria-labelledby="svc-h">
        <div className="wrap menu-wrap">
          <div className="menu-intro">
            <h2 id="svc-h">{t('home.services.title')}</h2><p className="lead">{t('home.services.lead')}</p>
            <p className="menu-more"><Lk lang={lang} to="/services" className="link">{t('home.services.more')}</Lk></p>
          </div>
          <div>
            <ul className="menu-list">
              {main.map((s) => (
                <li key={s.id} className="menu-row">
                  <div className="menu-main"><h3>{loc(s.name, lang)}</h3><p>{loc(s.desc, lang)}</p></div>
                  <div className="menu-meta"><span className="menu-price">{money(s.price)}</span><span className="menu-min">{s.min} {t('home.services.min')}</span></div>
                  <Lk lang={lang} to="/book" query={{ service: s.id }} className="btn btn-quiet btn-sm menu-book" aria-label={`${t('home.services.book')}: ${loc(s.name, lang)}`}>{t('home.services.book')}</Lk>
                </li>
              ))}
            </ul>
            <div className="packs">
              {([['p5', 'sage'], ['p10', 'apricot']] as const).map(([k, tint]) => (
                <div key={k} className={`pack pack--${tint}`}>
                  <h3>{t(`home.services.${k}.t`)}</h3><div className="pack-price">{t(`home.services.${k}.price`)}</div><p>{t(`home.services.${k}.n`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band bg-apricot hill-b" aria-labelledby="camp-h">
        <div className="wrap camp">
          <div>
            <h2 id="camp-h">{t('home.camp.title')}</h2><p className="prose">{t('home.camp.text')}</p>
            <ul className="camp-list">{t<string[]>('home.camp.items').map((i) => <li key={i}><Icon name="leaf" /><span>{i}</span></li>)}</ul>
            <p className="camp-note">{t('home.camp.note')}</p>
            <div className="camp-actions"><Btn lang={lang} to="/camp">{t('home.camp.cta')}</Btn><Lk lang={lang} to="/workshops" className="link">{t('home.camp.ws')}</Lk></div>
          </div>
          <CampArt label={t('home.camp.alt')} />
        </div>
      </section>

      <section className="band band--tight bg-celadon hill-c" aria-labelledby="ins-h">
        <div className="wrap ins">
          <div><h2 id="ins-h">{t('home.ins.title')}</h2><p>{t('home.ins.text')}</p></div>
          <Btn lang={lang} to="/insurance">{t('home.ins.cta')}</Btn>
        </div>
      </section>

      <section className="band bg-ivory hill-a" aria-labelledby="faq-h">
        <div className="wrap faq">
          <h2 id="faq-h">{t('home.faq.title')}</h2>
          <div className="faq-list">
            {t<Faq[]>('home.faq.items').map((f) => <details key={f.q} className="faq-item"><summary>{f.q}</summary><div><p>{f.a}</p></div></details>)}
          </div>
        </div>
      </section>

      <section className="band bg-sage hill-b" aria-labelledby="visit-h">
        <div className="wrap visit">
          <div>
            <h2 id="visit-h">{t('home.visit.title')}</h2>
            <address>
              <div><Icon name="pin" /><span><strong>{SITE.name}</strong><br />{SITE.street}, {SITE.cityLine}</span></div>
              <div><Icon name="phone" /><a className="link" href={SITE.phoneHref}>{SITE.phone}</a></div>
              <div><Icon name="clock" /><span>{t('home.visit.hours')}<br />{t('home.visit.appt')}</span></div>
            </address>
            <div className="visit-actions">
              <a className="btn btn-primary" href={SITE.mapsHref} target="_blank" rel="noopener noreferrer">{t('home.visit.maps')}</a>
              <a className="btn btn-quiet" href={SITE.phoneHref}>{t('home.visit.call')}</a>
            </div>
          </div>
          <div className="map"><MapArt label={t('home.visit.mapAlt')} /><div className="map-chip">{SITE.street}</div></div>
        </div>
      </section>
    </>
  );
}
