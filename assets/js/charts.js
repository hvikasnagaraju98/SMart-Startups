/* SMart Startups — Lightweight Accessible Horizontal Range-Bar Charts
 * Zero third-party charting dependencies.
 */
function escapeChartText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

window.SMartCharts = {
  formatINR(value) {
    return '₹' + Math.round(value).toLocaleString('en-IN');
  },

  renderHorizontalBars(container, items, options) {
    if (!container || !items || !items.length) return;
    const opts = options || {};
    const maxVal = Math.max(
      1,
      ...items.map((d) => Math.max(d.high || 0, d.value || 0))
    );

    const rowsHtml = items
      .map((item) => {
        const lowPct = Math.min(100, ((item.low || 0) / maxVal) * 100);
        const highPct = Math.min(100, ((item.high || item.value || 0) / maxVal) * 100);
        const candidateColor = String(item.color || '#FF7A00');
        const color = /^#[0-9a-f]{3,8}$/i.test(candidateColor) ? candidateColor : '#FF7A00';
        const label = escapeChartText(item.label);
        const valText = escapeChartText(
          item.low !== undefined && item.high !== undefined
            ? `${this.formatINR(item.low)} – ${this.formatINR(item.high)}`
            : item.valueLabel || this.formatINR(item.value || 0)
        );
        return `
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-slate-800">${label}</span>
              <span class="font-bold text-slate-700 tabular-nums">${valText}</span>
            </div>
            <div class="relative h-3 rounded-full bg-slate-100 overflow-hidden" role="img" aria-label="${label}: ${valText}">
              <div class="absolute inset-y-0 left-0 rounded-full opacity-35" style="width:${highPct.toFixed(1)}%; background:${color};"></div>
              <div class="absolute inset-y-0 left-0 rounded-full" style="width:${(lowPct || highPct).toFixed(1)}%; background:${color};"></div>
            </div>
          </div>`;
      })
      .join('');

    container.innerHTML = `
      <div class="space-y-3.5">
        ${opts.caption ? `<div class="text-[11px] font-bold uppercase tracking-widest text-slate-500">${escapeChartText(opts.caption)}</div>` : ''}
        ${rowsHtml}
      </div>`;
  }
};
