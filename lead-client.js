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

  function attachForm(opts) {
    opts = opts || {};
    var form = document.getElementById(opts.formId || 'consultationForm');
    if (!form) return;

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
    var toastTimer = null;
    var errToastTimer = null;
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

    function showToast(el, message, isError) {
      if (!el) return;
      if (message) el.textContent = message;
      el.style.display = 'block';
      el.classList.add('is-visible');
      if (isError) {
        if (errToastTimer) clearTimeout(errToastTimer);
        errToastTimer = setTimeout(function () {
          hideToast(el);
        }, 7000);
      } else {
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          hideToast(el);
        }, 6000);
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
      var notesVal = notesInput ? notesInput.value.trim() : '';
      var hpVal = hpInput ? hpInput.value.trim() : '';

      var payload = {
        project: meta.project,
        full_name: nameInput ? nameInput.value.trim() : '',
        phone: phoneVal || null,
        email: emailVal ? emailVal.toLowerCase() : null,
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
            showToast(okToast, d.form_toast || d.form_success || '', false);
            form.reset();
            clearErrors();
            return;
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
      submit: handleSubmit
    };
  }

  window.HUDULeadClient = {
    endpoint: ENDPOINT,
    submitInquiry: submitInquiry,
    attachForm: attachForm
  };
})();
