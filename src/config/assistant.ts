/**
 * Website AI assistant: settings that are safe to ship to the browser.
 * Server-only settings (model, API key, caps) are read from the environment in src/app/api/assistant/route.ts.
 */
export const ASSISTANT = {
  /** Largest single message a visitor can send, in characters. */
  maxChars: 800,
  /** Largest number of messages sent to the model per request (the last N of the conversation). */
  maxMessages: 12,
  /**
   * Pages where the assistant is NOT shown. Booking, insurance and staff (visit note) pages collect protected health information,
   * so no third-party AI service is placed on them (docs/ARCHITECTURE.md, PHI boundary). Checkout is excluded
   * to keep payment pages free of extra scripts and distractions.
   */
  hiddenPaths: ['/book', '/insurance', '/checkout', '/staff'] as const,
} as const;
