'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** Thin wrapper over the native <dialog>: focus trap, Escape and backdrop come from the browser. */
export function Modal({ open, onClose, labelledBy, id, className, children }: { open: boolean; onClose: () => void; labelledBy: string; id?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} id={id} className={className} aria-labelledby={labelledBy} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {children}
    </dialog>
  );
}
