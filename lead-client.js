/* HUDU unified public inquiry client for static brand pages */
(function () {
  'use strict';

  var ENDPOINT = 'https://dashboard.huduvn.com/api/v1/public/inquiries';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var REQUEST_TIMEOUT_MS = 12000;

  var _m = [0x5a, 0x3c, 0x71, 0x19, 0x64, 0x2f, 0x4b, 0x13];
  var _s = [
    [50, 78, 27, 121, 39, 92, 42, 93, 18, 86],
    [34, 66, 58, 98, 22, 112, 126, 91, 6, 120],
    [30, 5, 105, 77, 97, 89, 53, 67, 55, 76],
    [105, 96, 19, 120, 12, 109, 48, 126, 120, 81]
  ];

  function _resolveKey() {
    var out = '';
    var idx = 0;
    for (var c = 0; c < _s.length; c++) {
      var chunk = _s[c];
      for (var j = 0; j < chunk.length; j++) {
        out += String.fromCharCode(chunk[j] ^ _m[idx % _m.length] ^ ((idx * 7) & 0x1f));
        idx++;
      }
    }
    return out;
  }

  function _readUtm() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var source = (params.get('utm_source') || '').trim();
      var medium = (params.get('utm_medium') || '').trim();
      var campaign = (params.get('utm_campaign') || '').trim();
      if (!source && !medium && !campaign) return null;
      return {
        utm_source: source || null,
        utm_medium: medium || null,
        utm_campaign: campaign || null
      };
    } catch (_) {
      return null;
    }
  }

  function _setDescribedBy(el, ids) {
    if (!el) return;
    var clean = [];
    for (var i = 0; i < ids.length; i++) {
      if (ids[i]) clean.push(ids[i]);
    }
    if (clean.length) {
      el.setAttribute('aria-describedby', clean.join(' '));
    } else {
      el.removeAttribute('aria-describedby');
    }
  }

  function submitInquiry(payload) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, REQUEST_TIMEOUT_MS)
      : null;

    var fetchOpts = {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-HUDU-Client-Key': _resolveKey()
      },
      body: JSON.stringify(payload)
    };
    if (controller) fetchOpts.signal = controller.signal;

    return fetch(ENDPOINT, fetchOpts).then(
      function (res) {
        if (timer) clearTimeout(timer);
        return res;
      },
      function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      }
    );
  }

  function _injectStyles() {
    if (typeof document === 'undefined' || !document.head || typeof document.createElement !== 'function') return;
    if (document.getElementById('hudu-lead-client-styles')) return;

    var style = document.createElement('style');
    style.id = 'hudu-lead-client-styles';
    style.textContent = [
      '.contact-form.is-submitted > :not(.hudu-submit-success):not(.form-portal-row) { display: none !important; }',
      '.hudu-submit-success {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 12px;',
      '  padding: 6px 2px 4px;',
      '  text-align: center;',
      '  outline: none;',
      '  animation: huduSuccessFade 0.24s ease-out;',
      '}',
      '@keyframes huduSuccessFade {',
      '  from { opacity: 0; transform: translateY(6px); }',
      '  to { opacity: 1; transform: translateY(0); }',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .hudu-submit-success { animation: none; }',
      '}',
      '.hudu-success-icon {',
      '  width: 56px;',
      '  height: 56px;',
      '  border-radius: 999px;',
      '  background: #DCFCE7;',
      '  color: #16A34A;',
      '  border: 2px solid #86EFAC;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  flex-shrink: 0;',
      '}',
      '.hudu-success-title {',
      '  font-size: 1.16rem;',
      '  font-weight: 800;',
      '  color: #065F46;',
      '  margin: 0;',
      '  line-height: 1.3;',
      '}',
      '.hudu-success-desc {',
      '  font-size: 0.9rem;',
      '  color: #334155;',
      '  margin: 0;',
      '  line-height: 1.5;',
      '}',
      '.hudu-success-summary {',
      '  width: 100%;',
      '  background: #F8FAFC;',
      '  border: 1px solid #E2E8F0;',
      '  border-radius: 10px;',
      '  padding: 12px 14px;',
      '  text-align: left;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  font-size: 0.84rem;',
      '  color: #334155;',
      '}',
      '.hudu-success-row {',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: baseline;',
      '  gap: 10px;',
      '  flex-wrap: wrap;',
      '}',
      '.hudu-success-key {',
      '  color: #64748B;',
      '  font-weight: 600;',
      '  flex-shrink: 0;',
      '}',
      '.hudu-success-val {',
      '  color: #0F233A;',
      '  font-weight: 700;',
      '  word-break: break-word;',
      '  text-align: right;',
      '  margin-left: auto;',
      '}',
      '.hudu-success-ref {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
      '  background: #E0F2FE;',
      '  color: #0369A1;',
      '  padding: 2px 8px;',
      '  border-radius: 6px;',
      '  font-size: 0.82rem;',
      '}',
      '.hudu-success-hint {',
      '  font-size: 0.8rem;',
      '  color: #64748B;',
      '  margin: 0;',
      '  line-height: 1.45;',
      '}',
      '.hudu-success-reset {',
      '  align-self: center;',
      '  margin-top: 2px;',
      '  background: #FFFFFF;',
      '  color: #0F233A;',
      '  border: 1px solid #CBD5E1;',
      '  border-radius: 8px;',
      '  padding: 9px 16px;',
      '  font-size: 0.86rem;',
      '  font-weight: 600;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '  transition: background-color 0.16s ease, border-color 0.16s ease;',
      '}',
      '.hudu-success-reset:hover {',
      '  background: #F1F5F9;',
      '  border-color: #94A3B8;',
      '}',
      '.hudu-success-reset:focus-visible {',
      '  outline: 2px solid #0066CC;',
      '  outline-offset: 2px;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function attachForm(opts) {
    opts = opts || {};
    var form = document.getElementById(opts.formId || 'consultationForm');
    if (!form) return;

    _injectStyles();

    var nameInput = document.getElementById('formNameInput');
    var phoneInput = document.getElementById('formPhoneInput');
    var emailInput = document.getElementById('formEmailInput');
    var planSelect = document.getElementById('formProdSelect');
    var notesInput = document.getElementById('formNotesInput');
    var hpInput = document.getElementById('formWebsiteHp');
    var nameErr = document.getElementById('formNameError');
    var emailErr = document.getElementById('formEmailError');
    var contactErr = document.getElementById('formContactError');
    var contactHint = document.getElementById('formContactHint');
    var okToast = document.getElementById('formToast');
    var errToast = document.getElementById('formErrorToast');
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultBtnText = submitBtn ? submitBtn.textContent : '';
    var successPanel = null;
    var isSubmitting = false;

    function getDict() {
      return typeof opts.getDict === 'function' ? opts.getDict() || {} : {};
    }

    function getLang() {
      return typeof opts.getLang === 'function' ? opts.getLang() || 'vi' : 'vi';
    }

    function hideToast(el) {
      if (!el) return;
      el.classList.remove('is-visible');
      el.style.display = 'none';
    }

    function showToast(el, message, shouldScroll) {
      if (!el) return;
      if (message) el.textContent = message;
      el.style.display = 'block';
      el.classList.add('is-visible');
      if (shouldScroll && typeof el.scrollIntoView === 'function') {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } catch (_) {}
      }
    }

    function hideSuccessPanel() {
      form.classList.remove('is-submitted');
      if (successPanel && successPanel.parentNode && typeof successPanel.parentNode.removeChild === 'function') {
        successPanel.parentNode.removeChild(successPanel);
      }
      successPanel = null;
    }

    function _makeEl(tag, className, text, i18nKey) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (i18nKey) el.setAttribute('data-i18n', i18nKey);
      if (text !== undefined && text !== null) el.textContent = text;
      return el;
    }

    function _makeSummaryRow(labelKey, labelFallback, valueText, valExtraClass) {
      var row = _makeEl('div', 'hudu-success-row');
      var k = _makeEl('span', 'hudu-success-key', labelFallback, labelKey);
      var v = _makeEl('span', 'hudu-success-val' + (valExtraClass ? ' ' + valExtraClass : ''), valueText);
      row.appendChild(k);
      row.appendChild(v);
      return row;
    }

    function showSuccessPanel(info) {
      if (typeof document.createElement !== 'function') {
        var fallbackDict = getDict();
        showToast(okToast, fallbackDict.form_toast || fallbackDict.form_success || '', true);
        return;
      }

      hideSuccessPanel();
      hideToast(okToast);
      hideToast(errToast);

      var d = getDict();
      var descKey = d.form_toast ? 'form_toast' : 'form_success';
      var descText = d.form_toast || d.form_success || 'Your request has been received.';

      var panel = _makeEl('div', 'hudu-submit-success');
      panel.setAttribute('role', 'status');
      panel.setAttribute('aria-live', 'polite');
      panel.setAttribute('tabindex', '-1');

      var iconWrap = _makeEl('div', 'hudu-success-icon');
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      panel.appendChild(iconWrap);

      panel.appendChild(_makeEl('h3', 'hudu-success-title', d.form_ok_title || 'Registration Submitted!', 'form_ok_title'));
      panel.appendChild(_makeEl('p', 'hudu-success-desc', descText, descKey));

      var hasRef = !!(info && info.refId);
      var hasPlan = !!(info && info.planLabel);
      var hasContact = !!(info && info.contactLabel);
      if (hasRef || hasPlan || hasContact) {
        var summary = _makeEl('div', 'hudu-success-summary');
        if (hasRef) {
          var shortRef = '#' + String(info.refId).slice(0, 8).toUpperCase();
          summary.appendChild(_makeSummaryRow('form_ok_ref_lbl', d.form_ok_ref_lbl || 'Reference ID', shortRef, 'hudu-success-ref'));
        }
        if (hasPlan) {
          summary.appendChild(_makeSummaryRow('form_ok_plan_lbl', d.form_ok_plan_lbl || 'Selected plan', info.planLabel));
        }
        if (hasContact) {
          summary.appendChild(_makeSummaryRow('form_ok_contact_lbl', d.form_ok_contact_lbl || 'Contact', info.contactLabel));
        }
        panel.appendChild(summary);
      }

      panel.appendChild(_makeEl('p', 'hudu-success-hint', d.form_ok_hint || 'Your request is safely recorded — no need to submit again.', 'form_ok_hint'));

      var resetBtn = _makeEl('button', 'hudu-success-reset', d.form_ok_another || 'Submit another request', 'form_ok_another');
      resetBtn.setAttribute('type', 'button');
      resetBtn.addEventListener('click', function () {
        hideSuccessPanel();
        clearErrors();
        if (nameInput && typeof nameInput.focus === 'function') {
          nameInput.focus();
        }
      });
      panel.appendChild(resetBtn);

      var portalRow = typeof form.querySelector === 'function' ? form.querySelector('.form-portal-row') : null;
      if (portalRow && typeof form.insertBefore === 'function') {
        form.insertBefore(panel, portalRow);
      } else if (typeof form.appendChild === 'function') {
        form.appendChild(panel);
      }

      successPanel = panel;
      form.classList.add('is-submitted');

      if (typeof panel.scrollIntoView === 'function') {
        try {
          panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (_) {}
      }
      if (typeof panel.focus === 'function') {
        try {
          panel.focus({ preventScroll: true });
        } catch (_) {
          try { panel.focus(); } catch (__) {}
        }
      }
    }

    function setErr(el, text) {
      if (!el) return;
      if (text) {
        el.textContent = text;
        el.classList.add('is-visible');
      } else {
        el.textContent = '';
        el.classList.remove('is-visible');
      }
    }

    function clearErrors() {
      if (nameInput) {
        nameInput.classList.remove('is-invalid');
        nameInput.removeAttribute('aria-invalid');
        nameInput.removeAttribute('aria-describedby');
      }
      if (phoneInput) {
        phoneInput.classList.remove('is-invalid');
        phoneInput.removeAttribute('aria-invalid');
        _setDescribedBy(phoneInput, [contactHint ? contactHint.id : '']);
      }
      if (emailInput) {
        emailInput.classList.remove('is-invalid');
        emailInput.removeAttribute('aria-invalid');
        _setDescribedBy(emailInput, [contactHint ? contactHint.id : '']);
      }
      setErr(nameErr, '');
      setErr(emailErr, '');
      setErr(contactErr, '');
    }

    function validateName() {
      var d = getDict();
      var val = nameInput ? nameInput.value.trim() : '';
      if (!val) {
        if (nameInput) {
          nameInput.classList.add('is-invalid');
          nameInput.setAttribute('aria-invalid', 'true');
          _setDescribedBy(nameInput, [nameErr ? nameErr.id : '']);
        }
        setErr(nameErr, d.form_err_name || 'Please enter your name.');
        return false;
      }
      if (nameInput) {
        nameInput.classList.remove('is-invalid');
        nameInput.removeAttribute('aria-invalid');
        nameInput.removeAttribute('aria-describedby');
      }
      setErr(nameErr, '');
      return true;
    }

    function validateContact() {
      var d = getDict();
      var phone = phoneInput ? phoneInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var hintId = contactHint ? contactHint.id : '';
      var phoneDescribed = [hintId];
      var emailDescribed = [hintId];
      var valid = true;

      if (!phone && !email) {
        if (phoneInput) {
          phoneInput.classList.add('is-invalid');
          phoneInput.setAttribute('aria-invalid', 'true');
          phoneDescribed.push(contactErr ? contactErr.id : '');
        }
        if (emailInput) {
          emailInput.classList.add('is-invalid');
          emailInput.setAttribute('aria-invalid', 'true');
          emailDescribed.push(contactErr ? contactErr.id : '');
        }
        setErr(contactErr, d.form_err_contact || 'Please provide phone or email.');
        setErr(emailErr, '');
        valid = false;
      } else {
        setErr(contactErr, '');
        if (phoneInput) {
          phoneInput.classList.remove('is-invalid');
          phoneInput.removeAttribute('aria-invalid');
        }
        if (email && !EMAIL_RE.test(email)) {
          if (emailInput) {
            emailInput.classList.add('is-invalid');
            emailInput.setAttribute('aria-invalid', 'true');
            emailDescribed.push(emailErr ? emailErr.id : '');
          }
          setErr(emailErr, d.form_err_email || 'Invalid email format.');
          valid = false;
        } else {
          if (emailInput) {
            emailInput.classList.remove('is-invalid');
            emailInput.removeAttribute('aria-invalid');
          }
          setErr(emailErr, '');
        }
      }

      _setDescribedBy(phoneInput, phoneDescribed);
      _setDescribedBy(emailInput, emailDescribed);
      return valid;
    }

    function syncInvalidOnInput(field) {
      if (!field) return;
      field.addEventListener('input', function () {
        hideToast(errToast);
        if (field === nameInput && nameInput.classList.contains('is-invalid')) {
          validateName();
        } else if (
          (field === phoneInput || field === emailInput) &&
          ((phoneInput && phoneInput.classList.contains('is-invalid')) ||
            (emailInput && emailInput.classList.contains('is-invalid')))
        ) {
          validateContact();
        }
      });
    }

    syncInvalidOnInput(nameInput);
    syncInvalidOnInput(phoneInput);
    syncInvalidOnInput(emailInput);

    if (nameInput) {
      nameInput.addEventListener('blur', function () {
        if (nameInput.value.trim()) validateName();
      });
    }
    if (emailInput) {
      emailInput.addEventListener('blur', function () {
        if (emailInput.value.trim() || (phoneInput && phoneInput.value.trim())) {
          validateContact();
        }
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener('blur', function () {
        if (phoneInput.value.trim() || (emailInput && emailInput.value.trim())) {
          validateContact();
        }
      });
    }

    function handleSubmit(e) {
      e.preventDefault();
      if (isSubmitting) return;

      hideToast(okToast);
      hideToast(errToast);

      var nameOk = validateName();
      var contactOk = validateContact();
      if (!nameOk || !contactOk) {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid && typeof firstInvalid.focus === 'function') {
          firstInvalid.focus();
        }
        return;
      }

      var d = getDict();
      var rawPlan = planSelect ? planSelect.value : '';
      var meta = typeof opts.resolvePlan === 'function' ? opts.resolvePlan(rawPlan) : {
        project: 'GENERAL',
        plan_code: rawPlan || 'HUDU_ALL',
        billing_cycle: null
      };

      var phoneVal = phoneInput ? phoneInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';
      var normalizedEmail = emailVal ? emailVal.toLowerCase() : '';
      var notesVal = notesInput ? notesInput.value.trim() : '';
      var hpVal = hpInput ? hpInput.value.trim() : '';
      var selectedPlanLabel =
        planSelect && planSelect.options && planSelect.selectedIndex >= 0 && planSelect.options[planSelect.selectedIndex]
          ? String(planSelect.options[planSelect.selectedIndex].textContent || '').trim()
          : '';
      var contactParts = [];
      if (phoneVal) contactParts.push(phoneVal);
      if (normalizedEmail) contactParts.push(normalizedEmail);
      var contactLabel = contactParts.join(' · ');

      var payload = {
        project: meta.project,
        full_name: nameInput ? nameInput.value.trim() : '',
        phone: phoneVal || null,
        email: normalizedEmail || null,
        plan_code: meta.plan_code,
        billing_cycle: meta.billing_cycle !== undefined ? meta.billing_cycle : null,
        notes: notesVal || null,
        lang: getLang(),
        source_page: window.location.pathname || '/',
        utm: _readUtm(),
        website: hpVal
      };

      isSubmitting = true;
      var savedLabel = submitBtn ? submitBtn.textContent : defaultBtnText;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.textContent = d.form_sending || savedLabel;
      }

      submitInquiry(payload)
        .then(function (res) {
          if (res && res.ok) {
            var parsePromise =
              typeof res.json === 'function'
                ? res.json().catch(function () { return null; })
                : Promise.resolve(null);
            return parsePromise.then(function (data) {
              var refId = data && data.id ? data.id : null;
              form.reset();
              clearErrors();
              showSuccessPanel({
                refId: refId,
                planLabel: selectedPlanLabel,
                contactLabel: contactLabel
              });
            });
          }
          var status = res ? res.status : 0;
          if (status === 429) {
            showToast(errToast, d.form_err_ratelimit || d.form_err_network || '', true);
          } else {
            showToast(errToast, d.form_err_network || '', true);
          }
        })
        .catch(function () {
          showToast(errToast, d.form_err_network || '', true);
        })
        .finally(function () {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute('aria-busy');
            var latest = getDict();
            submitBtn.textContent = latest.form_submit || latest.form_btn || savedLabel;
          }
        });
    }

    form.addEventListener('submit', handleSubmit);
    return {
      clearErrors: clearErrors,
      resetSubmitted: hideSuccessPanel,
      submit: handleSubmit
    };
  }

  window.HUDULeadClient = {
    endpoint: ENDPOINT,
    submitInquiry: submitInquiry,
    attachForm: attachForm
  };
})();
