<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg"><img alt="onemorething.today: Gabriel Chen's homepage, portfolio and blog. Quiet serif pages in English and Chinese, a private admin, no cookies." src="docs/readme/banner-light.svg" width="100%"></picture>

<p align="center">
  <a href="https://onemorething.today"><img alt="Live: onemorething.today" src="https://img.shields.io/badge/live-onemorething.today-002FA7"></a>
  <img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-002FA7">
  <img alt="Astro 7 on Cloudflare Workers" src="https://img.shields.io/badge/Astro%207-Cloudflare%20Workers-FFC400">
  <img alt="No cookies" src="https://img.shields.io/badge/cookies-0-FFC400">
</p>

## 1 · What it is

**The personal website of Gabriel Chen at [onemorething.today](https://onemorething.today): who he is, what he builds, and what he writes, in English and Chinese.**

It is a quiet site: paper-white pages, one serif typeface, one small typing animation. Visitors read it in English at `/` or in Chinese at `/zh/`. Gabriel writes posts (text, YouTube video or audio) in a private admin page, and sees simple visit counts that need no cookies and no third-party tracker.

<img alt="The home page on onemorething.today: I'm Gabriel Chen, a short introduction and the first row of the Work list" src="docs/readme/shot-main.png" width="100%">

<sub>Live site, 5 December 2026.</sub>

## 2 · Architecture

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg"><img alt="Architecture: visitors, Gabriel at /admin and feed readers send HTTPS requests to one Cloudflare Worker (worker.ts, Astro pages, middleware.ts, secure.ts), which reads D1, R2 and static files." src="docs/readme/architecture-light.svg" width="100%"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-dark.svg"><img alt="One page view: request, front door redirects, Astro builds the page, secure.ts adds headers, the page types its first line, a beacon counts the visit." src="docs/readme/flow-light.svg" width="100%"></picture>

## 3 · Screenshots

| Project page: FlowGT Recorder | Project page: OneMore Star |
|---|---|
| <img alt="The /recorder page with a tape-recorder icon" src="docs/readme/shot-recorder.png"> | <img alt="The /onemore-star page for an after-school Chinese class" src="docs/readme/shot-star.png"> |
| **The “one more thing” story** | **Writing (local sample posts)** |
| <img alt="The black story section of the home page" src="docs/readme/shot-stage.png"> | <img alt="The Writing list with three sample posts" src="docs/readme/shot-writing.png"> |

<p align="center"><img alt="The Chinese home page on a phone" src="docs/readme/shot-mobile.png" width="300"><br><sub>Chinese version on a phone</sub></p>

<sub>The first three and the phone are the live site. The Writing list is a local run with the sample posts from <code>scripts/seed-local.mjs</code>.</sub>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/stats-dark.svg"><img alt="327 text keys in English and Chinese, 90 unit tests passing plus 13 browser tests, 8 security headers, 0 cookies. Lines of code: views 3134, browser scripts 1407, components 1286, tool scripts 1175, styles 1172, server logic 1055, words 929, tests 555." src="docs/readme/stats-light.svg" width="100%"></picture>

## 4 · Install

```bash
git clone https://github.com/GabrielPower1969/onemore-thing.git && cd onemorething
npm install
npm run db:migrate:local       # create the local database tables
npx wrangler types             # binding types, needed by the type check
npm run check                  # words, secret scan, type check, unit tests
npm run dev                    # http://localhost:4321  (/admin needs no login on localhost)
node scripts/seed-local.mjs    # optional, in a second terminal: three sample posts, local only
```

<img alt="Terminal: npm install adds 327 packages, the migration applies 0001_init.sql, npm run check passes 90 tests, npm run dev starts on port 4321" src="docs/readme/terminal.svg" width="100%">

| You need | Version | Why |
|---|---|---|
| Node.js | 22 or 24 (≥ 22.12) | Astro, Wrangler and Vitest. The check scripts import `.ts` files directly |
| npm | comes with Node | Installs the packages |
| Google Chrome | any recent | Only for `npm run e2e` and `scripts/shoot.mjs` (Playwright uses it) |
| Docker | optional | `docker compose up -d` runs the same dev server at http://localhost:4321 |
| A Cloudflare account | only to deploy | D1, R2, Workers and Access. Not needed to run it locally |

<details><summary><b>More commands: browser tests, production build, deploy, backup</b></summary>

```bash
npm run e2e                                   # Playwright: smoke, accessibility (axe), no English on Chinese pages (needs npm run dev)
npm run build && npx astro preview --port 4322
BASE_URL=http://localhost:4322 npm run e2e    # again against the production build, with the strict CSP
node scripts/shoot.mjs http://localhost:4321 docs/screenshots   # review screenshots, desktop and phone
```

**Deploy.** Deploys run only from the maintainer's machine. CI only checks and holds no Cloudflare keys.

```bash
npm run check && npm run build
npx wrangler deploy
```

First launch, the Cloudflare Access login for `/admin` and rollback are in [`docs/LAUNCH.md`](docs/LAUNCH.md). Each release gets one line in [`docs/RELEASES.md`](docs/RELEASES.md). Metric definitions: [`docs/METRICS.md`](docs/METRICS.md). Security headers and why: [`docs/SECURITY.md`](docs/SECURITY.md). The full plan and review log: [`docs/PLAN.md`](docs/PLAN.md).

**Backup and restore.**

```bash
BACKUP_DIR=~/Backups/omt scripts/backup.sh    # D1 export + every cover picture + wrangler.jsonc, in one dated archive
```

Restore = import the SQL into D1, put the covers back in R2, deploy again. Exact commands: the “Restore” section of `docs/LAUNCH.md`.

**Words and languages.** Every public sentence lives in [`src/i18n/en.ts`](src/i18n/en.ts) and [`src/i18n/zh.ts`](src/i18n/zh.ts). A missing or extra key in the Chinese file is a compile error, and `npm run i18n:check` also checks placeholders and Chinese punctuation. Every outside link (work, social accounts, email) appears once, in [`src/config/site.ts`](src/config/site.ts). Posts can be in one language only: the other language's address redirects to the version that exists.

**Folder map.**

```
src/config/site.ts     outside links, work list, social accounts, feature switches
src/i18n/              English and Chinese words, language codes, hreflang rules
src/views/             page bodies, shared by the English and Chinese routes
src/pages/             routes; /zh/* also loads the Chinese font
src/lib/               server logic: posts, Markdown cleaning, admin login, analytics
src/scripts/           browser scripts: typing animation, beacon, admin editor
migrations/            D1 tables (only added to within a release)
scripts/               language check, screenshots, backup, provisioning
tests/                 unit tests (Vitest) and browser tests (Playwright)
```

Rules for contributors and AI coding assistants: [`CLAUDE.md`](CLAUDE.md).

</details>

## 5 · The architecture in plain words

Think of it as **a small shop with one front door.** Every customer, and every delivery, comes in through the same door. A doorman sends people who used the wrong entrance round to the right one, the shop assistant fetches what they asked for, and on the way out every bag gets the same safety seal. The back office is locked, and only the owner has a key card.

| Part | In plain words | Where in the code |
|---|---|---|
| The front door | Every request, even for a font file, enters here. It sends `www.` and `http://` to the one real address | [`src/worker.ts`](src/worker.ts) |
| The safety seal | Adds the same security headers to every answer, so a new page can never forget them | [`src/lib/secure.ts`](src/lib/secure.ts) |
| The shop assistant | Astro routes build the page; the English and Chinese routes share one view | [`src/pages/`](src/pages/), [`src/views/`](src/views/) |
| The words | Every sentence, in both languages, with a checker that fails if one side is missing | [`src/i18n/`](src/i18n/), [`scripts/i18n-check.mjs`](scripts/i18n-check.mjs) |
| The locked back office | `/admin` needs a valid Cloudflare Access token, or it answers 403. No setting means locked | [`src/middleware.ts`](src/middleware.ts), [`src/lib/access.ts`](src/lib/access.ts) |
| The filing cabinet | D1 holds posts and visit events; R2 holds cover pictures | [`migrations/0001_init.sql`](migrations/0001_init.sql), [`src/lib/posts.ts`](src/lib/posts.ts) |
| The visitor counter | Counts visits with a hash that changes every day, so nobody can be followed across days. No cookie | [`src/lib/analytics.ts`](src/lib/analytics.ts), [`src/pages/api/t.ts`](src/pages/api/t.ts) |
| The proofreader for posts | Cleans Markdown when it is saved and again when it is shown | [`src/lib/markdown.ts`](src/lib/markdown.ts) |

**Follow one request:** someone opens `www.onemorething.today/zh/`. The **front door** answers with a redirect to `onemorething.today/zh/`. On the second try the **shop assistant** builds the Chinese home page from **the words** in `zh.ts` and the latest posts in the **filing cabinet**. The **safety seal** adds the CSP, HSTS and six more headers. In the browser, a tiny script types the first line and sends one small “pageview” event to the **visitor counter**, which checks it against a fixed list before it writes anything.

**Why it is built this way:** one front door means redirects and security headers live in one place and cannot be skipped. All words in two files means the Chinese site can never quietly fall behind the English one. And because fonts, pictures and analytics are all first-party, nothing from Google or a tracker loads until a visitor presses play on a video.

---

<details><summary><b>中文速览</b></summary>

**一句话：** 陈广宇的个人主页、作品集和博客（[onemorething.today](https://onemorething.today)）。英文在 `/`，中文在 `/zh/`；私有后台 `/admin` 发文章，看不用 Cookie 的访问统计。

**怎么装：** `git clone` 后依次 `npm install`、`npm run db:migrate:local`、`npx wrangler types`、`npm run check`、`npm run dev`，打开 http://localhost:4321。要 Node 22 或 24。部署只在维护者本机 `npx wrangler deploy`，见 `docs/LAUNCH.md`。

**架构一句话：** 像只有一扇门的小店：所有请求都先过 `src/worker.ts`（统一跳转），再由 Astro 用 `src/i18n` 里的中英文案生成页面，最后由 `src/lib/secure.ts` 统一加安全头；文章和统计存 D1，封面存 R2，后台由 Cloudflare Access 把门。

</details>

<sub>Code: MIT. Words, pictures and design © Gabriel Chen, all rights reserved · Christchurch, New Zealand</sub>
