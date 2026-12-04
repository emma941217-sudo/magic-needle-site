import type { ReactNode } from 'react';
import type { Lang } from '@/i18n/config';
import { Icon } from './Icon';
import { Lk } from './Lk';

export const PageHead = ({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) => (
  <section className="page-head bg-ivory">
    <div className="wrap"><h1>{title}</h1>{lead ? <p className="lead">{lead}</p> : null}{children}</div>
  </section>
);

export const CtaBand = ({ title, tint = 'sage', hill = 'hill-b', children }: { title: ReactNode; tint?: string; hill?: string; children: ReactNode }) => (
  <section className={`band band--tight bg-${tint} ${hill}`}>
    <div className="wrap cta-row"><h2>{title}</h2><div className="actions">{children}</div></div>
  </section>
);

export const CheckList = ({ items }: { items: string[] }) => (
  <ul className="checks">{items.map((i) => <li key={i}><Icon name="leaf" /><span>{i}</span></li>)}</ul>
);

export const Btn = ({ lang, to, query, kind = 'primary', small, children }: { lang: Lang; to: string; query?: Record<string, string | number | undefined>; kind?: 'primary' | 'quiet'; small?: boolean; children: ReactNode }) => (
  <Lk lang={lang} to={to} query={query} className={`btn btn-${kind}${small ? ' btn-sm' : ''}`}>{children}</Lk>
);

export const Flow = ({ steps, numbered = true }: { steps: { t?: string; d: string }[]; numbered?: boolean }) => (
  <ol className="flow">
    {steps.map((s, i) => (
      <li key={i}><span className="flow-n" aria-hidden="true">{numbered ? i + 1 : ''}</span><div>{s.t ? <h3>{s.t}</h3> : null}<p>{s.d}</p></div></li>
    ))}
  </ol>
);
