import { fail } from '@/lib/api';
import { signingSecret } from '@/lib/secret';
import { verifyToken } from '@/lib/signing';
import { findVideo, streamFile } from '@/lib/video/library';
import { parseRange } from '@/lib/video/range';
import { readViewer } from '@/lib/video/viewer';

/** GET /api/video/stream/:id?t=… plays only for the browser the link was made for, and only inside a player on this site. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const secret = signingSecret(), viewer = await readViewer();
  const token = secret && verifyToken<{ key: string; sid: string }>(new URL(req.url).searchParams.get('t'), 'video', secret);
  if (!token || !viewer || token.key !== id || token.sid !== viewer.sid) return fail('link_expired', 'This link is not valid.', 403);

  // Browsers say what a request is for. Refuses opening the link in a tab, "save link as", and embedding on other sites.
  const dest = req.headers.get('sec-fetch-dest'), site = req.headers.get('sec-fetch-site');
  if ((dest && dest !== 'video') || (site && site !== 'same-origin')) return fail('player_only', 'This video plays on the website only.', 403);

  const video = await findVideo(id);
  if (!video) return fail('not_published', 'This video is not published yet.', 404);
  const range = parseRange(req.headers.get('range'), video.size);
  const headers: Record<string, string> = {
    'Content-Type': video.type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store',
    'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Disposition': 'inline', 'X-Content-Type-Options': 'nosniff',
  };
  if (range === 'invalid') return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${video.size}` } });
  const { start, end } = range ?? { start: 0, end: video.size - 1 };
  headers['Content-Length'] = String(end - start + 1);
  if (range) headers['Content-Range'] = `bytes ${start}-${end}/${video.size}`;
  return new Response(await streamFile(video.file, start, end), { status: range ? 206 : 200, headers });
}
