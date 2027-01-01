/* Starting-price estimator for the wedding collections; keep rates in sync with the packages page. */
(function () {
  'use strict';
  const collections = {
  "Micro Wedding — up to 3 hours": {
    "hours": 3,
    "photo": 650,
    "video": null
  },
  "Essential — up to 5 hours": {
    "hours": 5,
    "photo": 950,
    "video": 1750
  },
  "Signature — up to 8 hours": {
    "hours": 8,
    "photo": 1650,
    "video": 2950
  },
  "Legacy — up to 12 hours": {
    "hours": 12,
    "photo": 2950,
    "video": 4950
  }
};
  const photoCoverage = 'Photography only';
  const filmCoverage = 'Photography + Videography package';
  function calculate(packageName, coverage, requestedHours) {
    const collection = Object.hasOwn(collections, packageName) ? collections[packageName] : null;
    if (!collection) return null;
    const base = coverage === photoCoverage ? collection.photo : coverage === filmCoverage ? collection.video : null;
    if (!base) return null;
    const hours = requestedHours === '' || requestedHours == null ? collection.hours : Number(requestedHours);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return null;
    const extra = Math.max(0, hours - collection.hours);
    const rate = coverage === photoCoverage ? 150 : 350;
    return { base, extra, rate, total: Math.round((base + extra * rate) * 100) / 100, included: collection.hours };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { calculate, collections };
  if (typeof document === 'undefined') return;
  const form = document.getElementById('simpleInquiryForm');
  const box = document.getElementById('weddingEstimate');
  if (!form || !box) return;
  const pkg = form.elements.package, coverage = form.elements.videography_addon;
  const hours = form.elements.requested_coverage_hours, total = form.elements.wedding_estimated_total;
  const label = document.getElementById('weddingEstimateLabel');
  const amount = document.getElementById('weddingEstimateAmount');
  const note = document.getElementById('weddingEstimateNote');
  const currency = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  function refresh() {
    const selected = Object.hasOwn(collections, pkg.value);
    box.hidden = !selected;
    hours.disabled = !selected;
    total.disabled = true;
    total.value = '';
    if (!selected) { hours.value = ''; return; }
    const collection = collections[pkg.value];
    hours.placeholder = collection.hours + ' hours included';
    if (!hours.validity.valid) {
      label.textContent = 'Estimated starting price';
      amount.textContent = '—';
      note.textContent = 'Enter a valid duration from 0.5 to 24 hours in half-hour increments.';
      return;
    }
    const estimate = calculate(pkg.value, coverage.value, hours.value);
    if (!estimate) {
      label.textContent = 'Personalized pricing';
      amount.textContent = 'Request a quote';
      note.textContent = !coverage.value ? 'Choose a service to see the estimated starting price.' : 'This coverage is quoted individually.';
      return;
    }
    label.textContent = 'Estimated starting price';
    amount.textContent = currency(estimate.total);
    note.textContent = currency(estimate.base) + ' for up to ' + estimate.included + ' hours' +
      (estimate.extra ? ' + ' + estimate.extra + ' additional hour(s) at ' + currency(estimate.rate) + '/hour.' : '.') +
      ' Final pricing depends on availability, location and any additional team coverage.';
    total.value = currency(estimate.total);
    total.disabled = false;
  }
  pkg.addEventListener('change', () => { hours.value = ''; refresh(); });
  coverage.addEventListener('change', refresh);
  hours.addEventListener('input', refresh);
  form.addEventListener('submit', refresh);
  refresh();
})();
