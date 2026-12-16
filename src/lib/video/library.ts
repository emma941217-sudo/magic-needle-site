import 'server-only';
import { open, stat } from 'node:fs/promises';
import path from 'node:path';
import { getCourses, getVideos } from '@/content';
import type { VideoSource } from '@/lib/schemas';

/** Videos stay outside /public, so no URL reaches them except the checked stream route. */
const dir = () => process.env.VIDEO_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), 'private-videos');
const TYPES = { mp4: 'video/mp4', webm: 'video/webm' } as const;

/** File name (without extension) for something in the catalog, or null if it does not exist. Never built from raw user input. */
export async function videoKey(s: VideoSource): Promise<string | null> {
  if (s.kind === 'video') return (await getVideos()).find((v) => v.id === s.id)?.id ?? null;
  const c = (await getCourses()).find((x) => x.id === s.courseId);
  return c && s.index < c.eps.length ? `course-${c.id}-lesson-${s.index + 1}` : null;
}

export async function findVideo(key: string): Promise<{ file: string; size: number; type: string } | null> {
  if (!/^[a-z0-9-]+$/.test(key)) return null;
  for (const [ext, type] of Object.entries(TYPES)) {
    const file = path.join(/* turbopackIgnore: true */ dir(), `${key}.${ext}`);
    const s = await stat(file).catch(() => null);
    if (s?.isFile() && s.size > 0) return { file, size: s.size, type };
  }
  return null;
}

export async function streamFile(file: string, start: number, end: number): Promise<ReadableStream<Uint8Array>> {
  const handle = await open(file, 'r');
  let pos = start;
  return new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      try {
        const buf = new Uint8Array(Math.min(256 * 1024, end - pos + 1));
        const { bytesRead } = buf.length ? await handle.read(buf, 0, buf.length, pos) : { bytesRead: 0 };
        if (!bytesRead) { await handle.close(); ctrl.close(); return; }
        pos += bytesRead;
        ctrl.enqueue(buf.subarray(0, bytesRead));
      } catch (e) { await handle.close().catch(() => {}); ctrl.error(e); }
    },
    async cancel() { await handle.close().catch(() => {}); },
  });
}
