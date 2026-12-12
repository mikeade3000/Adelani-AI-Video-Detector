# Foundational Sales Programme: Online Academy

A complete, self-hostable e-learning programme for **Foundational Sales**:

- **8 modules, 24 video units**, each **under 5 minutes** (about 2–3 minutes; 47 minutes of teaching in total)
- A **presenter avatar ("Baraka")** beside colourful **infographic slides**, as in a professional presentation
- A **male English voice**, with lip-sync, captions, a transcript, and speed and voice controls
- **Real-life animated role-play scenes** inside the videos: shop, office, phone call, café, market and video call
- A **graded quiz after every unit** (5 questions, instant feedback, 70% pass mark, retakes allowed)
- An **interactive branching simulation at the end of every module**, where the learner picks responses and a coach scores them
- A **final exam** (20 random questions) and a **printable certificate** with an ID
- Progress is saved in the learner's browser. Units unlock in order.

No build step, no database, no server code. It is plain HTML, CSS and JavaScript.

---

## 1. Hosting

Upload the whole `foundational-sales-academy/` folder to any static web host:

| Host | How |
|---|---|
| cPanel / shared hosting | Upload the folder contents to `public_html/` (or a subfolder) |
| Netlify / Vercel / Cloudflare Pages | Drag and drop the folder, or connect the repository; no build command needed |
| GitHub Pages | Push the folder and enable Pages |
| Moodle / an LMS | Add as a "File" or "URL" resource pointing to the hosted `index.html` |

Test it locally:

```bash
cd foundational-sales-academy
```

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk also works.

## 2. The voice

The built-in presenter speaks through the browser's speech engine (Web Speech API) and automatically picks the best **male English voice** installed. The preference order is set in `js/content/course.js` → `settings.preferredVoices`:

- **Microsoft Edge** has the most natural male voices: *Ryan (UK)*, *Thomas (UK)*, *Chilemba (Kenya)*, *Andrew* and *Guy*. Recommend Edge to your learners.
- **Chrome** uses *Google UK English Male*. **Safari, iPhone and Mac** use *Daniel*, *Arthur* or *Oliver*.
- Learners can switch voice and speed from the player bar. Male voices are marked ♂.
- To switch back to a female voice, set `voiceGender`, `preferredVoices` and `voiceHints` in `course.js`.

## 3. Upgrading to a real human video avatar (recommended for production)

The built-in presenter is an animated comic-style illustration: a Black man with glasses, a white shirt and tie, a waistcoat and a tan trench coat. For a **photorealistic human presenter**, render the narration with an AI avatar service. The course then plays those clips automatically instead of the built-in presenter, keeping the slides, scenes, captions and quizzes in sync.

1. Export the narration scripts (120 clips, one per slide):
   ```bash
   node tools/export-scripts.js
   ```
   This writes `tools/scripts/all-scripts.csv`, `all-scripts.json` and one `.txt` file per unit.
2. **HeyGen (automatic):** this needs a HeyGen API key and plan.
   ```bash
   export HEYGEN_API_KEY=your_key
   ```
   ```bash
   python3 tools/heygen_generate.py --list-avatars
   ```
   ```bash
   python3 tools/heygen_generate.py --list-voices
   ```
   ```bash
   python3 tools/heygen_generate.py --avatar-id <male_avatar_id> --voice-id <male_english_voice_id>
   ```
   Clips download to `videos/` and `videos/manifest.js` is updated. Use `--only m1u1` to test one unit first.
   **Using a photo of a real presenter:** upload a head-and-shoulders photo to HeyGen as a Photo Avatar (talking photo). It should be a plain light background and a dark blazer, matching the built-in presenter's style. Use a photo you have the rights to, such as a consenting staff member or a licensed stock image. Then:
   ```bash
   python3 tools/heygen_generate.py --list-talking-photos
   ```
   ```bash
   python3 tools/heygen_generate.py --talking-photo-id <id> --voice-id <male_english_voice_id>
   ```
3. **Synthesia, D-ID, Colossyan or any other tool (manual):** paste each script, choose a male presenter with a portrait (9:16) frame, and save each clip as `videos/<clip_id>.mp4` (for example `videos/m1u1-s1.mp4`). Then run:
   ```bash
   python3 tools/heygen_generate.py --manifest-only
   ```

Any slide without a clip falls back to the built-in presenter, so you can upgrade gradually.

## 4. Editing the course

All content lives in `js/content/`:

| File | Contains |
|---|---|
| `course.js` | Title, institution name, presenter name, outcomes, pass mark, exam size, voices, sequential unlocking |
| `m1.js` … `m8.js` | One module each: units → slides (narration in `say`), quizzes, simulation |

**Slide types:** `title`, `cards`, `process`, `stats`, `compare`, `cycle`, `funnel`, `quote`, `scene`, `summary`.
In a `scene` slide, `lines` play in sync with the narration. Each line can trigger an action: `walk`, `nod`, `shake-hands`, `wave`, `point`, `think`, `happy`, or a prop (`phone`, `sign`, `chart`, `product`, `laptop`, `money`). Settings: `office`, `shop`, `phone`, `cafe`, `market`, `online`.

After editing, check that every unit is still under 5 minutes and that the quizzes and simulations are valid:

```bash
node tools/validate.js
```

## 5. Syllabus

| # | Module | Units | Simulation |
|---|---|---|---|
| 1 | The World of Professional Selling | What selling really is · The modern sales professional · Ethics, roles and careers | First customer conversation |
| 2 | Understanding Customers and How They Buy | Buyer psychology · The buying journey · Personas and decision makers | Selling to a buying group |
| 3 | Prospecting and Lead Generation | ICP and lead sources · Multi-channel outreach · Qualifying with BANT | Prospecting call |
| 4 | Communication, Rapport and Listening | First impressions and rapport · Active listening · Questioning and SPIN | SPIN discovery |
| 5 | Needs Analysis and Presenting Solutions | Structuring the meeting · Features, advantages, benefits · Value propositions, stories and demos | Tailored presentation |
| 6 | Handling Objections with Confidence | Why objections happen · The LAER framework · Price, timing, competitor and trust objections | The tough customer |
| 7 | Closing and Win-Win Negotiation | Buying signals and trial closes · Closing techniques · Win-win negotiation | Close and negotiate |
| 8 | Account Management, CRM and Personal Effectiveness | Retention and referrals · CRM, pipeline and metrics · Time, goals and resilience | The account review |

The examples use a Kenyan context (KES, M-Pesa, Nairobi, Mombasa, Kisumu and others). Adjust them in the module files if needed.

## 6. Notes

- Progress, scores and the certificate are stored in the learner's browser (`localStorage`). For central tracking across devices, connect a backend or an LMS (SCORM/xAPI) later. All scoring goes through the `store` object in `js/app.js`.
- Set `settings.sequential: false` in `course.js` to open all units, for example for reviewers or instructors.
- Keyboard: **Space** plays or pauses, **← / →** moves between slides.
