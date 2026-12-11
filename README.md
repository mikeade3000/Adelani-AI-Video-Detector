# SQL Quest — learn databases by playing

A gamified platform that teaches database concepts: short lessons, real SQL challenges graded automatically, XP,
badges, streaks, leaderboards and timed boss battles, plus teacher and admin tools.

| | |
|---|---|
| ▶ **Play the browser-only version** | https://mikeade3000.github.io/Adelani-AI-Video-Detector/sql-quest/ (GitHub Pages) |
| ☁️ **Host it on Cloudflare** (recommended) | Workers + Durable Objects, free plan: [`cloudflare/README.md`](cloudflare/README.md) |
| 🚀 **Or host the Node.js server** | Render + a free Neon PostgreSQL database: [Installation Guide, section 2a](docs/INSTALLATION-GUIDE.md#2a-free-online-server-version-render--neon) |
| 📘 **User guides** | [Student](docs/STUDENT-GUIDE.md) · [Teacher](docs/TEACHER-GUIDE.md) · [Administrator](docs/ADMIN-GUIDE.md) · [Installation](docs/INSTALLATION-GUIDE.md) (PDFs in [`docs/`](docs/)) |

Demo logins on the browser-only version: `student / student123`, `teacher / teacher123`, `admin / admin123`.

## Repository layout

| Path | Contents |
|---|---|
| [`sql-quest/`](sql-quest/) | The game (HTML, CSS, JavaScript). Works on its own in browser-only mode. |
| [`cloudflare/`](cloudflare/) | The same backend for Cloudflare: Workers, a Durable Object with SQLite, a grader Worker |
| [`server/`](server/) | Node.js + PostgreSQL server: shared data, server-side marking, accounts |
| [`docs/`](docs/) | User guides (Markdown and PDF) |
| `render.yaml` | Render Blueprint for one-click server hosting |
| `Dockerfile`, `docker-compose.yml`, `.env.example` | Self-hosting with Docker |
| `index.html` | The earlier *Adelani AI Video/Clip Detector* demo page |
