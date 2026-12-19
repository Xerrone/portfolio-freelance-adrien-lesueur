// Génère le HTML statique du site à partir des données de index.html :
//  - prérendu de la page d'accueil (FR) dans <div id="app">, hydraté ensuite par React
//  - une page par service et par étude de cas, plus les deux pages d'index
//  - assets/site.css, sitemap.xml
// Usage : npm install && npm run build  (à relancer après chaque modification de index.html)

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const React = require("react");
const ReactDOMServer = require("react-dom/server");

const ROOT = path.join(__dirname, "..");
// Seule URL absolue du site : à changer ici le jour où un nom de domaine est branché.
const SITE_URL = "https://xerrone.github.io/portfolio-freelance-adrien-lesueur/";
const TODAY = new Date().toISOString().slice(0, 10);

// Services → études de cas qui les illustrent
const SERVICE_CASES = {
  "services/implementation-zoho-crm/": ["kereis-formation", "kampus-academy", "methode-aristote", "etablissements-renard", "seira-formation"],
  "services/deploiement-zoho-one/": ["methode-aristote", "seira-formation", "etablissements-renard"],
  "services/automatisation-processus-zoho/": ["kampus-academy", "methode-aristote", "seira-formation", "ecole-francaise"],
  "services/formation-support-zoho/": ["ecole-francaise", "seira-formation"]
};
// Titre de page (h1) et balise <title> par service
const SERVICE_SEO = {
  "services/implementation-zoho-crm/": { h1: "Implémentation Zoho CRM", title: "Implémentation Zoho CRM — Consultant freelance | Adrien Lesueur" },
  "services/deploiement-zoho-one/": { h1: "Déploiement Zoho One", title: "Déploiement Zoho One — Consultant freelance | Adrien Lesueur" },
  "services/automatisation-processus-zoho/": { h1: "Automatisation des processus avec Zoho", title: "Automatisation Zoho (Flow, Deluge, Blueprint) | Adrien Lesueur" },
  "services/formation-support-zoho/": { h1: "Formation et support Zoho", title: "Formation et support Zoho — Consultant freelance | Adrien Lesueur" }
};

// ---------- lecture de la source ----------
const indexPath = path.join(ROOT, "index.html");
let html = fs.readFileSync(indexPath, "utf8");

const appStart = html.indexOf("<script>function _slicedToArray(");
const appEnd = html.indexOf("</script>", appStart);
let appCode = html.slice(appStart + "<script>".length, appEnd);
appCode = appCode.slice(0, appCode.indexOf("(function () {\n  var root = document.getElementById('app');"));

const ctx = {
  React,
  ReactDOM: {},
  console,
  window: {},
  document: {},
  localStorage: { getItem: () => null, setItem: () => {} }
};
vm.createContext(ctx);
vm.runInContext(appCode + "\n;this.__out = { App, I18N, Icon, CALENDLY, EMAIL, LOGOS };", ctx);
const { App, I18N, Icon, CALENDLY, EMAIL, LOGOS } = ctx.__out;
const t = I18N.fr;

// ---------- 1. prérendu de l'accueil ----------
const appHtml = ReactDOMServer.renderToString(React.createElement(App));
html = html.replace(/<!--prerender-->[\s\S]*?<!--\/prerender-->/, "<!--prerender-->" + appHtml + "<!--/prerender-->");
fs.writeFileSync(indexPath, html);

// ---------- 2. feuille de style partagée ----------
const css = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>"));
fs.mkdirSync(path.join(ROOT, "assets"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "assets/site.css"), css.trim() + "\n\n" + fs.readFileSync(path.join(__dirname, "page.css"), "utf8"));

// ---------- 3. pages ----------
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const icon = (name) => ReactDOMServer.renderToStaticMarkup(React.createElement(Icon[name]));
const clip = (v, n) => (v.length <= n ? v : v.slice(0, v.lastIndexOf(" ", n - 1)) + "…");
const caseSlug = (c) => c.slug.split("/")[1];
const cases = t.work.featuredCases;
const services = t.services.cards;
const findCase = (slug) => cases.find((c) => caseSlug(c) === slug);

function page({ rel, title, description, h1, crumbs, body, jsonld }) {
  const up = "../".repeat(rel.split("/").filter(Boolean).length);
  const url = SITE_URL + rel;
  const crumbLd = {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: SITE_URL + c.rel }))
  };
  const ld = { "@context": "https://schema.org", "@graph": [crumbLd].concat(jsonld || []) };
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<!-- Fichier généré par scripts/build.js : modifier index.html puis relancer npm run build -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XLXF8BK97P"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XLXF8BK97P', { 'anonymize_ip': true, 'cookie_flags': 'SameSite=None;Secure' });
</script>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="Adrien Lesueur">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/x-icon" href="${up}favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="${up}favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="${up}apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Adrien Lesueur — Expert Zoho One France">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fontsLink}
<link rel="stylesheet" href="${up}assets/site.css">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
</head>
<body class="subpage">
<div class="bg-field"></div>
<div class="bg-grid"></div>
<header class="sp-nav">
  <div class="container sp-nav-in">
    <a class="sp-brand" href="${up}"><span class="sp-logo">A</span>Adrien Lesueur <span class="sp-muted">· Zoho One</span></a>
    <nav class="sp-links" aria-label="Navigation principale">
      <a href="${up}services/">Services</a>
      <a href="${up}etudes-de-cas/">Études de cas</a>
      <a href="${up}#pricing">Collaboration</a>
      <a class="btn btn-primary" href="${CALENDLY}" target="_blank" rel="noopener noreferrer">Réserver un appel</a>
    </nav>
  </div>
</header>
<main class="container sp-main">
  <nav class="sp-crumbs" aria-label="Fil d'Ariane">${crumbs
    .map((c, i) => (i < crumbs.length - 1 ? `<a href="${up}${c.rel}">${esc(c.name)}</a><span>›</span>` : `<span aria-current="page">${esc(c.name)}</span>`))
    .join("")}</nav>
  <h1 class="sp-h1">${esc(h1)}</h1>
${body.replace(/\{\{UP\}\}/g, up)}
  <section class="cta-final sp-cta">
    <h2>Un projet Zoho à cadrer ?</h2>
    <p>Un appel de 30 minutes, gratuit, pour comprendre votre contexte et voir si je peux vous aider.</p>
    <div class="btns">
      <a class="btn btn-primary btn-lg" href="${CALENDLY}" target="_blank" rel="noopener noreferrer">Réserver un appel découverte</a>
      <a class="btn btn-ghost btn-lg" href="mailto:${EMAIL}">${EMAIL}</a>
    </div>
  </section>
</main>
<footer>
  <div class="container foot">
    <div>© ${new Date().getFullYear()} Adrien Lesueur — Consultant freelance Zoho One · France</div>
    <div class="links"><a href="${up}">Accueil</a><a href="${up}services/">Services</a><a href="${up}etudes-de-cas/">Études de cas</a></div>
  </div>
</footer>
</body>
</html>
`;
}

const fontsLink = (html.match(/<link href="https:\/\/(?:fonts\.googleapis\.com|api\.fontshare\.com)[^>]+rel="stylesheet">/g) || []).join("\n");
const HOME = { name: "Accueil", rel: "" };
const PERSON = { "@id": SITE_URL + "#adrien" };

function caseCard(c) {
  return `<a class="sp-card" href="{{UP}}${c.slug}">
      <span class="sp-card-k">${esc(c.industry)}</span>
      <strong>${esc(c.company)}</strong>
      <span>${esc(c.headline)}</span>
    </a>`;
}
function list(items, ic) {
  return `<ul>${items.map((x) => `<li>${icon(ic)}${esc(x)}</li>`).join("")}</ul>`;
}

const pages = [];
const write = (rel, content) => {
  fs.mkdirSync(path.join(ROOT, rel), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel, "index.html"), content);
  pages.push(rel);
};

// études de cas
const CASES_HUB = { name: "Études de cas", rel: "etudes-de-cas/" };
for (const c of cases) {
  const relatedServices = services.filter((s) => SERVICE_CASES[s.slug].includes(caseSlug(c)));
  const blocks = [
    [t.work.labels.problem, c.problems, "alert", ""],
    [t.work.labels.objectives, c.objectives, "arrow", ""],
    [t.work.labels.actions, c.actions, "check", ""],
    [c.resultsLabel || t.work.labels.results, c.results, "check", " accent"]
  ].filter((b) => b[1] && b[1].length);
  const logo = c.logo && LOGOS[c.logo] ? `<img class="sp-logo-img" src="{{UP}}${LOGOS[c.logo]}" alt="${esc(c.company)}">` : "";
  const body = `  <div class="fcase sp-case">
    <div class="fcase-top">
      <div class="fcase-labels">
        <span class="flab ind">${esc(c.industry)}</span>
        <span class="flab stat">${esc(c.status)}</span>
        ${c.period ? `<span class="flab stat">${esc(c.period)}</span>` : ""}
      </div>
      ${logo}
    </div>
    <p class="company">${esc(c.company)}</p>
    <h2 class="sp-h2">Contexte</h2>
    <p class="context">${esc(c.context)}</p>
    <div class="fcase-grid">
${blocks
  .map(
    (b, i) => `      <section class="fblock${b[3]}">
        <h2 class="sp-blockh"><span class="n">${i + 1}</span>${esc(b[0])}</h2>
        ${list(b[1], b[2])}
      </section>`
  )
  .join("\n")}
    </div>
    <div class="fcase-tools">
      <h2 class="lbl">${esc(t.work.labels.tools)}</h2>
      <div class="list">${c.tools.map((x) => `<span class="tool">${esc(x)}</span>`).join("")}</div>
    </div>
  </div>
  <section class="sp-section">
    <h2>Services mobilisés</h2>
    <div class="sp-grid">${relatedServices
      .map((s) => `<a class="sp-card" href="{{UP}}${s.slug}"><strong>${esc(SERVICE_SEO[s.slug].h1)}</strong><span>${esc(s.d)}</span></a>`)
      .join("")}</div>
  </section>
  <section class="sp-section">
    <h2>Autres études de cas</h2>
    <div class="sp-grid">${cases.filter((o) => o !== c).map(caseCard).join("")}</div>
  </section>`;
  write(
    c.slug,
    page({
      rel: c.slug,
      title: `${c.company} : ${c.headline} | Étude de cas Zoho`,
      description: clip(c.context, 155),
      h1: `${c.company} — ${c.headline}`,
      crumbs: [HOME, CASES_HUB, { name: c.company, rel: c.slug }],
      body,
      jsonld: [{
        "@type": "Article",
        headline: `${c.company} — ${c.headline}`,
        description: clip(c.context, 155),
        author: PERSON,
        publisher: PERSON,
        mainEntityOfPage: SITE_URL + c.slug,
        inLanguage: "fr",
        keywords: c.tools.join(", ")
      }]
    })
  );
}
write(
  CASES_HUB.rel,
  page({
    rel: CASES_HUB.rel,
    title: "Études de cas Zoho CRM et Zoho One | Adrien Lesueur",
    description: "Missions Zoho CRM et Zoho One détaillées : contexte, problèmes, actions menées, résultats et outils. Formation, éducation, santé, services, industrie.",
    h1: "Études de cas Zoho",
    crumbs: [HOME, CASES_HUB],
    body: `  <p class="sp-lead">Missions Zoho menées pour des organismes de formation, des entreprises d'éducation, de santé, de services et d'industrie : contexte, problèmes, actions menées et résultats.</p>
  <div class="sp-grid">${cases.map(caseCard).join("")}</div>`,
    jsonld: [{ "@type": "CollectionPage", name: "Études de cas Zoho", url: SITE_URL + CASES_HUB.rel, author: PERSON }]
  })
);

// services
const SERVICES_HUB = { name: "Services", rel: "services/" };
for (const s of services) {
  const seo = SERVICE_SEO[s.slug];
  const related = SERVICE_CASES[s.slug].map(findCase).filter(Boolean);
  const body = `  <p class="sp-lead">${esc(s.d)}</p>
  <div class="fcase-grid sp-svc">
    <section class="fblock">
      <h2 class="sp-blockh">Livrables</h2>
      ${list(s.deliv, "check")}
    </section>
    <section class="fblock accent">
      <h2 class="sp-blockh">${esc(t.services.outLabel)}</h2>
      <p class="sp-out">${esc(s.out)}</p>
    </section>
  </div>
  <section class="sp-section">
    <h2>Méthode</h2>
    <ol class="sp-steps">${t.process.steps
      .map((st) => `<li><span class="sp-card-k">${esc(st.n)} · ${esc(st.meta)}</span><strong>${esc(st.t)}</strong><span>${esc(st.d)}</span></li>`)
      .join("")}</ol>
  </section>
  <section class="sp-section">
    <h2>Missions réalisées</h2>
    <div class="sp-grid">${related.map(caseCard).join("")}</div>
  </section>
  <section class="sp-section">
    <h2>Autres services</h2>
    <div class="sp-grid">${services
      .filter((o) => o !== s)
      .map((o) => `<a class="sp-card" href="{{UP}}${o.slug}"><strong>${esc(SERVICE_SEO[o.slug].h1)}</strong><span>${esc(o.d)}</span></a>`)
      .join("")}</div>
  </section>`;
  write(
    s.slug,
    page({
      rel: s.slug,
      title: seo.title,
      description: clip(s.d + " " + s.out, 155),
      h1: seo.h1,
      crumbs: [HOME, SERVICES_HUB, { name: seo.h1, rel: s.slug }],
      body,
      jsonld: [{
        "@type": "Service",
        name: seo.h1,
        description: s.d,
        serviceType: seo.h1,
        provider: PERSON,
        areaServed: ["France", "Belgique", "Suisse", "Luxembourg", "Canada"],
        url: SITE_URL + s.slug
      }]
    })
  );
}
write(
  SERVICES_HUB.rel,
  page({
    rel: SERVICES_HUB.rel,
    title: "Services Zoho : CRM, Zoho One, automatisation, formation | Adrien Lesueur",
    description: "Consultant freelance Zoho : implémentation Zoho CRM, déploiement Zoho One, automatisation des processus et formation des équipes.",
    h1: "Services Zoho",
    crumbs: [HOME, SERVICES_HUB],
    body: `  <p class="sp-lead">${esc(t.services.sub)}</p>
  <div class="sp-grid">${services
    .map((s) => `<a class="sp-card" href="{{UP}}${s.slug}"><strong>${esc(SERVICE_SEO[s.slug].h1)}</strong><span>${esc(s.d)}</span></a>`)
    .join("")}</div>`,
    jsonld: [{ "@type": "CollectionPage", name: "Services Zoho", url: SITE_URL + SERVICES_HUB.rel, author: PERSON }]
  })
);

// ---------- 4. sitemap ----------
const urls = [""].concat(pages);
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${SITE_URL}${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`).join("\n")}
</urlset>
`
);

console.log("accueil prérendu :", Math.round(appHtml.length / 1024), "Ko");
console.log(pages.length, "pages :", pages.join(", "));
