import { videoSessionSchema } from '@/lib/schemas';
import { fail, ok, readJson } from '@/lib/api';
import { signingSecret } from '@/lib/secret';
import { signToken } from '@/lib/signing';
import { findVideo, videoKey } from '@/lib/video/library';
import { ensureViewer, owns, viewerCode } from '@/lib/video/viewer';

/** Longer than any lesson. The link is also tied to the viewer cookie, so a copied link is useless elsewhere even while it is valid. */
const TTL_SECONDS = 2 * 3600;

/** POST /api/video/session: checks access, then returns a short-lived streaming link. 403 locked = not bought; 404 not_published = no file yet. */
export async function POST(req: Request) {
  const body = await readJson(req, videoSessionSchema);
  if ('error' in body) return body.error;
  const src = body.data;
  const key = await videoKey(src);
  if (!key) return fail('not_found', 'Video not found.', 404);
  const secret = signingSecret(), viewer = await ensureViewer();
  if (!secret || !viewer) return fail('unavailable', 'Video is not configured.', 503);
  // Public explainers and the first lesson of each course are free.
  if (src.kind === 'lesson' && src.index > 0 && !owns(viewer, src.courseId)) return fail('locked', 'This lesson is part of the full course.', 403);
  if (!(await findVideo(key))) return fail('not_published', 'This video is not published yet.', 404);
  const token = signToken({ key, sid: viewer.sid }, 'video', secret, TTL_SECONDS);
  return ok({ url: `/api/video/stream/${key}?t=${token}`, watermark: viewerCode(viewer) });
}
