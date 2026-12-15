/* ==========================================================================
   Microvest Credit Limited - site JS
   Loan calculator, application flow, phone/date widgets, small UI helpers.
   Plain ES5-friendly JavaScript; depends on jQuery, noUiSlider, flatpickr and
   intl-tel-input only where those elements exist.
   ========================================================================== */

/* --------------------------------------------------------------------------
   CALCULATOR CONFIG - change these values in one place.
   Amounts are in TZS. MONTHLY_RATE is a decimal (0.035 = 3.5% per month).
   The rate is applied on a REDUCING BALANCE using the standard EMI formula:
     EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
   Fees are shown as separate lines and added to total payable.
   -------------------------------------------------------------------------- */
var MV_LOAN_CONFIG = {
  amount: { min: 100000, max: 5000000, step: 50000, start: 500000 },
  months: { min: 1, max: 12, maxBusiness: 24, start: 6 },
  weeks: { min: 4, max: 52, start: 24 },
  monthlyRate: 0.035, // [TO CONFIRM] 3.5% per month, reducing balance
  processingFee: 0, // [TO CONFIRM]
  insuranceFee: 0, // [TO CONFIRM]
  currency: "TZS"
};

/* Tanzania regions and a working list of districts. Extend the district lists
   as Microvest confirms the areas it serves. */
var MV_TZ_REGIONS = {
  "Dar es Salaam": ["Ilala", "Kinondoni", "Ubungo", "Temeke", "Kigamboni"],
  "Arusha": ["Arusha City", "Arusha DC", "Meru", "Monduli", "Karatu"],
  "Mwanza": ["Ilemela", "Nyamagana", "Sengerema", "Kwimba", "Magu"],
  "Dodoma": ["Dodoma City", "Bahi", "Chamwino", "Kondoa", "Mpwapwa"],
  "Tanga": ["Tanga City", "Muheza", "Korogwe", "Lushoto", "Handeni"],
  "Morogoro": ["Morogoro Municipal", "Morogoro DC", "Kilombero", "Kilosa", "Mvomero"],
  "Kilimanjaro": ["Moshi Municipal", "Moshi DC", "Hai", "Rombo", "Same"],
  "Mbeya": ["Mbeya City", "Mbeya DC", "Mbarali", "Rungwe", "Kyela"],
  "Iringa": ["Iringa Municipal", "Iringa DC", "Kilolo", "Mufindi", "Njombe"],
  "Kagera": ["Bukoba Municipal", "Bukoba DC", "Karagwe", "Muleba", "Ngara"],
  "Pwani": ["Kibaha", "Bagamoyo", "Kisarawe", "Mkuranga", "Rufiji"],
  "Zanzibar": ["Mjini Magharibi", "Kaskazini A", "Kaskazini B", "Kusini", "Kati"]
};

/* Separate config for the hidden motorbike page (not used by the main calculator). */
var MV_MOTORBIKE_CONFIG = {
  depositPercent: 20, // [TO CONFIRM]
  months: { min: 12, max: 24 },
  repayment: "weekly" // [TO CONFIRM]
};

(function () {
  "use strict";

  var tzs = new Intl.NumberFormat("en-TZ", {
    style: "currency",
    currency: "TZS",
    currencyDisplay: "code",
    maximumFractionDigits: 0
  });

  function money(n) {
    if (isNaN(n) || n === null) return "TZS 0";
    return tzs.format(Math.round(n)).replace(/\u00a0/g, " ");
  }

  function numberFrom(value) {
    return Number(String(value == null ? "" : value).replace(/[^0-9.]/g, "")) || 0;
  }

  function calc(principal, periods, periodicRate, fees) {
    principal = Number(principal) || 0;
    periods = Math.max(1, Math.round(Number(periods) || 1));
    periodicRate = Number(periodicRate) || 0;
    fees = Number(fees) || 0;

    var factor = Math.pow(1 + periodicRate, periods);
    var instalment = periodicRate === 0 ? principal / periods : (principal * periodicRate * factor) / (factor - 1);
    var totalRepaid = instalment * periods;
    var totalInterest = totalRepaid - principal;
    var totalPayable = principal + totalInterest + fees;

    return {
      principal: principal,
      periods: periods,
      periodicRate: periodicRate,
      instalment: instalment,
      totalInterest: totalInterest,
      fees: fees,
      totalPayable: totalPayable,
      totalRepaid: totalRepaid
    };
  }

  function annualNominal() {
    return MV_LOAN_CONFIG.monthlyRate * 12;
  }

  function rateText() {
    return (
      (MV_LOAN_CONFIG.monthlyRate * 100).toFixed(1) +
      "% per month (" +
      (annualNominal() * 100).toFixed(0) +
      "% per year, nominal)"
    );
  }

  /* ------------------------------------------------------------------
     Main loan calculator (loan.html)
     ------------------------------------------------------------------ */
  function initCalculator() {
    var rangeEl = document.getElementById("RangeSlider");
    var monthEl = document.getElementById("MonthRangeSlider");
    var weekEl = document.getElementById("WeekRangeSlider");
    if (!rangeEl || typeof noUiSlider === "undefined") return;
    if (rangeEl.classList.contains("noUi-target")) return;

    var cfg = MV_LOAN_CONFIG;
    var mode = "month";
    var amount = cfg.amount.start;
    var months = cfg.months.start;
    var weeks = cfg.weeks.start;

    var amountInput = document.getElementById("SetRange");
    var periodInput = document.getElementById("SetMonthRange");
    var typeSelect = document.getElementById("calcLoanType");

    function maxMonths() {
      return typeSelect && typeSelect.value === "business" ? cfg.months.maxBusiness : cfg.months.max;
    }

    var amountPips = [100000, 1000000, 2000000, 3000000, 4000000, 5000000];

    noUiSlider.create(rangeEl, {
      start: [amount],
      connect: "lower",
      step: cfg.amount.step,
      range: { min: cfg.amount.min, max: cfg.amount.max },
      pips: {
        mode: "values",
        values: amountPips,
        density: 3,
        format: {
          to: function (v) {
            return v >= 1000000 ? v / 1000000 + "M" : v / 1000 + "k";
          }
        }
      }
    });

    function createMonthSlider(max) {
      if (monthEl.noUiSlider) monthEl.noUiSlider.destroy();
      var start = Math.min(Math.max(months, cfg.months.min), max);
      months = start;
      var pipValues = max > 12 ? [1, 6, 12, 18, 24] : [1, 3, 6, 9, 12];
      noUiSlider.create(monthEl, {
        start: [start],
        connect: "lower",
        step: 1,
        range: { min: cfg.months.min, max: max },
        pips: {
          mode: "values",
          values: pipValues,
          density: 3,
          format: { to: function (v) { return v + "m"; } }
        }
      });
      monthEl.noUiSlider.on("update", function (values) {
        months = Math.round(Number(values[0]));
        if (mode === "month") render();
      });
    }
    createMonthSlider(maxMonths());

    noUiSlider.create(weekEl, {
      start: [weeks],
      connect: "lower",
      step: 1,
      range: { min: cfg.weeks.min, max: cfg.weeks.max },
      pips: {
        mode: "values",
        values: [4, 12, 24, 36, 52],
        density: 3,
        format: { to: function (v) { return v + "w"; } }
      }
    });

    weekEl.style.display = "none";

    function currentPeriods() {
      return mode === "week" ? weeks : months;
    }

    function currentRate() {
      return mode === "week" ? (cfg.monthlyRate * 12) / 52 : cfg.monthlyRate;
    }

    function render() {
      var fees = cfg.processingFee + cfg.insuranceFee;
      var r = calc(amount, currentPeriods(), currentRate(), fees);

      if (amountInput) amountInput.value = money(amount);
      if (periodInput) periodInput.value = currentPeriods() + (mode === "week" ? " weeks" : " months");

      var emi = document.getElementById("emiAmount");
      if (emi) emi.innerHTML = money(r.instalment) + " <small>/ " + (mode === "week" ? "week" : "month") + "</small>";

      var interest = document.getElementById("InterestAmount");
      if (interest) interest.textContent = money(r.totalInterest);

      var feeEl = document.getElementById("FeeAmount");
      if (feeEl) feeEl.textContent = money(r.fees);

      var total = document.getElementById("InterestPayable");
      if (total) total.textContent = money(r.totalPayable);

      var proc = document.getElementById("ProcessingFee");
      if (proc) proc.textContent = money(cfg.processingFee);
      var ins = document.getElementById("InsuranceFee");
      if (ins) ins.textContent = money(cfg.insuranceFee);

      var rate = document.getElementById("RateLabel");
      if (rate) rate.textContent = rateText();

      var summary = document.getElementById("CalcSummary");
      if (summary) {
        summary.setAttribute("data-instalment", Math.round(r.instalment));
        summary.setAttribute("data-total", Math.round(r.totalPayable));
      }
    }

    rangeEl.noUiSlider.on("update", function (values) {
      amount = Math.round(Number(values[0]));
      render();
    });
    weekEl.noUiSlider.on("update", function (values) {
      weeks = Math.round(Number(values[0]));
      if (mode === "week") render();
    });

    if (amountInput) {
      amountInput.addEventListener("change", function () {
        var v = Math.min(cfg.amount.max, Math.max(cfg.amount.min, numberFrom(this.value)));
        v = Math.round(v / cfg.amount.step) * cfg.amount.step;
        rangeEl.noUiSlider.set(v);
      });
    }
    if (periodInput) {
      periodInput.addEventListener("change", function () {
        var v = Math.round(numberFrom(this.value));
        if (mode === "week") weekEl.noUiSlider.set(Math.min(cfg.weeks.max, Math.max(cfg.weeks.min, v)));
        else monthEl.noUiSlider.set(Math.min(maxMonths(), Math.max(cfg.months.min, v)));
      });
    }

    if (typeSelect) {
      typeSelect.addEventListener("change", function () {
        var max = maxMonths();
        months = Math.min(months, max);
        createMonthSlider(max);
        render();
      });
    }

    var monthTab = document.getElementById("monthTab-tab");
    var weekTab = document.getElementById("weekTab-tab");
    if (monthTab) {
      monthTab.addEventListener("click", function () {
        mode = "month";
        monthEl.style.display = "";
        weekEl.style.display = "none";
        render();
      });
    }
    if (weekTab) {
      weekTab.addEventListener("click", function () {
        mode = "week";
        monthEl.style.display = "none";
        weekEl.style.display = "";
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------
     Home page calculator teaser
     ------------------------------------------------------------------ */
  function initTeaser() {
    var amountEl = document.getElementById("teaserAmount");
    var monthsEl = document.getElementById("teaserMonths");
    var out = document.getElementById("teaserInstalment");
    if (!amountEl || !monthsEl || !out) return;

    function update() {
      var amount = Math.min(MV_LOAN_CONFIG.amount.max, Math.max(MV_LOAN_CONFIG.amount.min, numberFrom(amountEl.value)));
      var months = Math.max(1, Math.min(MV_LOAN_CONFIG.months.maxBusiness, Math.round(numberFrom(monthsEl.value))));
      var r = calc(amount, months, MV_LOAN_CONFIG.monthlyRate, MV_LOAN_CONFIG.processingFee + MV_LOAN_CONFIG.insuranceFee);
      out.textContent = money(r.instalment);
    }
    amountEl.addEventListener("input", update);
    monthsEl.addEventListener("change", update);
    update();
  }

  /* ------------------------------------------------------------------
     Application step 01 live summary
     ------------------------------------------------------------------ */
  function initStepOneSummary() {
    var typeEl = document.getElementById("appLoanType");
    var amountEl = document.getElementById("appAmount");
    var monthsEl = document.getElementById("appMonths");
    var out = document.getElementById("appInstalment");
    if (!typeEl || !amountEl || !monthsEl || !out) return;

    function maxMonths() {
      return typeEl.value === "business" ? MV_LOAN_CONFIG.months.maxBusiness : MV_LOAN_CONFIG.months.max;
    }
    function update() {
      var max = maxMonths();
      monthsEl.max = max;
      if (Number(monthsEl.value) > max) monthsEl.value = max;
      var amount = Math.min(MV_LOAN_CONFIG.amount.max, Math.max(MV_LOAN_CONFIG.amount.min, numberFrom(amountEl.value)));
      var months = Math.max(1, Math.min(max, Math.round(numberFrom(monthsEl.value) || MV_LOAN_CONFIG.months.start)));
      var r = calc(amount, months, MV_LOAN_CONFIG.monthlyRate, MV_LOAN_CONFIG.processingFee + MV_LOAN_CONFIG.insuranceFee);
      out.textContent = money(r.instalment);
      var total = document.getElementById("appTotal");
      if (total) total.textContent = money(r.totalPayable);
      var interest = document.getElementById("appInterest");
      if (interest) interest.textContent = money(r.totalInterest);
      var rate = document.getElementById("appRate");
      if (rate) rate.textContent = rateText();
      var fee = document.getElementById("appFees");
      if (fee) fee.textContent = money(r.fees);
      return r;
    }
    typeEl.addEventListener("change", update);
    amountEl.addEventListener("input", update);
    monthsEl.addEventListener("change", update);
    amountEl.addEventListener("change", update);
    update();
  }

  /* ------------------------------------------------------------------
     Application state (sessionStorage)
     ------------------------------------------------------------------ */
  var APP_KEY = "mvApplication";

  function readApp() {
    try {
      return JSON.parse(sessionStorage.getItem(APP_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function writeApp(patch) {
    var app = readApp();
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) app[k] = patch[k];
    try { sessionStorage.setItem(APP_KEY, JSON.stringify(app)); } catch (e) {}
    return app;
  }

  function fieldValue(el) {
    if (!el) return "";
    if (el.type === "checkbox") return el.checked ? "Yes" : "No";
    return el.value || "";
  }

  function restoreAppFields() {
    var app = readApp();
    var els = document.querySelectorAll("[data-app-field]");
    for (var i = 0; i < els.length; i++) {
      var key = els[i].getAttribute("data-app-field");
      if (Object.prototype.hasOwnProperty.call(app, key) && app[key] !== "") {
        if (els[i].type === "checkbox") els[i].checked = app[key] === "Yes";
        else els[i].value = app[key];
      }
    }
    // District options depend on the selected region, so refill them after the
    // region has been restored and then re-apply the saved district.
    var regionEl = document.getElementById("appRegion");
    if (regionEl) regionEl.dispatchEvent(new Event("change", { bubbles: true }));
    var districtEl = document.getElementById("appDistrict");
    if (districtEl && app.district) districtEl.value = app.district;
  }

  function bindAppFields() {
    var els = document.querySelectorAll("[data-app-field]");
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        var key = el.getAttribute("data-app-field");
        function save() {
          var patch = {};
          patch[key] = fieldValue(el);
          writeApp(patch);
        }
        el.addEventListener("change", save);
        el.addEventListener("input", save);
      })(els[i]);
    }
  }

  function injectAppHidden(form) {
    var app = readApp();
    for (var k in app) {
      if (!Object.prototype.hasOwnProperty.call(app, k)) continue;
      if (k === "files") continue;
      if (form.elements[k]) continue;
      var input = document.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = app[k];
      form.appendChild(input);
    }
  }

  function markInvalid(el, message) {
    var wrap = el.closest(".mv-field") || el.parentNode;
    if (wrap) wrap.classList.add("mv-field-invalid");
    el.setCustomValidity(message || "Please check this field.");
    el.reportValidity();
  }

  function clearInvalid(el) {
    var wrap = el.closest(".mv-field") || el.parentNode;
    if (wrap) wrap.classList.remove("mv-field-invalid");
    el.setCustomValidity("");
  }

  function initStepOneForm() {
    var form = document.getElementById("stepOneForm");
    if (!form) return;
    var next = document.getElementById("step1Next");
    if (!next) return;
    next.addEventListener("click", function (e) {
      var typeEl = document.getElementById("appLoanType");
      var amountEl = document.getElementById("appAmount");
      var monthsEl = document.getElementById("appMonths");
      var purposeEl = document.getElementById("appPurpose");
      var ok = true;

      [typeEl, amountEl, monthsEl, purposeEl].forEach(function (el) {
        if (!el) return;
        clearInvalid(el);
      });

      var amount = numberFrom(amountEl.value);
      if (amount < MV_LOAN_CONFIG.amount.min || amount > MV_LOAN_CONFIG.amount.max) {
        markInvalid(amountEl, "Enter an amount between TZS 100,000 and TZS 5,000,000.");
        ok = false;
      }
      var months = numberFrom(monthsEl.value);
      var max = typeEl.value === "business" ? MV_LOAN_CONFIG.months.maxBusiness : MV_LOAN_CONFIG.months.max;
      if (months < 1 || months > max) {
        markInvalid(monthsEl, "Choose a period between 1 and " + max + " months.");
        ok = false;
      }
      if (!purposeEl.value) {
        markInvalid(purposeEl, "Choose a loan purpose.");
        ok = false;
      }

      if (!ok) {
        e.preventDefault();
        return;
      }

      var r = calc(amount, months, MV_LOAN_CONFIG.monthlyRate, MV_LOAN_CONFIG.processingFee + MV_LOAN_CONFIG.insuranceFee);
      writeApp({
        loanType: typeEl.value,
        amount: amount,
        months: months,
        purpose: purposeEl.value,
        instalment: Math.round(r.instalment),
        totalPayable: Math.round(r.totalPayable),
        totalInterest: Math.round(r.totalInterest),
        rate: rateText()
      });
    });
  }

  function initStepTwoForm() {
    var form = document.getElementById("stepTwoForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      var nida = document.getElementById("appNida");
      if (nida && !/^\d{20}$/.test(nida.value.replace(/\s/g, ""))) {
        e.preventDefault();
        markInvalid(nida, "Enter the 20-digit NIDA number.");
        return;
      }
      var phone = document.getElementById("appPhone");
      if (phone && phone.closest(".iti") && window.intlTelInputGlobals) {
        var iti = window.intlTelInputGlobals.getInstance(phone);
        if (iti && !iti.isValidNumber()) {
          e.preventDefault();
          markInvalid(phone, "Enter a valid Tanzanian phone number.");
          return;
        }
      }
    });

    ["appNida", "appPhone"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", function () { clearInvalid(el); });
    });
  }

  function initStepThreeForm() {
    var form = document.getElementById("stepThreeForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      var consent = document.getElementById("appTerms");
      if (consent && !consent.checked) {
        e.preventDefault();
        markInvalid(consent, "Please confirm the declaration to continue.");
        return;
      }
      injectAppHidden(form);
    });
  }

  function initFileInputs() {
    var inputs = document.querySelectorAll(".mv-upload-box input[type=file]");
    for (var i = 0; i < inputs.length; i++) {
      (function (input) {
        input.addEventListener("change", function () {
          var box = input.closest(".mv-upload-box");
          var name = box ? box.querySelector(".mv-file-name") : null;
          if (box) box.classList.toggle("has-file", !!input.files.length);
          if (name) name.textContent = input.files.length ? input.files[0].name : "";
        });
      })(inputs[i]);
    }
  }

  function initJobForm() {
    var form = document.getElementById("jobApplicationForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      var cv = document.getElementById("jobCv");
      if (cv && cv.files.length > 0 && cv.files[0].size > 5 * 1024 * 1024) {
        e.preventDefault();
        markInvalid(cv, "Please choose a file smaller than 5 MB.");
      }
    });
    initFileInputs();
  }

  function initRegions() {
    var region = document.getElementById("appRegion");
    var district = document.getElementById("appDistrict");
    if (!region || !district) return;

    function fill() {
      var list = MV_TZ_REGIONS[region.value] || [];
      var current = district.value;
      district.innerHTML = '<option value="">Select district</option>';
      list.forEach(function (name) {
        var opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        district.appendChild(opt);
      });
      if (list.indexOf(current) !== -1) district.value = current;
    }
    region.addEventListener("change", fill);
    fill();
  }

  function initReview() {
    var app = readApp();
    function set(id, value) {
      var el = document.getElementById(id);
      if (el && value) el.textContent = value;
    }
    if (!app || !app.loanType) return;
    set("reviewLoanType", app.loanType.charAt(0).toUpperCase() + app.loanType.slice(1));
    set("reviewAmount", money(app.amount));
    set("reviewMonths", app.months ? app.months + " months" : "");
    set("reviewName", app.fullName);
    set("reviewPhone", app.phone);
    set("reviewRegion", app.region ? app.region + (app.district ? " / " + app.district : "") : "");
  }

  function initPhoneAndDate() {
    if (window.jQuery && jQuery.fn.intlTelInput) {
      jQuery("input[data-phone]").each(function () {
        var $el = jQuery(this);
        if ($el.closest(".iti").length) return;
        $el.intlTelInput({
          initialCountry: "tz",
          preferredCountries: ["tz"],
          separateDialCode: true,
          utilsScript: "js/utils.js"
        });
      });
    }
    if (window.flatpickr) {
      document.querySelectorAll("input[data-date]").forEach(function (el) {
        flatpickr(el, {
          dateFormat: "d/m/Y",
          allowInput: true,
          maxDate: "today"
        });
      });
    }

    // Ensure phone inputs submit the full international number.
    document.querySelectorAll("form[data-intl-phone]").forEach(function (form) {
      form.addEventListener("submit", function () {
        if (!window.intlTelInputGlobals) return;
        form.querySelectorAll("input[data-phone]").forEach(function (input) {
          var iti = window.intlTelInputGlobals.getInstance(input);
          if (iti && iti.getNumber()) input.value = iti.getNumber();
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    initCalculator();
    initTeaser();
    initStepOneSummary();
    initStepOneForm();
    initStepTwoForm();
    initStepThreeForm();
    initFileInputs();
    initJobForm();
    initRegions();
    initPhoneAndDate();
    restoreAppFields();
    bindAppFields();
    initReview();
    var loanTypeEl = document.getElementById("appLoanType");
    if (loanTypeEl) loanTypeEl.dispatchEvent(new Event("change", { bubbles: true }));
    var amountEl = document.getElementById("appAmount");
    if (amountEl) amountEl.dispatchEvent(new Event("input", { bubbles: true }));
  });
})();
