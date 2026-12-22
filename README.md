# Thriving Families Help Initiative website

The public website for the Thriving Families Help Initiative (TFHI). It's a plain static site: HTML, one stylesheet and one small script. There's no build step.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `what-we-do.html` | What we do (approach, who we serve, work so far, Family Impact Summit) |
| `stories.html` | Family stories (waiting on families' permission) |
| `about.html` | About us (who we are, belief, vision, story, where we work) |
| `take-action.html` | Pray, volunteer, partner |
| `give.html` | Give |
| `contact.html` | Contact |
| `404.html` | Page not found |

Styles are in `assets/css/style.css`, logos in `assets/img/`.

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy on Cloudflare Pages

1. In Cloudflare, go to Workers & Pages, then Create, then Pages, then Connect to Git.
2. Pick this repository.
3. Framework preset: **None**. Build command: leave empty. Build output directory: `/`.
4. Deploy. Every push to the production branch redeploys the site.

## Content still needed

Every spot waiting for content is marked in the HTML with a `TODO(content)` or `TODO(build)` comment. Search for `TODO` to find them all.

- **Family stories:** names, words and photos, only with each family's permission (`stories.html`). Replace the old organisation name with TFHI in every quote.
- **Photos:** each green panel with the leaf mark is a photo slot. Its `data-photo-slot` attribute describes the photo that fits. Swap it for `<div class="photo"><img src="assets/img/....jpg" alt="..."></div>`.
- **Contact details:** email, phone/WhatsApp, social links (`contact.html` and footer).
- **Registration number** (footer and `give.html`).
- **Online giving:** choose a provider and currency, then replace the "Online giving" card on `give.html`.
- **Forms:** the volunteer and contact forms are switched off until connected to a service (e.g. Formspree or a Cloudflare Pages Function). Remove `disabled` once connected.
- **Programmes:** what TFHI runs today under each area on `what-we-do.html`.
- **Family Impact Summit:** whether the June 2026 summit took place, and its highlights or next date.
- **Founder's story and team** (`about.html`).
- **Impact figures:** update the numbers on the home page as they grow.
