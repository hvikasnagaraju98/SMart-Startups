/* SMart Startups — Bilingual-Ready i18n Hook
 * English is strictly active by default. Kannada (kn.json) remains disabled
 * until a complete, reviewed translation is approved.
 */
window.SMartI18n = {
  lang: 'en',
  available: ['en'], // Add 'kn' only when data/i18n/kn.json is complete and approved
  dictionaries: {},
  applyDictionary(dict) {
    if (!dict) return;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });
  }
};
