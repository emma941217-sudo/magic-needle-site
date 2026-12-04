'use client';
import { useMemo } from 'react';
import type { Lang } from './config';
import { createT, type Dict } from './translate';

/** Client-component translator. The server passes `dict` (and the English `fallback`) down as props. */
export function useT(lang: Lang, dict: Dict, fallback: Dict) {
  return useMemo(() => createT(lang, dict, fallback), [lang, dict, fallback]);
}
