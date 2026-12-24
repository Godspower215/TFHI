# Thriving Families Help Initiative website

The public website for the Thriving Families Help Initiative (TFHI). It's a plain static site: HTML, one stylesheet and one small script. There's no build step.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `what-we-do.html` | What we do (approach, who we serve, work so far, Family Impact Summit) |
| `stories.html` | Family stories (waiting on families' permission) |
| `family-spotlight.html` | Family Spotlight (families' businesses and how to buy from them; instructions for adding one are in the file) |
| `about.html` | About us (who we are, belief, vision, story, where we work) |
| `take-action.html` | Pray, volunteer, partner |
| `give.html` | Give |
| `contact.html` | Contact |
| `404.html` | Page not found |

Styles are in `assets/css/style.css`, logos in `assets/img/`.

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

## Content still needed

Every spot waiting for content is marked in the HTML with a `TODO(content)` or `TODO(build)` comment. Search for `TODO` to find them all.

- **Family stories:** names, words and photos, only with each family's permission (`stories.html`). Replace the old organisation name with TFHI in every quote.
- **Family Spotlight:** the first family's business name, trade, area, prices, business number and photo, with written permission for all of it (`family-spotlight.html`).
- **Photos:** each green panel with the leaf mark is a photo slot. Its `data-photo-slot` attribute describes the photo that fits. Swap it for `<div class="photo"><img src="assets/img/....jpg" alt="..."></div>`.
- **Contact details:** email, phone/WhatsApp, social links (`contact.html` and footer).
- **Registration number** (footer and `give.html`).
- **Online giving:** choose a provider and currency, then replace the "Online giving" card on `give.html`.
- **Forms:** the volunteer and contact forms are switched off until connected to a service (e.g. Formspree or a Cloudflare Pages Function). Remove `disabled` once connected.
- **Programmes:** what TFHI runs today under each area on `what-we-do.html`.
- **Family Impact Summit:** whether the June 2026 summit took place, and its highlights or next date.
- **Founder's story and team** (`about.html`).
- **Impact figures:** update the numbers on the home page as they grow.
