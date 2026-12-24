// Turns the articles in posts/*.md into web pages.
//
//   node tools/build-blog.mjs                 writes blog/*.html and the list in blog.html
//   node tools/build-blog.mjs --drafts        includes articles marked "draft: true"
//
// Needs Node 18 or later and nothing else. The header and footer of every
// article come from blog.html, so run this again after changing the menu.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Used for link previews (WhatsApp, Facebook). Change it when the site gets its own domain.
const SITE = 'https://tfhiwebsite.godspowerolapade.workers.dev';
const withDrafts = process.argv.includes('--drafts');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fail(file, message) {
  console.error(`posts/${file}: ${message}`);
  process.exit(1);
}

// ---- Markdown: headings, paragraphs, lists, quotes, photos, bold, italics, links ----
function inline(text) {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, url) =>
      /^(https?:\/\/|mailto:|tel:|\/|#)/.test(url) ? `<a href="${url}">${label}</a>` : label)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
}

function markdown(source, file) {
  return source.trim().split(/\n\s*\n/).map((raw) => {
    const block = raw.trim();
    const lines = block.split('\n').map((l) => l.trim());
    let m;
    if (lines.length === 1 && (m = block.match(/^(#{1,3})\s+(.+)$/))) {
      const tag = m[1].length === 3 ? 'h3' : 'h2'; // the title is the page's only h1
      return `<${tag}>${inline(m[2])}</${tag}>`;
    }
    if (lines.length === 1 && (m = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      return `<figure>${picture(m[2], m[1], file, { sizes: '92vw', lazy: true })}</figure>`;
    }
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
    }
    if (lines.every((l) => /^\d+[.)]\s+/.test(l))) {
      return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
    }
    if (lines.every((l) => l.startsWith('>'))) {
      return `<blockquote><p>${inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '))}</p></blockquote>`;
    }
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n');
}

// ---- Photos: phones get the -s.webp and -m.webp versions when they exist ----
function picture(src, alt, file, { sizes, lazy }) {
  const path = src.replace(/^\//, '');
  if (!existsSync(join(ROOT, path))) fail(file, `photo not found: ${src}`);
  if (!alt) fail(file, `describe the photo ${src} in a few words (photo-alt, or the text in square brackets)`);
  const base = path.replace(/\.\w+$/, '');
  const set = [['s', '640w'], ['m', '1000w']]
    .filter(([size]) => existsSync(join(ROOT, `${base}-${size}.webp`)))
    .map(([size, width]) => `/${base}-${size}.webp ${width}`).join(', ');
  const source = set ? `<source media="(max-width:760px)" type="image/webp" srcset="${esc(set)}" sizes="${sizes}">` : '';
  return `<picture>${source}<img src="/${esc(path)}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}></picture>`;
}

// ---- Read the articles ----
function readPost(file) {
  const text = readFileSync(join(ROOT, 'posts', file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) fail(file, 'must start with a details block between two --- lines');
  const post = { file, body: m[2] };
  for (const line of m[1].split('\n')) {
    const at = line.indexOf(':');
    if (at > 0) post[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  for (const key of ['title', 'date', 'author', 'summary']) if (!post[key]) fail(file, `"${key}" is missing`);
  const day = new Date(`${post.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || isNaN(day) || day.toISOString().slice(0, 10) !== post.date) {
    fail(file, 'date must be a real date written like 2026-12-24');
  }
  post.slug = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug)) fail(file, 'the file name can only use small letters, numbers and hyphens');
  post.isDraft = post.draft === 'true';
  post.when = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  post.minutes = Math.max(1, Math.round(post.body.trim().split(/\s+/).length / 200));
  return post;
}

const posts = readdirSync(join(ROOT, 'posts'))
  .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
  .map(readPost)
  .filter((p) => withDrafts || !p.isDraft)
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
posts.forEach((p, i) => {
  if (posts.findIndex((q) => q.slug === p.slug) !== i) fail(p.file, 'another article has the same name');
});

// ---- Pieces shared by the list and the article pages ----
const meta = (p) => `<p class="post-meta"><time datetime="${p.date}">${p.when}</time><span>${p.minutes} min read</span></p>`;
const kicker = (p) => (p.isDraft ? '<span class="soon">Draft</span>' : p.topic ? `<span class="kicker">${esc(p.topic)}</span>` : '');
const cover = (p, options) => p.photo
  ? `<div class="photo">${picture(p.photo, p['photo-alt'], p.file, options)}</div>`
  : '<div class="photo empty" role="presentation"></div>';

function card(p, big) {
  return `<article class="post-card${big ? ' lead-post' : ''} rv">${cover(p, { sizes: '92vw', lazy: !big })}
  <div class="in">${kicker(p)}<h2><a href="/blog/${p.slug}">${esc(p.title)}</a></h2><p>${esc(p.summary)}</p>${meta(p)}</div></article>`;
}

// ---- The list in blog.html ----
const START = "<!-- posts:start (written by tools/build-blog.mjs, don't edit by hand) -->";
const END = '<!-- posts:end -->';
const blogFile = join(ROOT, 'blog.html');
let blog = readFileSync(blogFile, 'utf8');
const from = blog.indexOf(START), to = blog.indexOf(END);
if (from < 0 || to < from) { console.error('blog.html: the posts:start and posts:end markers are missing'); process.exit(1); }

const list = posts.length
  ? card(posts[0], true) + (posts.length > 1 ? `\n<div class="post-grid">\n${posts.slice(1).map((p) => card(p, false)).join('\n')}\n</div>` : '')
  : `<div class="post-none"><span class="soon">Coming soon</span><h2 class="h2">Our first article is on its way</h2>
<p class="lead">Until then, read about the work we've done with families so far.</p>
<div class="ctas"><a class="btn btn-primary" href="/what-we-do.html#journey">See our work so far</a></div></div>`;
blog = `${blog.slice(0, from)}${START}\n${list}\n${blog.slice(to)}`;
writeFileSync(blogFile, blog);

// ---- One page per article ----
// Article pages sit one folder down, so links copied from blog.html start from the site root.
const rooted = blog.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/)([^"]+)"/g, '$1="/$2"');
const head = rooted.slice(0, rooted.indexOf('<main'));
const foot = rooted.slice(rooted.indexOf('</main>') + '</main>'.length);

function articlePage(p) {
  const url = `${SITE}/blog/${p.slug}`;
  const title = `${esc(p.title)} | TFHI`;
  const image = `${SITE}/${(p.photo || 'assets/img/tfhi-logo.png').replace(/^\//, '')}`;
  const tags = `<title>${title}</title>
<meta name="description" content="${esc(p.summary)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.summary)}">
<meta property="og:image" content="${esc(image)}">
<meta property="article:published_time" content="${p.date}">
<meta name="twitter:card" content="summary_large_image">${p.isDraft ? '\n<meta name="robots" content="noindex">' : ''}
<meta name="theme-color"`;
  const top = head.replace(/<title>[\s\S]*?<meta name="theme-color"/, () => tags);
  const more = posts.filter((q) => q !== p).slice(0, 3);
  const share = encodeURIComponent(`${p.title} ${url}`);
  return `${top}<main id="main">
<article class="post">
<header class="page-hero post-hero has-ghost"><span class="bloom" aria-hidden="true"></span><div class="wrap">
  <p class="crumb"><a href="/index.html">Home</a> / <a href="/blog.html">Blog</a></p>
  ${kicker(p)}
  <h1>${esc(p.title)}</h1>
  <p class="lead">${esc(p.summary)}</p>
  <p class="post-meta"><span>By ${esc(p.author)}</span><time datetime="${p.date}">${p.when}</time><span>${p.minutes} min read</span></p>
</div></header>
<div class="wrap post-wrap">
${p.photo ? `<div class="post-cover">${picture(p.photo, p['photo-alt'], p.file, { sizes: '92vw', lazy: false })}</div>\n` : ''}<div class="post-body">
${markdown(p.body, p.file)}
</div>
<div class="post-share"><b>Share this article</b><a class="btn btn-ghost" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-ghost" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Facebook</a></div>
</div>
</article>
${more.length ? `<section class="block tint"><div class="wrap"><div class="row-head"><h2 class="h2">More <b>articles</b></h2><a class="tlink" href="/blog.html">See all</a></div>
<div class="post-grid">
${more.map((q) => card(q, false)).join('\n')}
</div></div></section>\n` : ''}<section class="block band"><div class="wrap cta-strip"><h2>Help a family move from surviving to thriving</h2><a class="btn btn-primary" href="/give.html">Give to a family</a></div></section>
</main>${foot}`;
}

// blog/ holds only generated pages, so clear it: a renamed or removed article must not linger.
const out = join(ROOT, 'blog');
rmSync(out, { recursive: true, force: true });
if (posts.length) mkdirSync(out);
for (const p of posts) writeFileSync(join(out, `${p.slug}.html`), articlePage(p));
console.log(`${posts.length} article${posts.length === 1 ? '' : 's'} built${withDrafts ? ' (drafts included, do not publish)' : ''}`);
