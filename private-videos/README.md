# Protected videos

Put video files here (`.mp4`, H.264 + AAC, or `.webm`). They are never public: the site streams them through `/api/video/stream`, which checks access first. Do not put videos in `public/`.

| File name | Plays on |
| --- | --- |
| `vid-01.mp4` | Explainer video with that id in `src/content/data/videos.json` |
| `course-2-lesson-1.mp4` | Course id 2, lesson 1 (ids are in `src/content/data/courses.json`; lesson 1 is free) |

No restart needed. Set `VIDEO_DIR` to keep the files somewhere else. Video files are git-ignored.
