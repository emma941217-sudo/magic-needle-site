import 'server-only';
import { createT, type Dict } from './translate';
import { DEFAULT_LANG, type Lang, type Namespace } from './config';

async function load(lang: Lang, ns: Namespace) {
  return (await import(`./messages/${lang}/${ns}.json`)).default as Record<string, unknown>;
}

/** Load namespaces for a language (English is always loaded as the fallback). */
export async function getDict(lang: Lang, namespaces: Namespace[]): Promise<{ dict: Dict; fallback: Dict }> {
  const dict: Dict = {};
  const fallback: Dict = {};
  await Promise.all(
    namespaces.map(async (ns) => {
      dict[ns] = await load(lang, ns);
      fallback[ns] = lang === DEFAULT_LANG ? dict[ns] : await load(DEFAULT_LANG, ns);
    }),
  );
  return { dict, fallback };
}

/** Server-component helper: `const { t, dict, fallback } = await getT(lang, ['common', 'home'])`.
 *  Pass `dict` and `fallback` to client components that need translations. */
export async function getT(lang: Lang, namespaces: Namespace[]) {
  const { dict, fallback } = await getDict(lang, namespaces);
  return { t: createT(lang, dict, fallback), dict, fallback };
}
