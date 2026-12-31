/* SMart Startups — Reusable Blueprint Page Interactions
 * Driven by embedded JSON payload (works seamlessly on https:// AND file://).
 */
(function () {
  const dataEl = document.getElementById('blueprintData');
  if (!dataEl) return;
  let data;
  try {
    data = JSON.parse(dataEl.textContent);
  } catch (e) {
    console.error('Failed to parse embedded blueprintData JSON', e);
    return;
  }

  // 1. Interactive Attachment / Module Switcher
  window.selectAttachment = function (index) {
    const item = data.attachments && data.attachments[index];
    if (!item) return;
    document.querySelectorAll('.att-card').forEach((card, i) => {
      const active = i === index;
      card.classList.toggle('active', active);
      card.setAttribute('aria-pressed', String(active));
    });
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val || '';
    };
    set('detBadge', item.badge);
    set('detTitle', item.title);
    set('detBusiness', item.business);
    set('detFunction', item.func);
    set('detRevenue', item.revenue);
    set('detSafety', item.safetyNote);
  };

  // 2. BOM View Toggle (Summary vs Component-Level) + Filter + Search
  let bomView = 'detail';
  let bomCat = 'all';
  let bomQuery = '';

  function updateBOMDisplay() {
    const summaryWrap = document.getElementById('bomSummaryWrap');
    const detailWrap = document.getElementById('bomDetailWrap');
    const searchWrap = document.getElementById('bomSearchWrap');
    if (summaryWrap && detailWrap) {
      summaryWrap.classList.toggle('hidden', bomView !== 'summary');
      detailWrap.classList.toggle('hidden', bomView !== 'detail');
      if (searchWrap) searchWrap.classList.toggle('hidden', bomView !== 'detail');
    }

    const q = bomQuery.trim().toLowerCase();
    let visibleCount = 0;

    document.querySelectorAll('.bom-summary-row').forEach((row) => {
      const match = bomCat === 'all' || row.dataset.cat === bomCat;
      row.style.display = match ? '' : 'none';
      if (bomView === 'summary' && match) visibleCount++;
    });

    document.querySelectorAll('.bom-detail-row').forEach((row) => {
      const catOk = bomCat === 'all' || row.dataset.cat === bomCat;
      const textOk = !q || row.textContent.toLowerCase().includes(q);
      const match = catOk && textOk;
      row.style.display = match ? '' : 'none';
      if (bomView === 'detail' && match) visibleCount++;
    });

    const countEl = document.getElementById('bomCountLabel');
    if (countEl) {
      countEl.textContent =
        bomView === 'summary'
          ? `Showing ${visibleCount} sub-assembly groups`
          : `Showing ${visibleCount} component rows`;
    }
  }

  window.setBOMView = function (view, btn) {
    bomView = view;
    document.querySelectorAll('.bom-view-btn').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateBOMDisplay();
  };

  window.filterBOM = function (cat, btn) {
    bomCat = cat;
    document.querySelectorAll('.bom-filter-btn').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateBOMDisplay();
  };

  const searchInput = document.getElementById('bomSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      bomQuery = e.target.value || '';
      updateBOMDisplay();
    });
  }

  // Render BOM Sourcing-Mix Bar Chart
  if (window.SMartCharts && data.bom && Array.isArray(data.bom.items)) {
    const totals = { india: [0, 0], mixed: [0, 0], import: [0, 0] };
    data.bom.items.forEach((item) => {
      const bucket = totals[item.routeCat] || totals.mixed;
      bucket[0] += Number(item.costLowINR || 0);
      bucket[1] += Number(item.costHighINR || 0);
    });
    window.SMartCharts.renderHorizontalBars(
      document.getElementById('bomMixChart'),
      [
        { label: 'Make in India (Machining / Covers / Harness)', low: totals.india[0], high: totals.india[1], color: '#009B1F' },
        { label: 'Import Phase 1 (Matched Drives & Reducers)', low: totals.import[0], high: totals.import[1], color: '#FF7A00' },
        { label: 'Mixed (Bearings, Sensors, PCB, Heads)', low: totals.mixed[0], high: totals.mixed[1], color: '#475569' }
      ],
      { caption: 'Indicative Full-Kit BOM Cost Split (INR, Darker = Low · Lighter = High)' }
    );
  }

  // 3. Unit Economics Scenario Switcher
  function sumRange(list) {
    return list.reduce(
      (acc, row) => ({ low: acc.low + Number(row.lowINR || 0), high: acc.high + Number(row.highINR || 0) }),
      { low: 0, high: 0 }
    );
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.selectScenario = function (scenarioId, btn) {
    const scenarios = (data.unitEconomics && data.unitEconomics.scenarios) || [];
    const sc = scenarios.find((s) => s.id === scenarioId) || scenarios[0];
    if (!sc) return;

    document.querySelectorAll('.scenario-btn').forEach((b) => {
      const active = btn ? b === btn : b.dataset.scenario === sc.id;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    const capex = sumRange(sc.capexItems);
    const unit = sumRange(sc.unitCostItems);
    const fmt = (v) => '₹' + Math.round(v).toLocaleString('en-IN');

    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('ueBatchLabel', sc.batchSize);
    set('ueCapexTotal', `${fmt(capex.low)} – ${fmt(capex.high)}`);
    set('ueUnitTotal', `${fmt(unit.low)} – ${fmt(unit.high)}`);
    set('ueSellingBand', sc.referenceSellingBand);
    set('ueScenarioNotes', sc.notes);

    const tbody = document.getElementById('ueTableBody');
    if (tbody) {
      const capexRows = sc.capexItems
        .map(
          (r) => `<tr class="hover:bg-white/70"><td class="py-3 px-4 font-semibold text-orange-700 whitespace-nowrap">CAPEX</td><td class="py-3 px-4 text-slate-800">${esc(r.item)}</td><td class="py-3 px-4 text-right whitespace-nowrap">${fmt(r.lowINR)}</td><td class="py-3 px-4 text-right whitespace-nowrap">${fmt(r.highINR)}</td><td class="py-3 px-4 text-slate-500 text-xs">${esc(r.note)}</td></tr>`
        )
        .join('');
      const unitRows = sc.unitCostItems
        .map(
          (r) => `<tr class="hover:bg-white/70"><td class="py-3 px-4 font-semibold text-emerald-700 whitespace-nowrap">Unit Cost</td><td class="py-3 px-4 text-slate-800">${esc(r.item)}</td><td class="py-3 px-4 text-right whitespace-nowrap">${fmt(r.lowINR)}</td><td class="py-3 px-4 text-right whitespace-nowrap">${fmt(r.highINR)}</td><td class="py-3 px-4 text-slate-500 text-xs">${esc(r.note)}</td></tr>`
        )
        .join('');
      tbody.innerHTML =
        capexRows +
        `<tr class="bg-orange-50/70 font-bold"><td class="py-3 px-4 text-orange-800">Subtotal</td><td class="py-3 px-4">Indicative Workshop / Setup CAPEX</td><td class="py-3 px-4 text-right">${fmt(capex.low)}</td><td class="py-3 px-4 text-right">${fmt(capex.high)}</td><td class="py-3 px-4 text-xs font-medium text-slate-500">One-time</td></tr>` +
        unitRows +
        `<tr class="bg-green-50/70 font-bold"><td class="py-3 px-4 text-emerald-800">Subtotal</td><td class="py-3 px-4">Indicative Direct Cost per Unit</td><td class="py-3 px-4 text-right">${fmt(unit.low)}</td><td class="py-3 px-4 text-right">${fmt(unit.high)}</td><td class="py-3 px-4 text-xs font-medium text-slate-500">Per arm</td></tr>`;
    }

    if (window.SMartCharts) {
      window.SMartCharts.renderHorizontalBars(
        document.getElementById('ueScenarioChart'),
        scenarios.map((s) => {
          const t = sumRange(s.unitCostItems);
          return {
            label: `${s.label} — Direct Cost / Unit`,
            low: t.low,
            high: t.high,
            color: s.id === sc.id ? '#009B1F' : '#94A3B8'
          };
        }),
        { caption: 'Per-Unit Direct Cost Comparison Across Batch Scenarios (INR)' }
      );
    }
  };

  // Initialize dynamic views
  updateBOMDisplay();
  if (data.unitEconomics && data.unitEconomics.scenarios && data.unitEconomics.scenarios.length) {
    window.selectScenario(data.unitEconomics.scenarios[0].id);
  }
})();
