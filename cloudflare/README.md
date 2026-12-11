# SQL Quest on Cloudflare

This folder runs the whole of SQL Quest on Cloudflare, with no other server or database:

| Part | Cloudflare service | What it does |
|---|---|---|
| Frontend | **Workers Static Assets** | Serves the game (`../sql-quest`), with every answer removed from `js/content.js` |
| Backend API | **Worker** `sql-quest` (`src/worker.js`) | Sends `/api/*` requests to the Platform object |
| Data | **Durable Object** `Platform` with built-in **SQLite** storage (`src/platform-object.js`, `src/storage.js`) | Accounts, progress, classes, badges, content and sessions. Runs every action with the game's own rules (`../sql-quest/js/actions.js`). |
| Grading | **Worker** `sql-quest-grader` (`src/grader-worker.js`), no public address | Runs each SQL answer in a fresh SQLite database (sql.js / WebAssembly) |

Security matches the Node.js server version:
- **Answers:** they never reach the browser, and every answer is marked on Cloudflare.
- **Passwords:** hashed with PBKDF2-SHA-256 (100,000 rounds).
- **Sessions:** HTTP-only, Secure cookies.
- **Login and sign-up:** rate-limited.
- **Roles:** checked on every request.
- **Query guard:** refuses runaway queries before they run (recursive queries, size-exploding functions, more than 5 tables).
- **Grader isolation:** the grader is a separate Worker with its own CPU limit, so it can never freeze the platform.

---

## Deploy it (about 10 minutes)

You need a free [Cloudflare account](https://dash.cloudflare.com/sign-up) and [Node.js](https://nodejs.org) 18 or newer
on your computer.

**1. Get the code and install the tools**

```bash
git clone https://github.com/mikeade3000/Adelani-AI-Video-Detector.git
cd Adelani-AI-Video-Detector/cloudflare
npm install
```

(Or download the ZIP, unzip it, and open a terminal in its `cloudflare` folder.)

**2. Log in to Cloudflare**

```bash
npx wrangler login
```

A browser window opens. Allow access, then return to the terminal.

**3. Deploy both Workers**

```bash
npm run deploy
```

This builds `public/`, deploys the grader Worker, then the main Worker. At the end, wrangler prints your address,
something like `https://sql-quest.<your-subdomain>.workers.dev`.

**4. Set the first admin's password**

```bash
npx wrangler secret put ADMIN_PASSWORD
```

Type a strong password (at least 6 characters) when asked. The username is `admin`; change it with the
`ADMIN_USERNAME` variable in `wrangler.jsonc` *before* the first deploy if you want another.

**5. Open your address and log in** as `admin`. Then follow the Administrator Guide (`../docs/ADMIN-GUIDE.md`),
section 2: create teacher accounts, check the settings, and share the address with your class.

> **For a presentation with sample data:** before the first deploy, set `"SEED_DEMO": "true"` in `wrangler.jsonc`.
> The demo accounts (`admin/admin123`, `teacher/teacher123`, `student/student123`, …) and a class with progress are
> created in the empty database. Don't use demo data on a real site; the demo passwords are public.

### "Wrong username or password" for admin, or locked out?
The `ADMIN_PASSWORD` secret only creates the admin account the first time, so setting it again changes nothing. Instead:

```bash
npx wrangler secret put RESET_ADMIN_PASSWORD
```

Type the new password and press Enter. Cloudflare restarts the site, and the `admin` account gets that password (it is
also re-enabled and made an admin). Each value is applied only **once**, so you can still change the password later in
the game. Spaces or line breaks around the password are ignored. When you are back in, remove the secret:

```bash
npx wrangler secret delete RESET_ADMIN_PASSWORD
```

Repeated wrong logins lock that username for 15 minutes. A reset or restart clears the lock.

### Your own domain
Cloudflare dashboard → **Workers & Pages** → `sql-quest` → **Settings** → **Domains & Routes** → **Add** → *Custom
domain* (the domain must be on your Cloudflare account).

### Updating
Pull or download the new code, then run `npm run deploy` again. Data is kept.

### Backups
Log in as admin → **Settings** → **Export backup**. Keep the file safe: it contains personal data. **Import backup** restores it.
A backup from the browser-only version can be imported too, and its passwords keep working.

---

## Run it on your own computer first (optional)

```bash
npm run dev
```

This runs both Workers in Cloudflare's local runtime at http://localhost:8787. Local data is stored in `.wrangler/`.
Locally, the admin password comes from a file named `.dev.vars` containing `ADMIN_PASSWORD=your-password`. Or add
`--var SEED_DEMO:true` to the `wrangler dev` command in `package.json` to start with demo data.

Tests:

```bash
npm run test:guard                                   # the query guard
# with `npm run dev` running on fresh demo data (SEED_DEMO=true), from ../server:
TEST_BASE_URL=http://127.0.0.1:8787 npm test         # the 14 end-to-end API tests (restart test skipped)
```

---

## Free plan or paid plan?

Everything here works on the **Workers Free plan** ([limits](https://developers.cloudflare.com/workers/platform/limits/)):

| Limit (Free plan) | What it means for SQL Quest |
|---|---|
| 100,000 requests a day | Plenty for a school: one challenge attempt is one request |
| 10 ms of CPU per Worker request | A typical grading run needs about 1 ms. A grader that has just started needs about 6 ms more, once. Very heavy queries are cut off and the student sees "time limit exceeded". |
| Durable Objects with SQLite storage ([limits](https://developers.cloudflare.com/durable-objects/platform/limits/)) | All platform data lives in one object, up to 1 GB on Free (10 GB on Paid) |

The **Workers Paid plan** (from US$5 a month) removes the daily request cap and lets you give the grader more CPU time:
uncomment `"limits": { "cpu_ms": 1000 }` in `grader/wrangler.jsonc` and deploy again. Consider it for large classes,
or if students often see "time limit exceeded" on ordinary queries. Check Cloudflare's current pricing pages, because
these limits change over time.

## Files

| File | Purpose |
|---|---|
| `wrangler.jsonc` | Main Worker: static assets, Platform Durable Object, grader service binding, settings |
| `grader/wrangler.jsonc` | Grader Worker (no public address) |
| `scripts/build.mjs` | Builds `public/` from `../sql-quest`, removing answers and adding security headers |
| `src/worker.js` | Entry point: `/api/*` → Platform object; everything else → static files |
| `src/platform-object.js` | The API: sessions, passwords, rate limits, actions, backups |
| `src/storage.js` | SQLite tables and change-only saving in transactions |
| `src/view.js` | What each role may see |
| `src/grader-worker.js`, `src/guard.js` | SQL grading sandbox and the query guard |
| `src/game.js` | Loads the game's own rules from `../sql-quest/js` unchanged |
| `src/passwords.js`, `src/strip.js` | PBKDF2 hashing; removing answers from content |
