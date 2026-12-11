# SQL Quest — narrated video tutorials

Three screen-recorded tutorials with a male voice-over, recorded from the real application (Cloudflare version, demo data):

| Video | Length | Covers |
|---|---|---|
| `videos/student.mp4` | ~8 min | Sign-up and join code, dashboard, world map, lessons, quiz and SQL challenges, Run vs Submit, feedback, lives, hints, drag and drop, boss battle, badges, leaderboard, peer review, team missions, profile |
| `videos/teacher.mp4` | ~6 min | Dashboard, creating a class and join code, students, assignments, teams, every analytics panel, writing a challenge and a lesson, previewing worlds, Help |
| `videos/admin.mp4` | ~5 min | Changing the admin password, overview, users (search, create a teacher, roles, reset, disable), content visibility, badges, settings, backups, Help |

Each video has English subtitles built in (switch them on in your player), plus a separate `.srt` file, and the full
narration script (`*-narration.md`) with timings.

The narrator is a neural text-to-speech voice ("Ryan", US English male, from the open-source
[Piper](https://github.com/rhasspy/piper) project), generated locally.

**Voice licence:** the Ryan voice was trained on the RyanSpeech dataset, licensed
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
([model card](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_US/ryan/high/MODEL_CARD)): suitable for
non-commercial, educational use with attribution ("Narration voice: Piper TTS, Ryan voice, RyanSpeech dataset,
CC BY-NC-SA 4.0"). For commercial use, re-record with a voice whose licence allows it (check each voice's model card)
or with a human narrator reading the `*-narration.md` scripts.

## Re-recording (for example after changing the game, or to use another voice)

Requirements: Node.js, [Playwright](https://playwright.dev) with Chromium, `ffmpeg`, and Piper with a voice model.

```bash
# 1. Start SQL Quest with FRESH demo data (Cloudflare version):
cd cloudflare && npx wrangler dev -c wrangler.jsonc -c grader/wrangler.jsonc --var SEED_DEMO:true --persist-to /tmp/tutorial-data
# 2. In another terminal, from the repository root (record student, then teacher, then admin — in that order):
PIPER=/path/to/piper VOICE=/path/to/en_US-ryan-high.onnx node tutorials/make.mjs student tutorials/videos
```

- `scenes.mjs` holds every scene: the narration (`say`) and the on-screen actions (`act`). Edit the narration there.
  Acronyms are spelled with spaces ("S Q L", "X P") so the voice reads them as letters.
- `node tutorials/dryrun.mjs` runs all the on-screen actions quickly, without recording, to check they still work.
- Other Piper voices: for example `en_GB-alan-medium` (British male) or `en_US-joe-medium`, from
  [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices).
