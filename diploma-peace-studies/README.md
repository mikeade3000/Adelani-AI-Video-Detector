# Diploma in Conflict Resolution and Peace Studies — Online Learning Platform

A self-contained online programme for the two-year, four-semester **Diploma in Conflict Resolution and Peace Studies** (UHEQF Level 5, CBET).
Baraka, an animated human-style facilitator, presents colourful infographic slides with a male English voice.
Every unit is under 5 minutes and ends with a graded quiz. Each course also has a branching case simulation and an end-of-course examination.

The site does not name any institution. Only the diploma title appears.

## What is included

| Area | Details |
|---|---|
| Programme page | Overview, competency domains, 10 programme learning outcomes, structure, assessment rules, progression, CGPA classification, community engagement, careers |
| 21 official courses | All course codes, titles, credit and notional hours, descriptions, competences, outcomes, topics and subtopics, delivery, assessment and reading lists, generated from the curriculum (`js/content/courses.js`) |
| Video lessons | One unit per official subtopic: about 5 slides with narration, real-life animated scenes and a 5-question quiz with explanations |
| Case simulation | A branching role-play per course, recorded as the *case study analysis* (5%) |
| Course exam | 20 random questions drawn from the course, pass mark 66% (the two-thirds competence threshold) |
| Results record | Online components per semester (tests /10, case /5, online exam) |
| Statement | A printable *Statement of Online Course Completion*. It records online learning only. |

The facilitator assesses practical/field assignments, projects, portfolio and participation offline. The institution administers the official end-of-semester examination.

**Lesson status:** DCR 51101 *Introduction to Peace and Conflict Resolution Studies* is complete: 12 units, about 26 minutes of teaching, a simulation and the exam.
The other courses show their full official specification and are marked "Lessons in development".

## Hosting

The site is static (HTML, CSS and JavaScript), with no server code or build step. Upload the folder to any web host, such as cPanel `public_html`, Netlify, GitHub Pages, Apache or Nginx.
To test locally:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. Learner progress is saved in the browser's localStorage.

## Adding lessons for another course

1. Create `js/content/lessons/<code>.js`, for example `dds51103.js`:
   ```js
   window.LESSONS['DDS 51103'] = {
     units: [ { id: 'dds51103-u1', topic: 0, title: '…', slides: [ … ], quiz: [ … ] }, … ],
     simulation: { title, customer: { name, role, emoji }, brief, start: 'n1', nodes: { … } },
     exam: [ /* optional extra exam questions */ ],
   };
   ```
   `topic` is the index (0–3) of the official topic the unit belongs to. See `dcr51101-a.js` and `dcr51101-b.js` for every slide type: title, cards, process, stats, compare, cycle, funnel, quote, scene and summary.
2. Add a `<script>` tag for the file in `index.html`, before `videos/manifest.js`.
3. Run `node tools/validate.js`. It checks unit length (under 5 minutes), quiz answers, the exam pool, simulation links, topic indexes and the script tags.

## Real human-avatar video (optional)

The animated presenter works with no setup. To replace it with real avatar video clips, follow these steps:

```bash
node tools/export-scripts.js                 # writes tools/scripts/ (CSV, JSON, TXT per unit)
export HEYGEN_API_KEY=...                    # your own key
python3 tools/heygen_generate.py --list-avatars
python3 tools/heygen_generate.py --avatar-id <ID> --voice-id <ID>
```

This creates `videos/<unit>-s<n>.mp4` and updates `videos/manifest.js`. Each slide then plays its clip in Baraka's panel. You can also paste the exported scripts into Synthesia, D-ID or Colossyan, save the clips with the same names, and run `--manifest-only`.

## Re-generating course specifications

If the curriculum changes, export it to plain text with pandoc and run the parser. It anonymises institution names automatically.

```bash
pandoc curriculum.docx -t plain -o curriculum.txt
python3 tools/parse_curriculum.py curriculum.txt
```

## Settings

Change these in `js/content/programme.js` → `settings`: pass mark (66), exam length (20), whether units unlock in order, speaking rate, and the voice preferences (male English voices are preferred).
