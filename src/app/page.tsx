import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEFAULT_LANG, LANG_COOKIE, isLang } from '@/i18n/config';

/** "/" goes to the language the visitor last chose, otherwise English. The browser language is deliberately not used (blueprint §3). */
export default async function Root() {
  const saved = (await cookies()).get(LANG_COOKIE)?.value ?? '';
  redirect(`/${isLang(saved) ? saved : DEFAULT_LANG}`);
}
