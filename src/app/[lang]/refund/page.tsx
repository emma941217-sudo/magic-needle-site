import type { Metadata } from 'next';
import { LegalPlaceholder, legalMetadata } from '@/components/ui/Legal';

export const generateMetadata = (a: { params: Promise<{ lang: string }> }): Promise<Metadata> => legalMetadata(a.params, 'refund');
export default function Page({ params }: { params: Promise<{ lang: string }> }) { return <LegalPlaceholder params={params} doc="refund" />; }
