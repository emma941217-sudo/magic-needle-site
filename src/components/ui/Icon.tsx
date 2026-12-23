// Static line icons. The path strings are our own constants (never user input), so injecting them is safe.
const ICON: Record<string, string> = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chat: '<path d="M12 4c5 0 8.5 3 8.5 7s-3.5 7-8.5 7c-.9 0-1.800-.1-2.600-.3L5 20l.9-3.500C4.400 15.200 3.500 13.200 3.500 11c0-4 3.500-7 8.500-7z"/><path d="M8.500 11h.01M12 11h.01M15.500 11h.01"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>',
  cart: '<path d="M4 5h2.2l1.7 10h9.4l1.7-7H7.2"/><circle cx="10" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  leaf: '<path d="M5 15c0-7 5-10 14-10 0 9-4 14-10 14-3 0-4-2-4-4z"/><path d="M5 20c3-5 7-9 12-12"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  phone: '<path d="M6.2 4h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2C10.7 19 5 13.3 5 6a2 2 0 0 1 1.2-2z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  needle: '<path d="M4 20L17 7"/><circle cx="18.6" cy="5.4" r="1.6"/><path d="M8 16l-2.2-2.2M11 13l-2.2-2.2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  bag: '<path d="M6 9h12l-1 11H7L6 9z"/><path d="M9 9V7.5a3 3 0 0 1 6 0V9"/>',
  book: '<path d="M3 5.5C6 4 9 4.5 12 6.5c3-2 6-2.5 9-1v13c-3-1.5-6-1-9 1-3-2-6-2.5-9-1z"/><path d="M12 6.5v13"/>',
  peaks: '<path d="M3 19l6-10 4 6 2-3 6 7z"/><circle cx="17" cy="6" r="2"/>',
  channel: '<path d="M3 14c3-7 6 6 9-1s6 6 9-1"/><circle cx="5.2" cy="8.4" r="1.1"/><circle cx="18.6" cy="8" r="1.1"/>',
  chrono: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/><path d="M12 3.5V5M12 19v1.5M3.5 12H5M19 12h1.5"/>',
  tung: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  fascia: '<path d="M4 7c5 3 11 3 16 0M4 12c5 3 11 3 16 0M4 17c5 3 11 3 16 0"/>',
  moxa: '<path d="M12 3c3 4 5.5 6 5.5 10a5.5 5.5 0 0 1-11 0c0-2.2 1.2-3.6 2.4-4.8.4 2 1.4 2.7 2.4 2.7C11 8.8 11 6 12 3z"/>',
  bath: '<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2z"/><path d="M7 12V7a2.5 2.5 0 0 1 5 0M8 3.5c0 1 1 1 1 2"/>',
};

export type IconName = keyof typeof ICON;

export function Icon({ name, className = '' }: { name: IconName | string; className?: string }) {
  return (
    <svg className={`icon ${className}`.trim()} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: ICON[name] ?? '' }} />
  );
}
