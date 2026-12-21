import { ok } from '@/lib/api';
import { readViewer } from '@/lib/video/viewer';

/** GET /api/video/access: the courses this browser may watch, so the page shows the same as the server enforces. Never creates a cookie. */
export async function GET() {
  return ok({ owned: (await readViewer())?.owned ?? [] });
}
