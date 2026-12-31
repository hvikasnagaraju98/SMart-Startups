#!/usr/bin/env node
/**
 * SMart Startups — Zero-Dependency Blueprint Validator & Static Site Builder
 *
 * Reads data/blueprints/*.json (single source of truth), validates against
 * templates/blueprint.schema.json rules, reconciles BOM & unit-economics math,
 * generates clean CSV downloads, and builds static SEO-ready HTML pages under
 * blueprints/<slug>.html.
 *
 * Usage: node scripts/build.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const BADGE_LABELS = {
  'verified-portal': 'Verified Portal',
  'published-std': 'Published Standard',
  benchmark: 'Benchmark',
  indicative: 'Indicative Estimate',
  'to-verify': 'Verify Before Buying',
};

const VALID_BADGES = new Set(Object.keys(BADGE_LABELS));

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function csvCell(value) {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function fmtINR(n) {
  return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
}

function badgeHtml(code) {
  const key = VALID_BADGES.has(code) ? code : 'indicative';
  return `<span class="ss-badge ss-badge-${key}">${esc(BADGE_LABELS[key])}</span>`;
}

function routeBadgeHtml(route, cat) {
  if (cat === 'india') {
    return `<span class="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-brand-green border border-green-200 whitespace-nowrap">${esc(route)}</span>`;
  }
  if (cat === 'import') {
    return `<span class="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-brand-orange border border-orange-200 whitespace-nowrap">${esc(route)}</span>`;
  }
  return `<span class="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300 whitespace-nowrap">${esc(route)}</span>`;
}

function validateBlueprint(bp, label, schema) {
  const errors = [];
  for (const field of schema.required) {
    if (bp[field] === undefined || bp[field] === null) {
      errors.push(`[${label}] Missing required field: ${field}`);
    }
  }
  if (!/^SM-S\d{2}-I\d{2}$/.test(bp.id || '')) {
    errors.push(`[${label}] Invalid id format: ${bp.id} (expected SM-SXX-IXX)`);
  }
  if (!/^s\d{2}-\d{2}-[a-z0-9-]+$/.test(bp.slug || '')) {
    errors.push(`[${label}] Invalid slug format: ${bp.slug}`);
  }
  if (bp.meta?.language !== 'en') {
    errors.push(`[${label}] meta.language must be "en" in current phase`);
  }
  for (const item of bp.bom?.items || []) {
    if (item.costLowINR > item.costHighINR) {
      errors.push(`[${label}] BOM ${item.partId}: costLowINR > costHighINR`);
    }
    if (!VALID_BADGES.has(item.badge)) {
      errors.push(`[${label}] BOM ${item.partId}: invalid badge "${item.badge}"`);
    }
  }
  for (const sc of bp.unitEconomics?.scenarios || []) {
    for (const r of [...sc.capexItems, ...sc.unitCostItems]) {
      if (r.lowINR > r.highINR) {
        errors.push(`[${label}] Scenario ${sc.id} item "${r.item}": lowINR > highINR`);
      }
    }
  }
  for (const c of bp.citations || []) {
    if (!VALID_BADGES.has(c.badge)) {
      errors.push(`[${label}] Citation ${c.id}: invalid badge "${c.badge}"`);
    }
    if (!/^https:\/\//.test(c.url || '')) {
      errors.push(`[${label}] Citation ${c.id}: URL must use https://`);
    }
  }
  return errors;
}

function writeBOMCsv(bp, outDir, checkOnly, errors) {
  const header = [
    'Part ID',
    'Sub-Assembly',
    'Component',
    'Indicative Spec',
    'Qty',
    'Unit',
    'Sourcing Route',
    'Cost Low (INR)',
    'Cost High (INR)',
    'HSN Code (To Verify)',
    'Lead Time Note',
    'Verification Status',
    'Notes',
  ];
  const lines = [header.map(csvCell).join(',')];
  for (const item of bp.bom.items) {
    lines.push([
      item.partId,
      item.group,
      item.component,
      item.spec,
      item.qty,
      item.unit,
      item.route,
      item.costLowINR,
      item.costHighINR,
      item.hsCode,
      item.leadTime || '',
      item.badge.toUpperCase(),
      item.notes || '',
    ].map(csvCell).join(','));
  }
  lines.push('');
  lines.push([
    'Disclaimer', '', '', '', '', '', '', '', '', '', '', '',
    'SMart Startups only provides ideas, informational blueprints, and facilitation guidance. Customers are responsible for independently verifying all facts, specifications, HSN codes, duties, quotes, safety requirements, and business decisions. Zero guarantee of outcomes.',
  ].map(csvCell).join(','));

  const outPath = path.join(outDir, '02_bom_master.csv');
  const content = lines.join('\n') + '\n';
  if (checkOnly) {
    const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n') : '';
    if (existing !== content) errors.push(`Out of sync: ${path.relative(ROOT, outPath)} (run node scripts/build.mjs)`);
  } else {
    fs.writeFileSync(outPath, content, 'utf8');
  }
}

function writeUnitEconomicsCsv(bp, outDir, checkOnly, errors) {
  const header = [
    'Scenario',
    'Batch Size',
    'Cost Category',
    'Line Item',
    'Low (INR)',
    'High (INR)',
    'Verification Status',
    'Notes',
  ];
  const lines = [header.map(csvCell).join(',')];
  for (const sc of bp.unitEconomics.scenarios) {
    let capLow = 0, capHigh = 0;
    for (const r of sc.capexItems) {
      capLow += r.lowINR; capHigh += r.highINR;
      lines.push([sc.label, sc.batchSize, 'CAPEX', r.item, r.lowINR, r.highINR, 'INDICATIVE', r.note || ''].map(csvCell).join(','));
    }
    lines.push([sc.label, sc.batchSize, 'CAPEX Subtotal', 'Total Indicative Workshop / Setup CAPEX', capLow, capHigh, 'INDICATIVE', 'Reconciled sum'].map(csvCell).join(','));
    let uLow = 0, uHigh = 0;
    for (const r of sc.unitCostItems) {
      uLow += r.lowINR; uHigh += r.highINR;
      lines.push([sc.label, sc.batchSize, 'Unit Cost', r.item, r.lowINR, r.highINR, 'INDICATIVE', r.note || ''].map(csvCell).join(','));
    }
    lines.push([sc.label, sc.batchSize, 'Unit Cost Subtotal', 'Total Indicative Direct Cost per Unit', uLow, uHigh, 'INDICATIVE', sc.referenceSellingBand].map(csvCell).join(','));
  }
  lines.push('');
  lines.push([
    'Disclaimer', '', '', '', '', '', '',
    bp.unitEconomics.disclaimer,
  ].map(csvCell).join(','));

  const outPath = path.join(outDir, '03_unit_economics_model.csv');
  const content = lines.join('\n') + '\n';
  if (checkOnly) {
    const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n') : '';
    if (existing !== content) errors.push(`Out of sync: ${path.relative(ROOT, outPath)} (run node scripts/build.mjs)`);
  } else {
    fs.writeFileSync(outPath, content, 'utf8');
  }
}

function renderBlueprintPage(bp, catalog, enDict) {
  const favIcon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='10' fill='%23ffffff'/%3E%3Cpath d='M7 24C5 18 9 11 15 11C19 11 21 14 23 19L30 10' stroke='%23FF7A00' stroke-width='4' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3Cpath d='M23 19L31 9M31 9H25M31 9V15' stroke='%23009B1F' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E`;
  const logoPath = '../assets/img/smart-startups-logo.png';
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    name: bp.meta.title,
    description: bp.meta.description,
    identifier: bp.id,
    version: bp.meta.version,
    dateModified: bp.lastVerified,
    inLanguage: bp.meta.language,
    publisher: { '@type': 'Organization', name: 'SMart Startups' },
  });

  const sections = [
    ['abstract', '00 Abstract'],
    ['market', '01 Market'],
    ['competitors', '02 Benchmarks'],
    ['architecture', '03 Architecture'],
    ['attachments', '04 Attachments'],
    ['bom', '05 BOM'],
    ['manufacturing', '06 Workshop'],
    ['economics', '07 Economics'],
    ['business', '08 Model & Roadmap'],
    ['regulatory', '09 Standards & Govt'],
    ['downloads', '10 Downloads & Sources'],
  ];

  const firstAtt = bp.attachments[0];
  const coreBomLow = bp.bom.items.filter((i) => !i.partId.startsWith('HD-')).reduce((a, b) => a + b.costLowINR, 0);
  const coreBomHigh = bp.bom.items.filter((i) => !i.partId.startsWith('HD-')).reduce((a, b) => a + b.costHighINR, 0);
  const fullBomLow = bp.bom.items.reduce((a, b) => a + b.costLowINR, 0);
  const fullBomHigh = bp.bom.items.reduce((a, b) => a + b.costHighINR, 0);

  const sectorCards = catalog.sectors.map((s) => {
    const borderClass = s.accent === 'orange' ? 'border-l-brand-orange' : s.accent === 'green' ? 'border-l-brand-green' : 'border-l-slate-400';
    const textClass = s.accent === 'orange' ? 'text-brand-orange' : s.accent === 'green' ? 'text-brand-green' : 'text-slate-500';
    return `<div class="glass-card rounded-2xl p-4 border-l-4 ${borderClass}">
      <div class="text-[11px] font-bold ${textClass} mb-1">SECTOR ${esc(s.number)}</div>
      <div class="text-sm font-semibold text-slate-900">${esc(s.title)}</div>
    </div>`;
  }).join('\n');

  const safeJsonEmbed = JSON.stringify(bp).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(bp.meta.title)}</title>
  <meta name="description" content="${esc(bp.meta.description)}" />
  <meta property="og:title" content="${esc(bp.meta.title)}" />
  <meta property="og:description" content="${esc(bp.meta.description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://hvikasnagaraju98.github.io/SMart-Startups/blueprints/${esc(bp.slug)}.html" />
  <meta property="og:image" content="https://hvikasnagaraju98.github.io/SMart-Startups/assets/img/smart-startups-logo.png" />
  <link rel="canonical" href="https://hvikasnagaraju98.github.io/SMart-Startups/blueprints/${esc(bp.slug)}.html" />
  <link rel="icon" type="image/svg+xml" href="${favIcon}" />
  <script type="application/ld+json">${jsonLd}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: { sans: ['Inter', 'sans-serif'] },
          colors: {
            brand: {
              orange: '#FF7A00',
              orangeDeep: '#F97316',
              green: '#009B1F',
              greenDeep: '#0B8A1E',
              ink: '#0F172A',
              muted: '#475569',
              surface: '#F8FAF9'
            }
          }
        }
      }
    }
  </script>
  <link rel="stylesheet" href="../assets/css/tokens.css" />
  <link rel="stylesheet" href="../assets/css/components.css" />
</head>
<body class="min-h-screen relative selection:bg-orange-100 selection:text-slate-900">
  <a href="#main-content" class="skip-link">Skip to blueprint content</a>

  <!-- Shared Sticky Header -->
  <header class="glass-nav sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
      <a href="../index.html" class="flex items-center gap-2.5 shrink-0 group" title="Back to Home">
        <div class="h-11 px-2.5 rounded-2xl bg-white/95 border border-slate-200/80 shadow-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          <img src="${logoPath}" alt="SMart Startups" class="nav-logo" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
          <div class="hidden items-center gap-1.5" aria-hidden="true">
            <svg viewBox="0 0 36 28" class="w-8 h-6" fill="none">
              <path d="M5 20C3 14 7 7 13 7C17 7 19 10 21 15L29 6" stroke="#FF7A00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 15L31 5M31 5H24M31 5V12" stroke="#009B1F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="text-xs font-extrabold tracking-tight text-brand-green">SMart</span>
          </div>
        </div>
        <div class="leading-tight hidden sm:block">
          <div class="text-sm font-extrabold tracking-tight text-brand-green">
            <span class="text-brand-orange">S</span>Mart <span class="text-slate-900">Startups</span>
          </div>
          <div class="text-[10px] font-medium uppercase tracking-widest text-slate-500">${esc(bp.id)} · v${esc(bp.meta.version)}</div>
        </div>
      </a>

      <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-1 bg-white/65 border border-slate-200/75 rounded-full p-1">
        <a href="../index.html" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-orange hover:bg-white transition-all" data-i18n="nav.home">← Home</a>
        <a href="#market" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all">Market</a>
        <a href="#architecture" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all">Architecture</a>
        <a href="#bom" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all">BOM</a>
        <a href="#economics" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all">Economics</a>
        <a href="#downloads" class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all">Downloads</a>
      </nav>

      <div class="flex items-center gap-2 shrink-0">
        <span class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200">
          Verified ${esc(bp.lastVerified)}
        </span>
        <button id="mobileMenuBtn" type="button" onclick="toggleMobileMenu()" class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/90 border border-slate-200/80 text-slate-700 shadow-sm" aria-label="Toggle navigation menu" aria-expanded="false">
          <svg id="menuIconOpen" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          <svg id="menuIconClose" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    </div>

    <div id="mobileMenu" class="hidden md:hidden border-t border-slate-200/70 bg-white/95 backdrop-blur-xl px-4 py-3 space-y-1 shadow-lg max-h-[70vh] overflow-y-auto">
      <a href="../index.html" onclick="closeMobileMenu()" class="block px-4 py-2 rounded-xl text-sm font-semibold text-brand-orange hover:bg-orange-50">← Home</a>
      ${sections.map(([id, label]) => `<a href="#${id}" onclick="closeMobileMenu()" class="block px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-green-50 hover:text-brand-green">${esc(label)}</a>`).join('\n      ')}
    </div>
  </header>

  <main id="main-content" class="relative overflow-hidden">
    <!-- Hero -->
    <section id="top" class="relative pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-slate-200/70 bg-gradient-to-b from-white via-[#F8FAF9] to-[#F3F7F4]">
      <div class="orb orb-orange w-72 h-72 sm:w-96 sm:h-96 -top-12 -left-16"></div>
      <div class="orb orb-green w-80 h-80 sm:w-[28rem] sm:h-[28rem] top-12 -right-20"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div class="lg:col-span-7 text-center lg:text-left">
            <div class="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-sm mb-5">
              <span class="w-2 h-2 rounded-full bg-brand-orange"></span>
              <span class="text-[11px] font-semibold tracking-wide text-slate-700 uppercase">${esc(bp.hero.eyebrow)}</span>
            </div>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.08] mb-4">
              ${esc(bp.hero.title)} <span class="text-brand-gradient">${esc(bp.hero.highlight)}</span>
            </h1>
            <p class="text-base sm:text-xl font-medium text-slate-600 mb-7 max-w-2xl mx-auto lg:mx-0 leading-relaxed">${esc(bp.hero.subtitle)}</p>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto lg:mx-0 mb-5">
              ${bp.hero.quickSpecs.map((q) => `
              <div class="glass-card rounded-2xl p-3.5 text-left">
                <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">${esc(q.label)}</div>
                <div class="text-sm sm:text-base font-bold ${q.accent === 'green' ? 'text-brand-green' : 'text-slate-900'}">${esc(q.value)}</div>
              </div>`).join('')}
            </div>
            <div class="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-slate-500">
              ${badgeHtml('indicative')}
              <span>Concept Reference Blueprint — Not production-ready, commercially validated, or certified · Last verified ${esc(bp.lastVerified)}</span>
            </div>
          </div>

          <div class="lg:col-span-5 flex items-center justify-center">
            <div class="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              <svg viewBox="0 0 360 360" class="w-full h-full absolute inset-0" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FF7A00" stop-opacity="0.7" />
                    <stop offset="50%" stop-color="#CBD5E1" stop-opacity="0.3" />
                    <stop offset="100%" stop-color="#009B1F" stop-opacity="0.75" />
                  </linearGradient>
                </defs>
                <g class="orbit-ring">
                  <circle cx="180" cy="180" r="162" stroke="url(#ringGrad)" stroke-width="1.5" stroke-dasharray="10 10" />
                  <circle cx="180" cy="18" r="5" fill="#FF7A00" />
                  <circle cx="342" cy="180" r="4" fill="#009B1F" />
                </g>
                <g class="orbit-ring-reverse">
                  <circle cx="180" cy="180" r="134" stroke="rgba(15,23,42,0.09)" stroke-width="1" stroke-dasharray="4 14" />
                  <circle cx="180" cy="46" r="3.5" fill="#009B1F" opacity="0.8" />
                </g>
              </svg>
              <div class="glass-hero-orb relative z-10 w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center p-5">
                <img src="${logoPath}" alt="SMart Startups" class="hero-logo" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                <div class="hidden flex-col items-center justify-center text-center" aria-hidden="true">
                  <span class="text-sm font-extrabold text-brand-green">SMart Startups</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Sticky Section Jump Rail -->
    <div class="sticky top-16 sm:top-20 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
      <nav aria-label="Blueprint sections" class="section-rail max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 overflow-x-auto">
        ${sections.map(([id, label]) => `<a href="#${id}" class="shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">${esc(label)}</a>`).join('\n        ')}
      </nav>
    </div>

    <!-- 00 Abstract & Scope -->
    <section id="abstract" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="glass-card rounded-3xl p-6 sm:p-10">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="inline-flex items-center gap-2.5">
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">00</span>
              <h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Executive Abstract &amp; Scope</h2>
            </div>
            <span class="text-xs font-semibold uppercase tracking-widest text-slate-400">${esc(bp.id)} · Master Reference</span>
          </div>
          <p class="text-base sm:text-lg font-semibold text-slate-900 mb-3">${esc(bp.abstract.thesis)}</p>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-4xl">${esc(bp.abstract.summary)}</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div class="p-5 rounded-2xl bg-green-50/70 border border-green-200/70">
              <div class="text-xs font-bold uppercase tracking-wider text-brand-green mb-2.5">In Scope (What This Blueprint Provides)</div>
              <ul class="space-y-1.5 text-sm text-slate-700">
                ${bp.abstract.inScope.map((x) => `<li class="flex gap-2"><span class="text-brand-green font-bold">✓</span><span>${esc(x)}</span></li>`).join('')}
              </ul>
            </div>
            <div class="p-5 rounded-2xl bg-orange-50/60 border border-orange-200/70">
              <div class="text-xs font-bold uppercase tracking-wider text-orange-700 mb-2.5">Out of Scope (Independent Verification Required)</div>
              <ul class="space-y-1.5 text-sm text-slate-700">
                ${bp.abstract.outOfScope.map((x) => `<li class="flex gap-2"><span class="text-orange-600 font-bold">!</span><span>${esc(x)}</span></li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs leading-relaxed">
            <strong class="text-white">Disclaimer:</strong> ${esc(enDict['common.disclaimerBody'])}
          </div>
        </div>
      </div>
    </section>

    <!-- 01 Market Research -->
    <section id="market" class="py-14 sm:py-20 bg-white/55 border-y border-slate-200/70 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div class="inline-flex items-center gap-2.5">
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200/70">01</span>
            <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Global &amp; Indian Context</span>
          </div>
          ${badgeHtml('benchmark')}
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">Market Research &amp; Demand Drivers</h2>
        <p class="text-sm sm:text-base text-slate-600 max-w-4xl mb-8">${esc(bp.marketResearch.headline)}</p>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          ${bp.marketResearch.kpis.map((k) => `
          <div class="glass-card rounded-2xl p-5">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">${esc(k.label)}</div>
            <div class="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">${esc(k.value)}</div>
            <div class="text-xs text-slate-500 mb-2">${esc(k.detail)}</div>
            <div class="flex items-center justify-between gap-2">${badgeHtml(k.badge)} <a href="#cite-${esc(k.sourceId)}" class="text-[11px] font-bold text-brand-orange hover:underline">[${esc(k.sourceId)}]</a></div>
          </div>`).join('')}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div class="glass-card rounded-2xl p-6 border-t-4 border-t-slate-400">
            <h3 class="text-base font-bold text-slate-900 mb-3">Global Snapshot</h3>
            <ul class="space-y-2.5 text-sm text-slate-600 leading-relaxed">${bp.marketResearch.globalPoints.map((p) => `<li class="flex gap-2"><span class="w-1.5 h-1.5 rounded-full bg-slate-500 mt-2 shrink-0"></span><span>${esc(p)}</span></li>`).join('')}</ul>
          </div>
          <div class="glass-card rounded-2xl p-6 border-t-4 border-t-brand-orange">
            <h3 class="text-base font-bold text-slate-900 mb-3">India Snapshot</h3>
            <ul class="space-y-2.5 text-sm text-slate-600 leading-relaxed">${bp.marketResearch.indiaPoints.map((p) => `<li class="flex gap-2"><span class="w-1.5 h-1.5 rounded-full bg-brand-orange mt-2 shrink-0"></span><span>${esc(p)}</span></li>`).join('')}</ul>
          </div>
          <div class="glass-card rounded-2xl p-6 border-t-4 border-t-brand-green">
            <h3 class="text-base font-bold text-slate-900 mb-3">Key Adoption Drivers</h3>
            <ul class="space-y-2.5 text-sm text-slate-600 leading-relaxed">${bp.marketResearch.drivers.map((p) => `<li class="flex gap-2"><span class="w-1.5 h-1.5 rounded-full bg-brand-green mt-2 shrink-0"></span><span>${esc(p)}</span></li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 02 Competitor Benchmarking -->
    <section id="competitors" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">02</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Reference Positioning</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">Competitor Benchmarking</h2>
        <p class="text-sm text-slate-600 max-w-4xl mb-6">${esc(bp.competitors.note)}</p>
        <div class="glass-card rounded-3xl overflow-hidden">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Model</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">DOF</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Payload</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Reach</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Repeatability</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Approx. Price</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Positioning</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.competitors.rows.map((r) => `
                <tr class="${r.isReference ? 'bg-green-50/60 font-medium' : 'hover:bg-white/70'}">
                  <td class="py-3.5 px-4 whitespace-nowrap"><div class="font-bold text-slate-900">${esc(r.model)}</div><div class="text-[11px] text-slate-500">${esc(r.category)}</div></td>
                  <td class="py-3.5 px-4 whitespace-nowrap">${esc(r.dof)}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">${esc(r.payload)}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">${esc(r.reach)}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">${esc(r.repeatability)}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap font-semibold">${esc(r.priceBand)}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">${badgeHtml(r.badge)}</td>
                  <td class="py-3.5 px-4 text-xs text-slate-600 min-w-[200px]">${esc(r.positioning)}${r.sourceId ? ` <a href="#cite-${esc(r.sourceId)}" class="font-bold text-brand-orange hover:underline">[${esc(r.sourceId)}]</a>` : ''}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- 03 Technical Architecture -->
    <section id="architecture" class="py-14 sm:py-20 bg-white/55 border-y border-slate-200/70 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div class="inline-flex items-center gap-2.5">
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200/70">03</span>
            <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">J1–J6 System Design</span>
          </div>
          ${badgeHtml('indicative')}
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">Technical Architecture &amp; Specifications</h2>
        <p class="text-sm sm:text-base text-slate-600 max-w-4xl mb-8">${esc(bp.technicalArchitecture.overview)}</p>

        <div class="glass-card rounded-3xl overflow-hidden mb-6">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Joint</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Subsystem</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Primary Role</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Indicative Specification</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.technicalArchitecture.subsystems.map((s) => `
                <tr class="hover:bg-white/70">
                  <td class="py-3 px-4 font-extrabold text-brand-orange whitespace-nowrap">${esc(s.id)}</td>
                  <td class="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">${esc(s.name)}</td>
                  <td class="py-3 px-4 text-slate-600">${esc(s.role)}</td>
                  <td class="py-3 px-4 text-slate-700">${esc(s.keySpec)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">${badgeHtml(s.badge)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div class="glass-card rounded-2xl p-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-brand-orange mb-3">Quick-Change Flange Class</h3>
            <ul class="space-y-2 text-sm text-slate-600">${bp.technicalArchitecture.flangeSpec.map((x) => `<li>• ${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="glass-card rounded-2xl p-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-brand-green mb-3">Control &amp; Firmware Stack</h3>
            <ul class="space-y-2 text-sm text-slate-600">${bp.technicalArchitecture.controlStack.map((x) => `<li>• ${esc(x)}</li>`).join('')}</ul>
          </div>
          <div class="glass-card rounded-2xl p-6">
            <h3 class="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3">Safety Interlocks</h3>
            <ul class="space-y-2 text-sm text-slate-600">${bp.technicalArchitecture.safetyInterlocks.map((x) => `<li>• ${esc(x)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 04 Interactive Quick-Change Attachments -->
    <section id="attachments" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">04</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Interactive Ecosystem</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-2">Quick-Change Business Attachments</h2>
        <p class="text-sm sm:text-base text-slate-600 mb-8 max-w-2xl">Select any head to inspect target businesses, function, repeat-revenue angle, and safety requirements.</p>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${bp.attachments.map((a, i) => `
            <button type="button" onclick="selectAttachment(${i})" aria-pressed="${i === 0}" class="att-card ${i === 0 ? 'active' : ''} glass-card rounded-2xl p-5 text-left cursor-pointer">
              <div class="text-[11px] font-bold uppercase tracking-wider ${i % 2 === 0 ? 'text-brand-orange' : 'text-brand-green'} mb-1.5">${esc(a.badge)}</div>
              <div class="text-base font-bold text-slate-900 mb-1">${esc(a.title)}</div>
              <div class="text-xs text-slate-500">${esc(a.shortDesc)}</div>
            </button>`).join('')}
          </div>
          <div class="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-8 lg:sticky lg:top-36 border-t-4 border-t-brand-green">
            <div class="flex items-center justify-between gap-2 mb-3">
              <span id="detBadge" class="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-50 text-brand-green border border-green-200">${esc(firstAtt.badge)}</span>
              <span class="text-xs font-medium text-slate-400">Quick-Change Mount</span>
            </div>
            <h3 id="detTitle" class="text-2xl font-bold text-slate-900 mb-4">${esc(firstAtt.title)}</h3>
            <div class="space-y-3">
              <div class="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70"><div class="text-[11px] font-bold uppercase tracking-wider text-brand-orange mb-1">Target Business</div><p id="detBusiness" class="text-sm text-slate-700">${esc(firstAtt.business)}</p></div>
              <div class="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70"><div class="text-[11px] font-bold uppercase tracking-wider text-brand-green mb-1">Primary Function</div><p id="detFunction" class="text-sm text-slate-700">${esc(firstAtt.func)}</p></div>
              <div class="p-3.5 rounded-2xl bg-white/80 border border-slate-200/70"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Repeat-Revenue Angle</div><p id="detRevenue" class="text-sm text-slate-700">${esc(firstAtt.revenue)}</p></div>
              <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80"><div class="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-1">Safety Reminder</div><p id="detSafety" class="text-xs text-amber-900 leading-relaxed">${esc(firstAtt.safetyNote)}</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 05 Component-Level BOM & Sourcing -->
    <section id="bom" class="py-14 sm:py-20 bg-white/55 border-y border-slate-200/70 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <div class="inline-flex items-center gap-2.5 mb-3">
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200/70">05</span>
              <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Global-to-India Sourcing</span>
            </div>
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Bill of Materials (BOM)</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="setBOMView('summary', this)" aria-pressed="false" class="bom-view-btn tab-btn px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 cursor-pointer">7-Group Summary</button>
            <button type="button" onclick="setBOMView('detail', this)" aria-pressed="true" class="bom-view-btn tab-btn active px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-900 cursor-pointer">18-Line Detail</button>
            <a href="../downloads/${esc(bp.slug)}/02_bom_master.csv" download class="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-green hover:opacity-95">Download CSV ↓</a>
          </div>
        </div>
        <p class="text-xs sm:text-sm text-slate-600 mb-5">${esc(bp.bom.currencyNote)} Core arm (16 lines, excl. heads): <strong>${fmtINR(coreBomLow)} – ${fmtINR(coreBomHigh)}</strong>. Full kit incl. starter &amp; optional head mount: <strong>${fmtINR(fullBomLow)} – ${fmtINR(fullBomHigh)}</strong>.</p>

        <div class="glass-card rounded-2xl p-5 mb-6" id="bomMixChart"></div>

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div class="inline-flex flex-wrap gap-1.5 bg-white/80 border border-slate-200/80 p-1.5 rounded-2xl">
            <button type="button" onclick="filterBOM('all', this)" aria-pressed="true" class="bom-filter-btn filter-pill active px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-transparent cursor-pointer">All</button>
            <button type="button" onclick="filterBOM('india', this)" aria-pressed="false" class="bom-filter-btn filter-pill px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 border border-transparent cursor-pointer">Make in India</button>
            <button type="button" onclick="filterBOM('import', this)" aria-pressed="false" class="bom-filter-btn filter-pill px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 border border-transparent cursor-pointer">Import Phase 1</button>
            <button type="button" onclick="filterBOM('mixed', this)" aria-pressed="false" class="bom-filter-btn filter-pill px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 border border-transparent cursor-pointer">Mixed</button>
          </div>
          <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div id="bomSearchWrap" class="w-full sm:w-56">
              <label for="bomSearchInput" class="sr-only">Search BOM components</label>
              <input id="bomSearchInput" type="search" placeholder="Search part, spec, HSN..." class="px-3.5 py-2 rounded-xl text-xs bg-white border border-slate-200 w-full" />
            </div>
            <span id="bomCountLabel" class="text-xs font-semibold text-slate-500 whitespace-nowrap">Showing ${bp.bom.items.length} component rows</span>
          </div>
        </div>

        <!-- Summary View -->
        <div id="bomSummaryWrap" class="hidden glass-card rounded-3xl overflow-hidden">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3.5 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Sub-Assembly</th>
                  <th class="py-3.5 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Key Components</th>
                  <th class="py-3.5 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Sourcing Route</th>
                  <th class="py-3.5 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Notes</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.bom.summary.map((s) => `
                <tr class="bom-summary-row hover:bg-white/60" data-cat="${esc(s.routeCat)}">
                  <td class="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">${esc(s.group)}</td>
                  <td class="py-3.5 px-5 text-slate-600">${esc(s.components)}</td>
                  <td class="py-3.5 px-5">${routeBadgeHtml(s.route, s.routeCat)}</td>
                  <td class="py-3.5 px-5 text-slate-600 text-xs">${esc(s.notes)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Component-Level Detail View -->
        <div id="bomDetailWrap" class="glass-card rounded-3xl overflow-hidden">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Part ID</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Component &amp; Spec</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Qty</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Route</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Indicative INR</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">HSN</th>
                  <th class="py-3.5 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.bom.items.map((item) => `
                <tr class="bom-detail-row hover:bg-white/70" data-cat="${esc(item.routeCat)}">
                  <td class="py-3 px-4 font-bold text-slate-700 whitespace-nowrap">${esc(item.partId)}</td>
                  <td class="py-3 px-4"><div class="font-semibold text-slate-900">${esc(item.component)}</div><div class="text-[11px] text-slate-500">${esc(item.spec)} · ${esc(item.notes)}</div></td>
                  <td class="py-3 px-4 whitespace-nowrap">${esc(item.qty)} ${esc(item.unit)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">${routeBadgeHtml(item.route, item.routeCat)}</td>
                  <td class="py-3 px-4 text-right whitespace-nowrap font-semibold">${fmtINR(item.costLowINR)} – ${fmtINR(item.costHighINR)}</td>
                  <td class="py-3 px-4 whitespace-nowrap text-xs text-slate-600">${esc(item.hsCode)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">${badgeHtml(item.badge)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- 06 Manufacturing & Workshop Setup -->
    <section id="manufacturing" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">06</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">${esc(bp.manufacturing.footprint)}</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-8">5-Stage Workflow &amp; Lean Workshop</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          ${bp.manufacturing.stages.map((st, i) => `
          <div class="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div class="w-8 h-8 rounded-xl ${i % 2 === 0 ? 'bg-orange-50 text-brand-orange border-orange-200' : 'bg-green-50 text-brand-green border-green-200'} border font-bold text-xs flex items-center justify-center mb-3">${esc(st.step)}</div>
              <h3 class="text-sm font-bold text-slate-900 mb-2">${esc(st.title)}</h3>
              <p class="text-xs text-slate-600 leading-relaxed mb-3">${esc(st.description)}</p>
            </div>
            <div class="pt-3 border-t border-slate-200/70 text-[11px] text-slate-700"><strong class="text-brand-green">QC Gate:</strong> ${esc(st.qcGate)}</div>
          </div>`).join('')}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${bp.manufacturing.zones.map((z, i) => `
          <div class="glass-card rounded-2xl p-5">
            <div class="text-[11px] font-bold uppercase tracking-wider ${i % 2 === 0 ? 'text-brand-orange' : 'text-brand-green'} mb-1.5">${esc(z.zone)}</div>
            <h3 class="text-base font-bold text-slate-900 mb-2">${esc(z.title)}</h3>
            <p class="text-xs text-slate-600 leading-relaxed mb-3">${esc(z.equipment)}</p>
            <p class="text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200/70 rounded-xl p-2.5"><strong>Safety:</strong> ${esc(z.safety)}</p>
          </div>`).join('')}
        </div>
      </div>
    </section>

    <!-- 07 Unit Economics & Investment (Indicative) -->
    <section id="economics" class="py-14 sm:py-20 bg-white/55 border-y border-slate-200/70 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div class="inline-flex items-center gap-2.5">
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200/70">07</span>
            <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Indicative Planning Model (INR ₹)</span>
          </div>
          ${badgeHtml('indicative')}
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-3">Investment &amp; Unit Economics</h2>
        <p class="text-xs sm:text-sm text-amber-900 bg-amber-50/80 border border-amber-200 rounded-2xl p-4 mb-6">${esc(bp.unitEconomics.disclaimer)} <span class="block mt-1 text-amber-800">${esc(bp.unitEconomics.fxNote)}</span></p>

        <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div class="inline-flex flex-wrap gap-2 bg-white/85 border border-slate-200/80 p-1.5 rounded-2xl">
            ${bp.unitEconomics.scenarios.map((sc, i) => `<button type="button" data-scenario="${esc(sc.id)}" onclick="selectScenario('${esc(sc.id)}', this)" aria-pressed="${i === 0}" class="scenario-btn tab-btn ${i === 0 ? 'active' : ''} px-4 py-2 rounded-xl text-xs font-semibold border border-transparent cursor-pointer">${esc(sc.label)}</button>`).join('')}
          </div>
          <a href="../downloads/${esc(bp.slug)}/03_unit_economics_model.csv" download class="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-orange hover:opacity-95">Download Model CSV ↓</a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div class="glass-card rounded-2xl p-5"><div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Scenario Volume</div><div id="ueBatchLabel" class="text-lg font-extrabold text-slate-900">—</div></div>
          <div class="glass-card rounded-2xl p-5"><div class="text-[11px] font-semibold uppercase tracking-wider text-brand-orange mb-1">Setup / Workshop CAPEX</div><div id="ueCapexTotal" class="text-lg font-extrabold text-slate-900">—</div></div>
          <div class="glass-card rounded-2xl p-5"><div class="text-[11px] font-semibold uppercase tracking-wider text-brand-green mb-1">Direct Cost / Unit</div><div id="ueUnitTotal" class="text-lg font-extrabold text-slate-900">—</div></div>
          <div class="glass-card rounded-2xl p-5"><div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">Reference Study Band</div><div id="ueSellingBand" class="text-sm font-bold text-slate-800">—</div></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-8 glass-card rounded-3xl overflow-hidden">
            <div class="ss-table-wrap">
              <table class="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr class="border-b border-slate-200/80 bg-white/70">
                    <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Type</th>
                    <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Line Item</th>
                    <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">Low</th>
                    <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">High</th>
                    <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Basis</th>
                  </tr>
                </thead>
                <tbody id="ueTableBody" class="divide-y divide-slate-200/60"></tbody>
              </table>
            </div>
            <div class="p-4 border-t border-slate-200/70 bg-white/60 text-xs text-slate-600" id="ueScenarioNotes"></div>
          </div>
          <div class="lg:col-span-4 glass-card rounded-3xl p-6" id="ueScenarioChart"></div>
        </div>
      </div>
    </section>

    <!-- 08 Customer Segments, Business Model & Roadmap -->
    <section id="business" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">08</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Go-To-Market &amp; Implementation</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-8">Customer Segments, Business Models &amp; Roadmap</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          ${bp.businessModel.segments.map((seg) => `
          <div class="glass-card rounded-2xl p-5">
            <div class="text-base font-bold text-slate-900 mb-1">${esc(seg.segment)}</div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-brand-orange mb-2">Buyer: ${esc(seg.buyer)}</div>
            <p class="text-xs text-slate-600 mb-2">${esc(seg.need)}</p>
            <p class="text-xs font-semibold text-brand-green">Entry offer: ${esc(seg.entryOffer)}</p>
          </div>`).join('')}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-10">
          ${bp.businessModel.revenueStreams.map((rs) => `
          <div class="glass-card rounded-2xl p-4">
            <div class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">${esc(rs.horizon)}</div>
            <div class="text-sm font-bold text-slate-900 mb-1">${esc(rs.model)}</div>
            <p class="text-xs text-slate-600">${esc(rs.description)}</p>
          </div>`).join('')}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 glass-card rounded-3xl p-6">
            <h3 class="text-lg font-bold text-slate-900 mb-4">24-Week Implementation Roadmap</h3>
            <div class="space-y-3">
              ${bp.businessModel.roadmap.map((rm) => `
              <div class="p-4 rounded-2xl bg-white/80 border border-slate-200/70">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1"><span class="text-sm font-bold text-slate-900">${esc(rm.phase)}</span><span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200">${esc(rm.timeline)}</span></div>
                <p class="text-xs text-slate-600 mb-1">${esc(rm.focus)}</p>
                <p class="text-[11px] font-semibold text-brand-green">Exit gate: ${esc(rm.exitCriteria)}</p>
              </div>`).join('')}
            </div>
          </div>
          <div class="lg:col-span-5 glass-card rounded-3xl p-6">
            <h3 class="text-lg font-bold text-slate-900 mb-4">Education &amp; Training Track</h3>
            <ul class="space-y-3 text-sm text-slate-700">
              ${bp.businessModel.trainingTrack.map((t) => `<li class="p-3.5 rounded-2xl bg-green-50/60 border border-green-200/70">${esc(t)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 09 Regulatory, Standards & Govt Schemes -->
    <section id="regulatory" class="py-14 sm:py-20 bg-white/55 border-y border-slate-200/70 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-brand-green border border-green-200/70">09</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Compliance &amp; Official Portals</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-8">Standards, Customs &amp; Government Schemes</h2>

        <h3 class="text-base font-bold text-slate-900 mb-3">Safety Standards &amp; Import Classification</h3>
        <div class="glass-card rounded-3xl overflow-hidden mb-8">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Standard / Rule</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Body</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Applicability</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Link</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.regulatoryAndSchemes.standards.map((st) => `
                <tr class="hover:bg-white/70">
                  <td class="py-3 px-4 font-semibold text-slate-900">${esc(st.name)}</td>
                  <td class="py-3 px-4 whitespace-nowrap text-slate-600">${esc(st.body)}</td>
                  <td class="py-3 px-4 text-slate-600">${esc(st.applicability)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">${badgeHtml(st.badge)}</td>
                  <td class="py-3 px-4 whitespace-nowrap"><a href="${esc(st.url)}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-brand-green hover:underline">Portal ↗</a></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <h3 class="text-base font-bold text-slate-900 mb-3">Government Registration &amp; Credit Schemes (Reference Only)</h3>
        <div class="glass-card rounded-3xl overflow-hidden">
          <div class="ss-table-wrap">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="border-b border-slate-200/80 bg-white/70">
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Scheme</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Governing Body</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Applicability</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Checked</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</th>
                  <th class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">Link</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/60">
                ${bp.regulatoryAndSchemes.schemes.map((sc) => `
                <tr class="hover:bg-white/70">
                  <td class="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">${esc(sc.name)}</td>
                  <td class="py-3 px-4 text-slate-600 whitespace-nowrap">${esc(sc.body)}</td>
                  <td class="py-3 px-4 text-slate-600">${esc(sc.applicability)}</td>
                  <td class="py-3 px-4 whitespace-nowrap text-xs text-slate-500">${esc(sc.lastChecked)}</td>
                  <td class="py-3 px-4 whitespace-nowrap">${badgeHtml(sc.badge)}</td>
                  <td class="py-3 px-4 whitespace-nowrap"><a href="${esc(sc.url)}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-brand-orange hover:underline">Official ↗</a></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- 10 Downloads, Citations, Gaps Register & Pending Inquiry Slot -->
    <section id="downloads" class="py-14 sm:py-20 reveal">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="inline-flex items-center gap-2.5 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-brand-orange border border-orange-200/70">10</span>
          <span class="text-xs font-semibold uppercase tracking-widest text-slate-500">Customer Resources &amp; Due Diligence</span>
        </div>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-8">Downloads, Citations &amp; Gaps Register</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          ${bp.downloads.map((d) => {
            const top = d.accent === 'orange' ? 'border-t-brand-orange' : d.accent === 'green' ? 'border-t-brand-green' : 'border-t-slate-400';
            const fg = d.accent === 'orange' ? 'text-brand-orange' : d.accent === 'green' ? 'text-brand-green' : 'text-slate-700';
            return `<a href="${esc(d.path)}" download class="glass-card rounded-2xl p-5 flex flex-col justify-between group border-t-4 ${top}">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider ${fg} mb-1.5">${esc(d.type)}</div>
                <h3 class="text-base font-bold text-slate-900 mb-1.5">${esc(d.title)}</h3>
                <p class="text-xs text-slate-600 leading-relaxed">${esc(d.description)}</p>
              </div>
              <div class="mt-4 text-xs font-bold ${fg} group-hover:underline">Download ${esc(d.filename)} ↓</div>
            </a>`;
          }).join('')}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div class="lg:col-span-7 glass-card rounded-3xl p-6">
            <h3 class="text-base font-bold text-slate-900 mb-4">Source Citation Log</h3>
            <ul class="space-y-2.5 text-xs">
              ${bp.citations.map((c) => `
              <li id="cite-${esc(c.id)}" class="p-3 rounded-xl bg-white/80 border border-slate-200/70 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span class="font-extrabold text-brand-orange mr-1">[${esc(c.id)}]</span>
                  <strong class="text-slate-900">${esc(c.title)}</strong> — <span class="text-slate-600">${esc(c.publisher)}</span>
                  <div class="text-[11px] text-slate-500 mt-0.5">Accessed ${esc(c.accessDate)} · ${esc(c.notes || '')}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">${badgeHtml(c.badge)} <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" class="font-bold text-brand-green hover:underline">Link ↗</a></div>
              </li>`).join('')}
            </ul>
          </div>

          <div class="lg:col-span-5 space-y-6">
            <div class="glass-card rounded-3xl p-6">
              <h3 class="text-base font-bold text-slate-900 mb-4">Known Gaps Register (Open Validation)</h3>
              <ul class="space-y-2.5 text-xs">
                ${bp.gapsRegister.map((g) => `
                <li class="p-3 rounded-xl bg-white/80 border border-slate-200/70">
                  <div class="flex items-center justify-between gap-2 mb-1"><strong class="text-slate-900">${esc(g.area)}</strong><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${g.priority === 'High' ? 'bg-orange-50 text-brand-orange border border-orange-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}">${esc(g.priority)}</span></div>
                  <p class="text-slate-600">${esc(g.gap)}</p>
                  <div class="text-[11px] text-slate-400 mt-1">Owner: ${esc(g.owner)}</div>
                </li>`).join('')}
              </ul>
            </div>

            <!-- Future Inquiry CTA Slot (No invented contact details) -->
            <div class="glass-card rounded-3xl p-6 border-t-4 border-t-slate-400">
              <div class="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">Inquiry Channel · Integration Pending</div>
              <h3 class="text-base font-bold text-slate-900 mb-2">Collaborate, Supply, or Study With Us</h3>
              <p class="text-xs text-slate-600 leading-relaxed">Planned inquiry routing covers Founders, Entrepreneurs, Manufacturers, Suppliers, Educational Institutions, and Partners. Live contact details and submission endpoint will be connected upon approval.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Shared Footer -->
  <footer class="bg-white/85 border-t border-slate-200/80 pt-14 pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="mb-10">
        <div class="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-4">SMart Startups · Three Core Sectors (Equal Strategic Standing)</div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">${sectorCards}</div>
      </div>
      <div class="pt-6 border-t border-slate-200/80 space-y-3">
        <p class="text-xs text-slate-500 leading-relaxed max-w-5xl"><strong class="text-slate-800" data-i18n="common.disclaimerTitle">${esc(enDict['common.disclaimerTitle'])}</strong> <span data-i18n="common.disclaimerBody">${esc(enDict['common.disclaimerBody'])}</span></p>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 pt-2">
          <span data-i18n="common.copyright">${esc(enDict['common.copyright'])}</span>
          <div class="flex items-center gap-5">
            <a href="../index.html" class="font-semibold text-slate-500 hover:text-brand-orange transition-colors">← Home</a>
            <a href="#top" class="font-semibold text-slate-500 hover:text-brand-green transition-colors" data-i18n="common.backToTop">Back to top ↑</a>
          </div>
        </div>
      </div>
    </div>
  </footer>

  <script id="blueprintData" type="application/json">${safeJsonEmbed}</script>
  <script src="../assets/js/site-shell.js"></script>
  <script src="../assets/js/i18n.js"></script>
  <script src="../assets/js/charts.js"></script>
  <script src="../assets/js/blueprint-interactions.js"></script>
</body>
</html>
`;
}

function checkHtmlLinks(errors) {
  const htmlFiles = [];
  for (const f of fs.readdirSync(ROOT)) {
    if (f.endsWith('.html')) htmlFiles.push(path.join(ROOT, f));
  }
  const bpHtmlDir = path.join(ROOT, 'blueprints');
  if (fs.existsSync(bpHtmlDir)) {
    for (const f of fs.readdirSync(bpHtmlDir)) {
      if (f.endsWith('.html')) htmlFiles.push(path.join(bpHtmlDir, f));
    }
  }
  for (const file of htmlFiles) {
    const dir = path.dirname(file);
    const html = fs.readFileSync(file, 'utf8');
    if (html.includes('SM-S1-002')) {
      errors.push(`Stale ID SM-S1-002 found in ${path.relative(ROOT, file)}`);
    }
    const matches = html.matchAll(/(?:href|src)="([^"#]+)"/g);
    for (const m of matches) {
      const target = m[1];
      if (/^(https?:|data:|mailto:|tel:)/.test(target)) continue;
      const resolved = path.resolve(dir, target);
      if (!fs.existsSync(resolved)) {
        errors.push(`Broken local link in ${path.relative(ROOT, file)} -> ${target}`);
        continue;
      }
      const parent = path.dirname(resolved);
      const leaf = path.basename(resolved);
      if (!fs.readdirSync(parent).includes(leaf)) {
        errors.push(`Case mismatch in ${path.relative(ROOT, file)} -> ${target}`);
      }
    }
  }
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const syncErrors = [];
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates', 'blueprint.schema.json'), 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'catalog.json'), 'utf8'));
  const enDict = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'i18n', 'en.json'), 'utf8'));

  // Proof of template reusability: validate the blank template itself!
  const tpl = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates', 'idea_blueprint.template.json'), 'utf8'));
  const tplErrors = validateBlueprint(tpl, 'idea_blueprint.template.json', schema);
  if (tplErrors.length) {
    console.error('Template validation failed:\n' + tplErrors.join('\n'));
    process.exit(1);
  }
  console.log('OK template validated: templates/idea_blueprint.template.json');

  const bpDir = path.join(ROOT, 'data', 'blueprints');
  const files = fs.readdirSync(bpDir).filter((f) => f.endsWith('.json'));
  if (!files.length) {
    console.error('No blueprint JSON files found in data/blueprints/');
    process.exit(1);
  }

  for (const file of files) {
    const bp = JSON.parse(fs.readFileSync(path.join(bpDir, file), 'utf8'));
    const errs = validateBlueprint(bp, file, schema);
    if (errs.length) {
      console.error(`Validation failed for ${file}:\n` + errs.join('\n'));
      process.exit(1);
    }

    const dlDir = path.join(ROOT, 'downloads', bp.slug);
    fs.mkdirSync(dlDir, { recursive: true });
    writeBOMCsv(bp, dlDir, checkOnly, syncErrors);
    writeUnitEconomicsCsv(bp, dlDir, checkOnly, syncErrors);

    const htmlOut = path.join(ROOT, 'blueprints', `${bp.slug}.html`);
    const htmlContent = renderBlueprintPage(bp, catalog, enDict);
    if (checkOnly) {
      const existing = fs.existsSync(htmlOut) ? fs.readFileSync(htmlOut, 'utf8').replace(/\r\n/g, '\n') : '';
      if (existing !== htmlContent.replace(/\r\n/g, '\n')) {
        syncErrors.push(`Out of sync: ${path.relative(ROOT, htmlOut)} (run node scripts/build.mjs)`);
      }
    } else {
      fs.mkdirSync(path.dirname(htmlOut), { recursive: true });
      fs.writeFileSync(htmlOut, htmlContent, 'utf8');
    }

    const coreLow = bp.bom.items.filter((i) => !i.partId.startsWith('HD-')).reduce((a, b) => a + b.costLowINR, 0);
    const coreHigh = bp.bom.items.filter((i) => !i.partId.startsWith('HD-')).reduce((a, b) => a + b.costHighINR, 0);
    const fullLow = bp.bom.items.reduce((a, b) => a + b.costLowINR, 0);
    const fullHigh = bp.bom.items.reduce((a, b) => a + b.costHighINR, 0);
    console.log(`${checkOnly ? 'CHECKED' : 'BUILT'} ${bp.id} -> blueprints/${bp.slug}.html`);
    console.log(`  BOM Core (excl. heads): ${fmtINR(coreLow)} - ${fmtINR(coreHigh)}`);
    console.log(`  BOM Full (incl. heads): ${fmtINR(fullLow)} - ${fmtINR(fullHigh)}`);
    for (const sc of bp.unitEconomics.scenarios) {
      const capL = sc.capexItems.reduce((a, b) => a + b.lowINR, 0);
      const capH = sc.capexItems.reduce((a, b) => a + b.highINR, 0);
      const uL = sc.unitCostItems.reduce((a, b) => a + b.lowINR, 0);
      const uH = sc.unitCostItems.reduce((a, b) => a + b.highINR, 0);
      console.log(`  Scenario [${sc.id}]: CAPEX ${fmtINR(capL)}-${fmtINR(capH)} | Unit ${fmtINR(uL)}-${fmtINR(uH)}`);
    }
  }

  checkHtmlLinks(syncErrors);
  if (syncErrors.length) {
    console.error('CHECK FAILED:\n' + syncErrors.map((e) => '  - ' + e).join('\n'));
    process.exit(1);
  }
  console.log('OK all link, case-sensitivity, stale-ID, and sync checks passed.');
}

main();
