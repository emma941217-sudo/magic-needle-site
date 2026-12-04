import type { Loc } from '@/i18n/translate';

export type Tint = 'sage' | 'oat' | 'apricot' | 'celadon' | 'ivory';
export type DoctorKey = 'eason' | 'maggie';

export interface Service { id: string; min: number; price: number; tint: Tint; name: Loc; desc: Loc }
export interface Addon { id: string; min: number; price: number; perArea?: boolean; name: Loc }
export interface ServicesData { main: Service[]; standalone: Service[]; addons: Addon[] }

export type PurchasableKind = 'package' | 'plan' | 'course' | 'bundle';
export interface Purchasable { kind: PurchasableKind; price: number; days?: number; name: Loc; note?: Loc }

export interface Payer { id: string; name: string; contract: 'none' | 'applied' | 'effective' }
export interface PayersData { carriers: string[]; payers: Payer[] }

export type ArtKind = 'tin' | 'box' | 'jar' | 'pack' | 'device' | 'stone' | 'comb' | 'pouch' | 'roller' | 'balm' | 'sachet' | 'robe' | 'kettle' | 'journal';
export type Goal = 'sleep' | 'digestion' | 'relax' | 'warmth';
export interface ShopCategory { id: 1 | 2 | 3 | 4 | 5; slug: string; tint: Tint }
export interface ShopProduct {
  sku: number; slug: string; cat: 1 | 2 | 3 | 4; price: number; tags: Goal[]; sub: boolean; art: ArtKind; ext: boolean;
  name: Loc; short: Loc; spec: Loc; pack?: Loc; material?: Loc; ingr?: Loc<string[]>;
  cert?: string[]; sizes?: string[]; related: number[];
  clinic?: { path: string; k: string; q?: Record<string, string> };
}
export interface ShopData { categories: ShopCategory[]; goals: Goal[]; products: ShopProduct[] }

export interface Column { id: 1 | 2 | 3 | 4; tint: Tint; name: Loc; pos: Loc }
export type ArticleBlock = ['p' | 'h', string] | ['ol' | 'ul', string[]];
export interface Article { slug: string; col: number; author: 'eason' | 'maggie'; title: Loc; summary: Loc; body: ArticleBlock[] }
export interface Topic { col: number; t: Loc }
export interface BlogData { columns: Column[]; articles: Article[]; topics: Topic[] }

export interface Video { id: string; course: number; motif: string; link?: string; title: Loc; key: Loc }

export interface Episode { min: number | null; t: Loc }
export interface Course {
  id: number; slug: string; launch: number; regular: number; tint: Tint; icon: string; who: DoctorKey[];
  title: Loc; tag: Loc; lead: Loc; eps: Episode[];
}

export interface Workshop { id: 'culinary' | 'aroma' | 'qigong'; min: number; price: number; tint: Tint; icon: string; name: Loc; gift: Loc; does: Loc<string[]> }

export interface TourDay { d: string; t: Loc; x: Loc }
export interface Tour { id: 'taiwan' | 'china'; days: number; nights: number; tint: Tint; name: Loc; tag: Loc; itin: TourDay[] }
