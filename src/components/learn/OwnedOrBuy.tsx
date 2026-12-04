'use client';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useLearn } from '@/stores/learn';
import { useUi } from '@/stores/ui';

/** Shows "Unlocked" when the visitor already owns the course, otherwise the buy button. */
export function OwnedOrBuy({ courseId, ownedLabel, children }: { courseId: number; ownedLabel: string; children: ReactNode }) {
  const owned = useLearn((s) => s.owned.includes('all') || s.owned.includes(courseId));
  const openBuy = useUi((s) => s.openBuy);
  return owned
    ? <span className="owned"><Icon name="check" />{ownedLabel}</span>
    : <button type="button" className="btn btn-quiet btn-sm" onClick={() => openBuy(`course-${courseId}`)}>{children}</button>;
}
