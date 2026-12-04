'use client';
import { useState } from 'react';
import type { Lang } from '@/i18n/config';
import { postJson } from '@/lib/api-client';

export function NewsletterForm({ lang, label, subscribe, done }: { lang: Lang; label: string; subscribe: string; done: string }) {
  const [status, setStatus] = useState('');
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      const email = new FormData(e.currentTarget).get('email');
      const res = await postJson('/api/newsletter', { email, lang });
      setStatus(res.ok ? done : res.message);
    }}>
      <label className="sr-only" htmlFor="news-email">{label}</label>
      <div className="news-row">
        <input id="news-email" type="email" name="email" autoComplete="email" placeholder={label} required />
        <button className="btn btn-primary" type="submit">{subscribe}</button>
      </div>
      <p className="status" role="status">{status}</p>
    </form>
  );
}
