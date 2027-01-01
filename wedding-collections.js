/* Starting price estimates. Keep package prices and durations synchronized with /packages/. */
(function () {
  'use strict';
  const collections = {
  "Micro Wedding — up to 3 hours": {
    "hours": 3,
    "prices": {
      "Photography only": 650
    },
    "wedding": true
  },
  "Essential — up to 5 hours": {
    "hours": 5,
    "prices": {
      "Photography only": 950,
      "Photography + Videography package": 1750
    },
    "wedding": true
  },
  "Signature — up to 8 hours": {
    "hours": 8,
    "prices": {
      "Photography only": 1250,
      "Photography + Videography package": 2950
    },
    "wedding": true
  },
  "Legacy — up to 12 hours": {
    "hours": 12,
    "prices": {
      "Photography only": 2500,
      "Photography + Videography package": 4950
    },
    "wedding": true
  },
  "Engagement Essential — 30 minutes": {
    "hours": 0.5,
    "prices": {
      "Photography only": 250
    },
    "wedding": false
  },
  "Engagement Signature — 60 minutes": {
    "hours": 1,
    "prices": {
      "Photography only": 400
    },
    "wedding": false
  },
  "Engagement Premium — 90 minutes": {
    "hours": 1.5,
    "prices": {
      "Photography only": 550
    },
    "wedding": false
  },
  "Family Essential — 30 minutes": {
    "hours": 0.5,
    "prices": {
      "Photography only": 250
    },
    "wedding": false
  },
  "Family Signature — 60 minutes": {
    "hours": 1,
    "prices": {
      "Photography only": 350
    },
    "wedding": false
  },
  "Family Premium — 90 minutes": {
    "hours": 1.5,
    "prices": {
      "Photography only": 500
    },
    "wedding": false
  },
  "Private Event Essential — up to 2 hours": {
    "hours": 2,
    "prices": {
      "Photography only": 300
    },
    "wedding": false
  },
  "Private Event Signature — up to 3 hours": {
    "hours": 3,
    "prices": {
      "Photography only": 500
    },
    "wedding": false
  },
  "Private Event Premium — up to 5 hours": {
    "hours": 5,
    "prices": {
      "Photography only": 850
    },
    "wedding": false
  },
  "Videography Essential — up to 3 hours": {
    "hours": 3,
    "prices": {
      "Videography only": 750
    },
    "wedding": false
  },
  "Videography Signature — up to 5 hours": {
    "hours": 5,
    "prices": {
      "Videography only": 1250
    },
    "wedding": false
  },
  "Videography Premium — up to 7 hours": {
    "hours": 7,
    "prices": {
      "Videography only": 1750
    },
    "wedding": false
  },
  "Content Creation Essential — up to 2 hours": {
    "hours": 2,
    "prices": {
      "Content Creation only": 250
    },
    "wedding": false
  },
  "Content Creation Signature — up to 4 hours": {
    "hours": 4,
    "prices": {
      "Content Creation only": 350
    },
    "wedding": false
  },
  "Content Creation Premium — up to 5 hours": {
    "hours": 5,
    "prices": {
      "Content Creation only": 550
    },
    "wedding": false
  }
};
  const photoCoverage = 'Photography only';
  const filmCoverage = 'Photography + Videography package';
  function calculate(packageName, coverage, requestedHours) {
    const collection = Object.hasOwn(collections, packageName) ? collections[packageName] : null;
    if (!collection || !Object.hasOwn(collection.prices, coverage)) return null;
    const base = collection.prices[coverage];
    const hours = requestedHours === '' || requestedHours == null ? collection.hours : Number(requestedHours);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24 || !Number.isInteger(hours * 2)) return null;
    const extra = Math.max(0, hours - collection.hours);
    // Only wedding overtime has confirmed rates; non-wedding extensions need a personalized quote.
    const rate = collection.wedding ? (coverage === photoCoverage ? 150 : 350) : null;
    return { base, extra, rate, total: extra && rate === null ? null : Math.round((base + extra * (rate || 0)) * 100) / 100, included: collection.hours };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { calculate, collections };
  if (typeof document === 'undefined') return;
  const form = document.getElementById('simpleInquiryForm');
  const box = document.getElementById('weddingEstimate');
  if (!form || !box) return;
  const pkg = form.elements.package, coverage = form.elements.videography_addon;
  const hours = form.elements.requested_coverage_hours;
  const total = form.elements.package_estimated_total, weddingTotal = form.elements.wedding_estimated_total;
  const label = document.getElementById('weddingEstimateLabel');
  const amount = document.getElementById('weddingEstimateAmount');
  const note = document.getElementById('weddingEstimateNote');
  const currency = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const duration = value => value < 2 ? (value * 60) + ' minutes' : value + ' hours';
  function refresh() {
    const selected = Object.hasOwn(collections, pkg.value);
    box.hidden = !selected;
    hours.disabled = !selected;
    for (const field of [total, weddingTotal]) { field.disabled = true; field.value = ''; }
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
      note.textContent = !coverage.value ? 'Choose a service to see the estimated starting price.' : 'This coverage combination is quoted individually.';
      return;
    }
    if (estimate.total === null) {
      label.textContent = 'Additional coverage requested';
      amount.textContent = 'Request a quote';
      note.textContent = currency(estimate.base) + ' starts your selected package with ' + duration(estimate.included) + ' included. Additional time is quoted individually.';
      return;
    }
    label.textContent = 'Estimated starting price';
    amount.textContent = currency(estimate.total);
    note.textContent = currency(estimate.base) + ' for up to ' + duration(estimate.included) +
      (estimate.extra ? ' + ' + estimate.extra + ' additional hour(s) at ' + currency(estimate.rate) + '/hour.' : '.') +
      ' Final pricing depends on availability, location and any additional coverage requirements.';
    total.value = currency(estimate.total);
    total.disabled = false;
    if (collection.wedding) { weddingTotal.value = total.value; weddingTotal.disabled = false; }
  }
  function chooseDefaultCoverage() {
    const collection = Object.hasOwn(collections, pkg.value) ? collections[pkg.value] : null;
    if (!collection || coverage.value || collection.wedding) return;
    const choices = Object.keys(collection.prices);
    if (choices.length === 1) coverage.value = choices[0];
  }
  pkg.addEventListener('change', () => { hours.value = ''; chooseDefaultCoverage(); refresh(); });
  coverage.addEventListener('change', refresh);
  hours.addEventListener('input', refresh);
  form.addEventListener('submit', refresh);
  chooseDefaultCoverage();
  refresh();
})();
