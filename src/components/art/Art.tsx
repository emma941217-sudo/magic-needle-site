import type { Lang } from '@/i18n/config';
import { campInner, heroInner, mapInner, portraitInner, productInner, SPRITE, wellnessInner } from './markup';

const Svg = ({ viewBox, inner, label, slice, ...rest }: { viewBox: string; inner: string; label?: string; slice?: boolean; className?: string; 'data-photo-placeholder'?: string }) => (
  <svg viewBox={viewBox} preserveAspectRatio={slice ? 'xMidYMid slice' : undefined} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} focusable="false" dangerouslySetInnerHTML={{ __html: inner }} {...rest} />
);

/** Defines the shared leaf shape used by the illustrations. Render once, in the layout. */
export const ArtSprite = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: SPRITE }} />;

export const HeroArt = ({ label, play }: { label: string; play: boolean }) => (
  <div className={`hero-art${play ? ' play' : ''}`}><Svg viewBox="0 0 520 640" inner={heroInner} label={label} /></div>
);
export const PortraitArt = ({ kind, lang }: { kind: 'eason' | 'maggie'; lang: Lang }) => (
  <Svg viewBox="0 0 340 425" inner={portraitInner(kind, lang === 'zh')} slice data-photo-placeholder={kind} />
);
export const CampArt = ({ label }: { label: string }) => <div className="camp-art"><Svg viewBox="0 0 420 520" inner={campInner} label={label} /></div>;
export const WellnessArt = ({ label }: { label: string }) => <div className="camp-art"><Svg viewBox="0 0 420 520" inner={wellnessInner} label={label} /></div>;
export const MapArt = ({ label }: { label: string }) => <Svg viewBox="0 0 500 400" inner={mapInner} label={label} slice />;
export const ProductArt = ({ kind, label }: { kind: string; label?: string }) => <Svg viewBox="0 0 240 300" inner={productInner(kind)} label={label} />;
