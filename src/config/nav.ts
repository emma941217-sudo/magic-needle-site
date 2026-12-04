export interface NavGroup { key: string; items?: [path: string, label: string][]; path?: string }

/** Main navigation (blueprint §2). Labels are keys in common.nav. */
export const NAV: NavGroup[] = [
  { key: 'clinic', items: [['/clinic', 'about'], ['/doctors', 'doctors'], ['/services', 'services'], ['/insurance', 'insurance']] },
  { key: 'shop', items: [['/shop', 'shopAll'], ['/shop/herbal-nutrition', 'c1'], ['/shop/meridian-tools', 'c2'], ['/shop/botanical-living', 'c3'], ['/shop/cultural-living', 'c4'], ['/shop/clinic-exclusive', 'c5']] },
  { key: 'learn', items: [['/blog', 'blog'], ['/videos', 'videos'], ['/courses', 'courses']] },
  { key: 'experiences', items: [['/workshops', 'workshops'], ['/camp', 'camp'], ['/tours', 'tours']] },
  { key: 'contact', path: '/contact' },
];

export const LEGAL: [path: string, label: string][] = [
  ['/privacy', 'privacy'], ['/terms', 'terms'], ['/npp', 'npp'], ['/refund', 'refund'], ['/accessibility', 'access'],
];

/** Keys the header, footer and dialogs need from the dictionary. */
export const CHROME_KEYS = ['common', 'shop.cart', 'shop.pdp.each', 'buy', 'learn.crs.preview'];
