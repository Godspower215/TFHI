# Thriving Families Help Initiative website

The public website for the Thriving Families Help Initiative (TFHI). It's a plain static site: HTML, one stylesheet and one small script. Cloudflare runs no build step. Blog pages are the one exception to hand-written HTML: a script writes them before they're committed (see "Blog").

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `what-we-do.html` | What we do (four areas, how we do it, who we serve, work so far) |
| `programmes.html` | Our programmes (six programmes, with the Family Impact Summit photos) |
| `stories.html` | Family stories (waiting on families' permission) |
| `family-spotlight.html` | Family Spotlight (families' businesses and how to buy from them; instructions for adding one are in the file) |
| `blog.html` | Blog: the list of articles |
| `blog/*.html` | One page per article (generated, don't edit by hand) |
| `about.html` | About us (who we are, vision, mission, core values, story, where we work) |
| `take-action.html` | Volunteer, partner |
| `give.html` | Give |
| `contact.html` | Contact |
| `404.html` | Page not found |

Styles are in `assets/css/style.css`, logos in `assets/img/`.

The wording on the home, about, what we do and programmes pages comes from the reviewed web script (December 2026). Change it only with the team's agreement.

Long sections use `<details class="more" open>`: fully shown on wide screens, behind "Read more" on phones.

## Preview locally

```
npx wrangler dev
```

Then open http://localhost:8787. This uses the same settings as the live site. A plain `python3 -m http.server 8000` also works, but it won't show the 404 page.

## Deployment (Cloudflare Workers)

The site runs as a Cloudflare Worker named `tfhiwebsite` that serves the files in this repo as static assets. It is live at https://tfhiwebsite.godspowerolapade.workers.dev.

- Cloudflare is connected to this repo, so every merge into `main` redeploys the site.
- `wrangler.jsonc` holds the settings. It serves `404.html` for addresses that don't exist, and serves `about.html` at `/about`.
- `.assetsignore` lists repo files that must not be published, such as this README. Add any new private file to it.
- The `name` in `wrangler.jsonc` must stay the same as the Worker's name in Cloudflare.

## Blog

Articles are plain text files in `posts/`. To publish one:

1. Copy `posts/_template.md` to `posts/2026-12-24-short-name.md`. The address becomes `/blog/short-name`.
2. Fill in the details between the `---` lines and write the article below them. Remove `draft: true` when it's ready.
3. Put photos in `assets/img/blog/`. For phones, add `name-s.webp` (640px wide) and `name-m.webp` (up to 1000px) beside `name.jpg`. Only use photos of people who have agreed to it, and never name a child.
4. Run `node tools/build-blog.mjs`, then commit the article, `blog.html` and `blog/` together.

`node tools/build-blog.mjs --drafts` includes drafts so you can preview them. Run it again without `--drafts` before committing. This repo is public, so anything in `posts/` can be read by anyone, drafts included.

Article pages copy their menu and footer from `blog.html`. After changing either, run the script again. The site's address for link previews is `SITE` at the top of the script; change it when the domain changes.

## Content still needed

Every spot waiting for content is marked in the HTML with a `TODO(content)` or `TODO(build)` comment. Search for `TODO` to find them all.

- **Blog:** the first article.
- **Family stories:** names, words and photos, only with each family's permission (`stories.html`). Replace the old organisation name with TFHI in every quote.
- **Family Spotlight:** the first family's business name, trade, area, prices, business number and photo, with written permission for all of it (`family-spotlight.html`).
- **Photos:** each green panel with the leaf mark is a photo slot. Its `data-photo-slot` attribute describes the photo that fits. Swap it for `<div class="photo"><img src="assets/img/....jpg" alt="..."></div>`.
- **Contact details:** email, phone/WhatsApp, social links (`contact.html` and footer).
- **Registration number** (footer and `give.html`).
- **Online giving:** choose a provider and currency, then replace the "Online giving" card on `give.html`.
- **Forms:** the volunteer and contact forms are switched off until connected to a service (e.g. Formspree or a Cloudflare Pages Function). Remove `disabled` once connected.
- **Programmes:** dates for the Boot Camp and the Showcase. Both carry a "Planned" label on `programmes.html`; remove it once they have run.
- **Family Impact Summit:** the date of the next edition.
- **Founder's story and team** (`about.html`).
- **Impact figures:** update the numbers on the home page as they grow.
