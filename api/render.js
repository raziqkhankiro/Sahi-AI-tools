// Sahi AI Tools — server par bane hue pages (SEO ke liye).
//
// Homepage (/), har reel ka page (/reel/9) aur sitemap.xml yahan se bante hain,
// poora HTML server se jata hai: saare links aur descriptions pehle se HTML
// mein hote hain, JavaScript sirf search filter, install button aur click
// counting ke liye hai.
//
// Data Google Sheet se aata hai (5 minute CDN cache), is liye Sheet mein nayi
// reel ki rows add karte hi homepage, us reel ka page aur sitemap khud update
// ho jate hain, deploy ki zaroorat nahi. Sheet load na ho to data/links.csv
// wala backup (data/backup.mjs) istemal hota hai. Jo reel abhi Sheet mein
// nahi gayi lekin backup mein hai, wo bhi dikhti hai; jo reel Sheet mein hai
// us ke liye Sheet hi asal hai (row delete karo to link hat jayega).
//
// Google Search Console verification: Vercel project mein environment
// variable GOOGLE_SITE_VERIFICATION set kar do (sirf content wali value),
// ya tag yahan head() mein haath se laga do. Phir redeploy.

import { BACKUP } from '../data/backup.mjs';
import { REELS } from '../data/reels.mjs';

const SITE = 'https://sahi-ai-tools.vercel.app';
const SHEET_CSV =
  'https://docs.google.com/spreadsheets/d/1L9uep5P1wSa0q8HoD4i5_o-8RN_gNbv3d6raPshO5yE/gviz/tq?tqx=out:csv';
const INSTAGRAM = 'https://www.instagram.com/sahi.ai.tools/';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function parseCSV(text) {
  const rows = [];
  let row = [], cur = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); cur = ''; rows.push(row); row = [];
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift();
  if (!head) return [];
  return rows
    .filter((r) => r.length > 1 && r[5] && /^https?:\/\//.test(r[5].trim()))
    .map((r) => { const o = {}; head.forEach((h, i) => { o[h.trim()] = (r[i] || '').trim(); }); return o; });
}

function mergeRows(sheetRows) {
  if (!sheetRows.length) return BACKUP;
  const inSheet = new Set(sheetRows.map((r) => String(r.reel_number)));
  const extra = BACKUP.filter((r) => !inSheet.has(String(r.reel_number)));
  return sheetRows.concat(extra);
}

let cache = { rows: null, at: 0 };
async function getRows() {
  if (cache.rows && Date.now() - cache.at < 5 * 60 * 1000) return cache.rows;
  let rows = BACKUP;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(SHEET_CSV, { signal: ctrl.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (res.ok) rows = mergeRows(parseCSV(await res.text()));
  } catch { /* Sheet na mile to backup hi sahi */ }
  cache = { rows, at: Date.now() };
  return rows;
}

function groupRows(rows) {
  const groups = new Map();
  for (const r of rows) {
    const n = String(r.reel_number);
    if (!groups.has(n)) {
      groups.set(n, { number: n, title: r.reel_title, keyword: r.keyword, note: '', age: '', tools: [] });
    }
    const g = groups.get(n);
    if (r.note && !g.note) g.note = r.note;
    if (r.age18) g.age = r.age18;
    g.tools.push(r);
  }
  return [...groups.values()].sort((a, b) => Number(b.number) - Number(a.number));
}

function reelDescription(g) {
  const known = REELS[g.number];
  if (known && known.description) return known.description;
  const list = g.tools.map((t) => t.tool_name + (t.description ? ' — ' + t.description : '')).join('; ');
  return (
    g.title + '. Is reel mein bataye gaye tools ke asal links is page par hain: ' + list + '. ' +
    'Instagram par keyword "' + g.keyword + '" comment karne par yehi links DM mein bhi mil jate hain.'
  );
}

function metaDesc(text) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  if (t.length <= 160) return t;
  return t.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0c;color:#f2f2f5;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.wrap{max-width:560px;margin:0 auto;padding:16px 16px 44px}
.ig-strip{display:none;align-items:center;gap:10px;background:#131318;border:1px solid #26262f;border-radius:12px;padding:9px 12px;margin-bottom:12px;font-size:12.5px;line-height:1.45;color:#c9c9d4}
.ig-strip.show{display:flex}
.ig-strip .ig-text{flex:1;min-width:0}
.ig-strip b{color:#fff}
.ig-strip button{flex:none;border:1px solid #33333f;background:#1b1b22;color:#f2f2f5;font-weight:700;font-size:12.5px;padding:7px 11px;border-radius:9px;cursor:pointer}
header{display:flex;align-items:center;gap:10px}
header img.logo{width:44px;height:44px;border-radius:12px;flex:none;border:1px solid #26262f}
.head-text{flex:1;min-width:0}
h1.brand,.brand{font-size:17.5px;font-weight:800;line-height:1.2;letter-spacing:-.2px;white-space:nowrap}
.brand a{color:inherit;text-decoration:none}
.tag{color:#9a9aa8;font-size:12.5px;line-height:1.4;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.follow{flex:none;text-decoration:none;color:#f2f2f5;font-weight:700;font-size:13px;padding:8px 12px;border-radius:999px;background:#16161d;border:1px solid #2c2c38}
.follow:active{background:#1e1e28}
.search{position:sticky;top:0;z-index:20;margin:14px -16px 0;padding:8px 16px;background:#0a0a0c}
.search input{width:100%;padding:12px 14px 12px 42px;border-radius:13px;border:1px solid #26262f;background:#121218 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%239a9aa8' stroke-width='2.4'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") no-repeat 14px center;color:#f2f2f5;font-size:16px;outline:none}
.search input:focus{border-color:#4b4b5c}
.search input::placeholder{color:#7c7c8c}
.count{color:#7c7c8c;font-size:12px;margin:6px 2px 0}
.card{background:#101014;border:1px solid #22222b;border-radius:16px;padding:16px 16px 6px;margin-top:14px}
.card h2{font-size:16.5px;font-weight:750;line-height:1.35;letter-spacing:-.1px}
.card h2 a{color:inherit;text-decoration:none}
.card h2 a:hover{text-decoration:underline}
.badges{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}
.kw,.reel{font-size:11px;font-weight:700;letter-spacing:.8px;color:#c9c9d4;background:#1a1a22;border:1px solid #2a2a36;padding:3px 9px;border-radius:999px}
.age{font-size:11px;font-weight:700;color:#fca5a5;border:1px solid #5b2323;background:#1a0e0e;padding:3px 8px;border-radius:999px}
.note{color:#9a9aa8;font-size:13px;line-height:1.55;margin-top:10px}
.tool{display:flex;align-items:center;gap:12px;border-top:1px solid #1e1e27;padding:12px 0}
.tool .info{flex:1;min-width:0}.tool .t{font-weight:700;font-size:15px;line-height:1.35}
.tool a.tlink{color:inherit;text-decoration:none}
.tool a.tlink:hover{text-decoration:underline}
.tool .d{display:block;color:#9a9aa8;font-size:12.5px;margin-top:2px;line-height:1.45}
.tool a.btn{flex:none;text-decoration:none;color:#0a0a0c;font-weight:800;font-size:13.5px;padding:9px 15px;border-radius:11px;background:#f2f2f5;border:1px solid #f2f2f5}
.tool a.btn:active{background:#d8d8e2;transform:scale(.97)}
.empty{display:none;text-align:center;color:#9a9aa8;padding:34px 10px;font-size:14.5px;line-height:1.6}
.foot{text-align:center;color:#6d6d7c;font-size:12.5px;line-height:1.7;margin-top:30px}.foot a{color:#a7a7b3}
.install-btn{flex:none;border:1px solid #f2f2f5;cursor:pointer;color:#0a0a0c;background:#f2f2f5;font-weight:800;font-size:13px;padding:8px 12px;border-radius:999px}
.install-btn:active{background:#d8d8e2}
.install-btn[hidden]{display:none}
.ios-hint{display:none;color:#9a9aa8;font-size:12.5px;line-height:1.5;margin-top:10px}
.ios-hint.show{display:block}
.intro{margin-top:26px;color:#c9c9d4;font-size:14px;line-height:1.65}
.intro h2{font-size:16.5px;color:#f2f2f5;margin-bottom:8px}
.intro p{margin-top:8px}
.intro a{color:#f2f2f5}
.reelnav{margin-top:14px;display:flex;flex-wrap:wrap;gap:6px}
.reelnav a{font-size:12px;font-weight:700;color:#c9c9d4;background:#1a1a22;border:1px solid #2a2a36;padding:5px 10px;border-radius:999px;text-decoration:none}
.crumb{margin-top:16px;font-size:12.5px;color:#7c7c8c}
.crumb a{color:#a7a7b3;text-decoration:none}
h1.reel-h1{font-size:23px;font-weight:800;line-height:1.3;letter-spacing:-.3px;margin-top:8px}
.reel-desc{color:#c9c9d4;font-size:14.5px;line-height:1.65;margin-top:12px}
.ig-btn{display:block;text-align:center;text-decoration:none;color:#0a0a0c;font-weight:800;font-size:14px;padding:12px 15px;border-radius:12px;background:#f2f2f5;margin-top:16px}
.prevnext{display:flex;justify-content:space-between;gap:10px;margin-top:20px;font-size:13px;font-weight:700}
.prevnext a{color:#c9c9d4;text-decoration:none;background:#16161d;border:1px solid #2c2c38;padding:9px 13px;border-radius:11px}
`;

const CLIENT_JS = `
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  // Click counting: sirf tool ka naam aur reel number jata hai.
  Array.prototype.forEach.call(document.querySelectorAll('a[data-tool]'), function (a) {
    a.addEventListener('click', function () {
      try {
        var p = JSON.stringify({ tool: a.getAttribute('data-tool'), reel: a.getAttribute('data-reel') });
        if (navigator.sendBeacon) navigator.sendBeacon('/api/click', new Blob([p], { type: 'application/json' }));
        else fetch('/api/click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: p, keepalive: true }).catch(function () {});
      } catch (e) {}
    });
  });
  // Search: HTML pehle se maujood hai, ye sirf cards chhupata/dikhata hai.
  var qEl = document.getElementById('q');
  if (qEl) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card[data-search]'));
    var countEl = document.getElementById('count');
    var emptyEl = document.getElementById('empty');
    var totalLinks = cards.reduce(function (s, c) { return s + Number(c.getAttribute('data-links') || 0); }, 0);
    qEl.addEventListener('input', function () {
      var q = qEl.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var hit = !q || c.getAttribute('data-search').indexOf(q) !== -1;
        c.style.display = hit ? '' : 'none';
        if (hit) shown += Number(c.getAttribute('data-links') || 0);
      });
      emptyEl.style.display = shown ? 'none' : 'block';
      countEl.textContent = q
        ? (shown ? shown + ' links mile' : '')
        : totalLinks + ' links — nayi reel sab se upar';
    });
  }
  var ua = navigator.userAgent || '';
  var isInApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\\/|Twitter|Snapchat|musical_ly|BytedanceWebview/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua);
  var isIOSSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var PAGE_URL = location.href;
  if (isInApp && !isStandalone) {
    var strip = document.getElementById('igStrip');
    var copyBtn = document.getElementById('igCopy');
    strip.classList.add('show');
    copyBtn.addEventListener('click', function () {
      function done() { copyBtn.textContent = 'Copy ho gaya ✓'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(PAGE_URL).then(done).catch(function () { copyBtn.textContent = PAGE_URL; });
      } else copyBtn.textContent = PAGE_URL;
    });
    return;
  }
  if (isStandalone) return;
  if (isIOSSafari) {
    document.getElementById('iosHint').classList.add('show');
    return;
  }
  var installBtn = document.getElementById('installBtn');
  var deferredPrompt = null;
  // preventDefault NAHI karna: Chrome apna native install banner khud dikhayega.
  window.addEventListener('beforeinstallprompt', function (e) {
    deferredPrompt = e;
    installBtn.hidden = false;
    if (e.userChoice && e.userChoice.then) {
      e.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') { deferredPrompt = null; installBtn.hidden = true; }
      }).catch(function () {});
    }
  });
  installBtn.addEventListener('click', function () {
    if (!deferredPrompt) { installBtn.hidden = true; return; }
    var evt = deferredPrompt;
    installBtn.disabled = true;
    try { evt.prompt(); } catch (err) {
      deferredPrompt = null; installBtn.hidden = true; installBtn.disabled = false; return;
    }
    if (evt.userChoice && evt.userChoice.then) {
      evt.userChoice.then(function () {
        deferredPrompt = null; installBtn.hidden = true; installBtn.disabled = false;
      }).catch(function () {
        deferredPrompt = null; installBtn.hidden = true; installBtn.disabled = false;
      });
    } else { deferredPrompt = null; installBtn.hidden = true; installBtn.disabled = false; }
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null; installBtn.hidden = true;
  });
})();
`;

function head({ title, description, canonical, ogType = 'website', jsonLd = null, noindex = false }) {
  const verify = String(process.env.GOOGLE_SITE_VERIFICATION || '').replace(/[^A-Za-z0-9_-]/g, '');
  return `<!DOCTYPE html>
<html lang="ur-Latn"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<link rel="canonical" href="${esc(canonical)}">
${verify ? `<meta name="google-site-verification" content="${verify}">\n` : ''}<meta property="og:site_name" content="Sahi AI Tools">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Sahi AI Tools — har reel ke links">
<meta property="og:locale" content="ur_PK">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#000000">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/icon-192.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Sahi AI">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>\n` : ''}<style>${CSS}</style></head><body>
<div class="wrap">
<div class="ig-strip" id="igStrip">
  <div class="ig-text"><b>Chrome mein kholo</b> — upar <b>⋮</b> menu dabao, phir <b>Open in Chrome</b> chuno. Wahan app install bhi ho jayegi.</div>
  <button id="igCopy" type="button">Link copy karo</button>
</div>`;
}

function header(brandHtml) {
  return `<header>
  <a href="/" aria-label="Sahi AI Tools home"><img class="logo" src="/icon-192.png" alt="Sahi AI Tools logo" width="44" height="44"></a>
  <div class="head-text">
    ${brandHtml}
    <p class="tag">Roz AI tools ke links</p>
  </div>
  <button class="install-btn" id="installBtn" type="button" hidden>Install</button>
  <a class="follow" href="${INSTAGRAM}" target="_blank" rel="noopener">Follow</a>
</header>
<p class="ios-hint" id="iosHint">iPhone par app lagani hai to Safari mein <b>Share</b> dabao, phir <b>Add to Home Screen</b> chuno.</p>`;
}

function footer() {
  return `<p class="foot">Roz nayi AI tool ki video — <a href="${INSTAGRAM}" target="_blank" rel="noopener">@sahi.ai.tools</a><br>Kuch tools free hain aur kuch paid hain, limits aur pricing waqt ke sath badal sakte hain.</p>
</div>
<script>${CLIENT_JS}</script>
</body></html>`;
}

function badges(g) {
  return `<div class="badges"><span class="reel">REEL ${esc(g.number)}</span><span class="kw">KEYWORD: ${esc(g.keyword)}</span>${g.age ? `<span class="age">${esc(g.age)}</span>` : ''}</div>`;
}

function toolRows(g) {
  return g.tools.map((r) => `
    <div class="tool"><div class="info"><a class="t tlink" href="${esc(r.url)}" target="_blank" rel="noopener" data-tool="${esc(r.tool_name)}" data-reel="${esc(g.number)}">${esc(r.tool_name)}</a><span class="d">${esc(r.description)}</span></div><a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener" data-tool="${esc(r.tool_name)}" data-reel="${esc(g.number)}">${esc(r.button_text || 'Kholo')} ↗</a></div>`).join('');
}

function homePage(groups) {
  const total = groups.reduce((s, g) => s + g.tools.length, 0);
  const title = 'Sahi AI Tools — Har Reel Ke AI Tool Links';
  const description = metaDesc(
    'Sahi AI Tools par Instagram @sahi.ai.tools ki har reel mein bataye gaye free AI tools ke asal links hain, reel number aur keyword ke sath. Tool dhoondo aur seedha kholo.'
  );
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', name: 'Sahi AI Tools', url: SITE + '/',
        description, inLanguage: 'ur-Latn',
        publisher: { '@type': 'Person', name: 'Sahi', sameAs: [INSTAGRAM] },
      },
      {
        '@type': 'ItemList', name: 'Har reel ke links',
        itemListElement: groups.map((g, i) => ({
          '@type': 'ListItem', position: i + 1, name: g.title, url: `${SITE}/reel/${g.number}`,
        })),
      },
    ],
  };
  const cards = groups.map((g) => {
    const search = (g.title + ' ' + g.keyword + ' reel ' + g.number + ' ' +
      g.tools.map((t) => t.tool_name + ' ' + t.description).join(' ')).toLowerCase();
    return `<section class="card" data-search="${esc(search)}" data-links="${g.tools.length}">
  <h2><a href="/reel/${esc(g.number)}">${esc(g.title)}</a></h2>
  ${badges(g)}
  ${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}${toolRows(g)}
</section>`;
  }).join('\n');
  const reelNav = groups.map((g) => `<a href="/reel/${esc(g.number)}">Reel ${esc(g.number)}</a>`).join('');
  return head({ title, description, canonical: SITE + '/', jsonLd }) +
    header('<h1 class="brand">Sahi AI Tools</h1>') + `
<div class="search"><input id="q" type="search" placeholder="Tool ya reel number" autocomplete="off" aria-label="Tool ya reel number dhoondo"></div>
<div class="count" id="count">${total} links — nayi reel sab se upar</div>
<main id="list">
${cards}
</main>
<div class="empty" id="empty">Is naam ka koi tool nahi mila.<br>Doosra lafz likh kar dekho, ya keyword likho — jaise ANIMATE, PRISM, GPU.</div>
<section class="intro">
  <h2>Sahi AI Tools kya hai?</h2>
  <p>Ye page Instagram account <a href="${INSTAGRAM}" target="_blank" rel="noopener">@sahi.ai.tools</a> ki har reel ke links ka ghar hai. Roz ek nayi AI tool ki chhoti si video aati hai, aur reel mein bataye gaye har tool ka asal link yahan reel number aur keyword ke sath mil jata hai, taake comment mein keyword likhne ke baghair bhi link foran mil jaye.</p>
  <p>Har reel ka apna page bhi hai, jahan us reel ki tafseel aur saare links ek jagah hain. Neeche se kisi bhi reel ka page kholo, ya upar search mein tool ka naam ya reel number likho.</p>
  <nav class="reelnav" aria-label="Saari reels">${reelNav}</nav>
</section>
` + footer();
}

function reelPage(g, groups) {
  const desc = reelDescription(g);
  const title = `${g.title} — Reel ${g.number} Ke Links | Sahi AI Tools`;
  const description = metaDesc(desc);
  const canonical = `${SITE}/reel/${g.number}`;
  const known = REELS[g.number] || {};
  const idx = groups.findIndex((x) => x.number === g.number);
  const newer = idx > 0 ? groups[idx - 1] : null;
  const older = idx < groups.length - 1 ? groups[idx + 1] : null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', name: title, url: canonical, description, inLanguage: 'ur-Latn',
        isPartOf: { '@type': 'WebSite', name: 'Sahi AI Tools', url: SITE + '/' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sahi AI Tools', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Reel ' + g.number, item: canonical },
        ],
      },
    ],
  };
  return head({ title, description, canonical, ogType: 'article', jsonLd }) +
    header('<p class="brand"><a href="/">Sahi AI Tools</a></p>') + `
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Saari reels</a> / Reel ${esc(g.number)}</nav>
<main>
<h1 class="reel-h1">${esc(g.title)}</h1>
${badges(g)}
<p class="reel-desc">${esc(desc)}</p>
${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}
<section class="card" aria-label="Reel ${esc(g.number)} ke links">${toolRows(g)}
</section>
${known.instagram ? `<a class="ig-btn" href="${esc(known.instagram)}" target="_blank" rel="noopener">Instagram par ye reel dekho ↗</a>` : ''}
<nav class="prevnext" aria-label="Doosri reels">
  <span>${older ? `<a href="/reel/${esc(older.number)}">← Reel ${esc(older.number)}</a>` : ''}</span>
  <span><a href="/">Saari reels</a></span>
  <span>${newer ? `<a href="/reel/${esc(newer.number)}">Reel ${esc(newer.number)} →</a>` : ''}</span>
</nav>
</main>
` + footer();
}

function notFoundPage() {
  const title = 'Page nahi mila | Sahi AI Tools';
  return head({
    title, description: 'Ye page nahi mila. Saari reels ke links homepage par hain.',
    canonical: SITE + '/', noindex: true,
  }) + header('<p class="brand"><a href="/">Sahi AI Tools</a></p>') + `
<main>
<h1 class="reel-h1">Ye page nahi mila</h1>
<p class="reel-desc">Shayad reel number ghalat hai. Saari reels ke links homepage par hain, wahan search se tool ya reel number dhoond lo.</p>
<a class="ig-btn" href="/">Homepage par jao</a>
</main>
` + footer();
}

function sitemap(groups) {
  const today = new Date().toISOString().slice(0, 10);
  const lastmod = (g) => (REELS[g.number] && REELS[g.number].updated) || today;
  const homeMod = groups.length ? groups.map(lastmod).sort().pop() : today;
  const urls = [
    `  <url><loc>${SITE}/</loc><lastmod>${homeMod}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    ...groups.map((g) =>
      `  <url><loc>${SITE}/reel/${g.number}</loc><lastmod>${lastmod(g)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export default async function handler(req, res) {
  const url = new URL(req.url, SITE);
  const route = url.searchParams.get('route') || 'home';
  const groups = groupRows(await getRows());
  const cacheHeader = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';
  try {
    if (route === 'sitemap') {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', cacheHeader);
      return res.status(200).send(sitemap(groups));
    }
    if (route === 'reel') {
      const g = groups.find((x) => x.number === String(url.searchParams.get('n') || ''));
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (!g) {
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
        return res.status(404).send(notFoundPage());
      }
      res.setHeader('Cache-Control', cacheHeader);
      return res.status(200).send(reelPage(g, groups));
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cacheHeader);
    return res.status(200).send(homePage(groups));
  } catch (err) {
    // Kuch bhi bigde to backup links ke sath saada page, khaali kabhi nahi.
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    return res.status(200).send(homePage(groupRows(BACKUP)));
  }
}
