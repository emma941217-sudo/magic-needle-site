'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LearnState {
  /** Course ids the visitor can watch in full. 'all' = the bundle. PLACEHOLDER: the real source of truth is the server (entitlements granted by the Stripe webhook). */
  owned: (number | 'all')[];
  done: Record<number, number[]>;
  grant: (item: string) => void;
  toggleDone: (courseId: number, index: number) => void;
}

export const useLearn = create<LearnState>()(
  persist(
    (set) => ({
      owned: [],
      done: {},
      grant: (item) =>
        set((s) => {
          const id = item === 'bundle' ? 'all' : Number(item.replace('course-', ''));
          return s.owned.includes(id) ? s : { owned: [...s.owned, id] };
        }),
      toggleDone: (courseId, index) =>
        set((s) => {
          const cur = s.done[courseId] ?? [];
          return { done: { ...s.done, [courseId]: cur.includes(index) ? cur.filter((i) => i !== index) : [...cur, index] } };
        }),
    }),
    { name: 'mn-learn', skipHydration: true },
  ),
);
