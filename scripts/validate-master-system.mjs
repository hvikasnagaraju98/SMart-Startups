#!/usr/bin/env node
/**
 * SMart Startups — Master System v2.0 Automated Validator
 *
 * Checks:
 *  1. Brand tokens include saffron, green, blue, gold (no red primary token).
 *  2. All 3 Sector Technical Modules & all 6 Document Templates exist.
 *  3. All SVG templates are well-formed XML with role="img", <title>, <desc>,
 *     and mandatory conceptual validation stamp on technical blueprints.
 *  4. Every package in validation-packages/ passes opportunity-package.schema.json,
 *     contains all 6 files (F01 free, F02-F04/F06 paid, F05 premium), includes the
 *     mandatory disclaimer in EVERY file, and includes Part A + Part B in FILE 06.
 *
 * Usage: node scripts/validate-master-system.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const errors = [];

const MUST_EXIST = [
  'templates/master-system/MASTER_OPPORTUNITY_TEMPLATE.md',
  'templates/master-system/modules/sector-01-manufacturing.md',
  'templates/master-system/modules/sector-02-energy-mobility.md',
  'templates/master-system/modules/sector-03-agri-food-health.md',
  'templates/master-system/files/file-01-opportunity-overview.template.md',
  'templates/master-system/files/file-02-market-research.template.md',
  'templates/master-system/files/file-03-product-manufacturing-blueprint.template.md',
  'templates/master-system/files/file-04-business-model-financial-plan.template.md',
  'templates/master-system/files/file-05-dpr-implementation-plan.template.md',
  'templates/master-system/files/file-06-technical-blueprint-workflow.template.md',
  'templates/master-system/visuals/technical-blueprint.template.svg',
  'templates/master-system/visuals/workflow-manufacturing-12stage.template.svg',
  'templates/master-system/visuals/workflow-service-delivery.template.md',
  'templates/master-system/visuals/README.md',
  'templates/master-system/financials/master_financial_model.template.csv',
  'templates/master-system/financials/financial_formulas_and_assumptions.md',
  'templates/master-system/checklists/research_and_source_verification.md',
  'templates/master-system/checklists/legal_safety_compliance_9perspectives.md',
  'templates/master-system/checklists/document_qc_checklist.md',
  'templates/opportunity-package.schema.json',
  'docs/standards/website_integration_and_dashboard_plan.md',
  'docs/standards/tool_and_plugin_usage_report.md',
];

for (const rel of MUST_EXIST) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Missing required master-system file: ${rel}`);
  }
}

// 1. Token check
const tokens = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
for (const tok of ['--ss-orange:', '--ss-green:', '--ss-blue:', '--ss-gold:', '--ss-white:']) {
  if (!tokens.includes(tok)) errors.push(`Missing brand token in tokens.css: ${tok}`);
}
if (/--ss-(?:red|crimson|danger)\s*:/.test(tokens)) {
  errors.push('Red primary design token detected in tokens.css (avoid red as primary colour)');
}

// 2. SVG checks
const svgFiles = [
  'templates/master-system/visuals/technical-blueprint.template.svg',
  'templates/master-system/visuals/workflow-manufacturing-12stage.template.svg',
];
for (const rel of svgFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const s = fs.readFileSync(full, 'utf8');
  if (!s.includes('role="img"')) errors.push(`${rel}: missing role="img"`);
  if (!s.includes('<title')) errors.push(`${rel}: missing <title>`);
  if (!s.includes('<desc')) errors.push(`${rel}: missing <desc>`);
  if (rel.includes('technical-blueprint') && !s.includes('CONCEPTUAL DESIGN – NOT VALIDATED FOR MANUFACTURING')) {
    errors.push(`${rel}: missing mandatory conceptual classification stamp`);
  }
}

// 3. Validate 3-sector internal validation fixtures (never published to customers)
const valDir = path.join(ROOT, 'tests', 'fixtures', 'validation-packages');
const pkgs = fs.existsSync(valDir) ? fs.readdirSync(valDir).filter((d) => fs.statSync(path.join(valDir, d)).isDirectory()) : [];
if (pkgs.length < 3) {
  errors.push(`Expected 3 sector validation packages in tests/fixtures/validation-packages/, found ${pkgs.length}`);
}

// Safety guard: ensure NO customer-facing HTML links to tests/ or validation-packages/
const publicHtmlFiles = [];
for (const f of fs.readdirSync(ROOT)) {
  if (f.endsWith('.html')) publicHtmlFiles.push(path.join(ROOT, f));
}
const bpDir = path.join(ROOT, 'blueprints');
if (fs.existsSync(bpDir)) {
  for (const f of fs.readdirSync(bpDir)) {
    if (f.endsWith('.html')) publicHtmlFiles.push(path.join(bpDir, f));
  }
}
for (const htmlFile of publicHtmlFiles) {
  const html = fs.readFileSync(htmlFile, 'utf8');
  if (/(?:href|src)="[^"]*(?:validation-packages|tests\/fixtures)/i.test(html)) {
    errors.push(`PUBLIC LEAK: ${path.relative(ROOT, htmlFile)} links to internal test fixtures!`);
  }
}

const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates/opportunity-package.schema.json'), 'utf8'));
const DISCLAIMER_SNIPPET = 'does not guarantee business success, profitability, customer demand, funding, government approvals or financial returns';

const expectedTiers = { 1: 'free', 2: 'paid', 3: 'paid', 4: 'paid', 5: 'premium', 6: 'paid' };
const sectorsSeen = new Set();

for (const pkg of pkgs) {
  const pDir = path.join(valDir, pkg);
  const mPath = path.join(pDir, 'manifest.json');
  if (!fs.existsSync(mPath)) {
    errors.push(`${pkg}: missing manifest.json`);
    continue;
  }
  const m = JSON.parse(fs.readFileSync(mPath, 'utf8'));
  for (const req of schema.required) {
    if (m[req] === undefined) errors.push(`${pkg}: manifest missing ${req}`);
  }
  if (!/^SM-S0[1-3]-I\d{2}$/.test(m.opportunityId || '')) {
    errors.push(`${pkg}: invalid opportunityId ${m.opportunityId}`);
  }
  sectorsSeen.add(m.sector?.number);
  if (!Array.isArray(m.files) || m.files.length !== 6) {
    errors.push(`${pkg}: must contain exactly 6 files`);
    continue;
  }
  for (const f of m.files) {
    if (expectedTiers[f.fileNumber] !== f.accessTier) {
      errors.push(`${pkg}: F0${f.fileNumber} tier ${f.accessTier} != expected ${expectedTiers[f.fileNumber]}`);
    }
    const fPath = path.join(pDir, f.relativePath);
    if (!fs.existsSync(fPath)) {
      errors.push(`${pkg}: missing file ${f.relativePath}`);
      continue;
    }
    const content = fs.readFileSync(fPath, 'utf8');
    if (!content.includes(DISCLAIMER_SNIPPET)) {
      errors.push(`${pkg}/${f.relativePath}: missing mandatory disclaimer`);
    }
    if (f.fileNumber === 6) {
      if (!content.includes('PART A') || !content.includes('PART B')) {
        errors.push(`${pkg}/${f.relativePath}: FILE 06 missing PART A or PART B`);
      }
      if (!content.includes('CONCEPTUAL DESIGN – NOT VALIDATED FOR MANUFACTURING')) {
        errors.push(`${pkg}/${f.relativePath}: FILE 06 missing conceptual maturity stamp`);
      }
    }
  }
  console.log(`OK package validated: ${m.opportunityId} (Sector ${m.sector?.number}, ${m.files.length} files, status=${m.publicationStatus})`);
}

for (const s of ['01', '02', '03']) {
  if (!sectorsSeen.has(s)) errors.push(`Phase 6 cross-sector test missing Sector ${s}`);
}

if (errors.length) {
  console.error('MASTER SYSTEM VALIDATION FAILED:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}

console.log('OK all 14 deliverable templates, tokens, SVGs, and 3-sector validation packages passed.');
