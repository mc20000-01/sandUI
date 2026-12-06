(function () {
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function fillYears() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll('[data-orbit-year]').forEach(function (node) {
      node.textContent = year;
    });
  }

  function initSwitches() {
    document.querySelectorAll('[data-orbit-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.classList.toggle('on');
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    });
  }

  function initStatusHelpers() {
    var status = document.getElementById('loginStatus');
    if (!status) return null;
    status.classList.add('text-xs', 'rounded-lg', 'border', 'px-3', 'py-2');

    return function setStatus(message, tone) {
      if (!message) {
        status.textContent = '';
        status.classList.add('hidden');
        return;
      }
      var tones = {
        error: { color: '#efbcd5', border: 'rgba(194,40,135,0.45)', background: 'rgba(194,40,135,0.12)' },
        success: { color: '#bcefd5', border: 'rgba(188,239,213,0.45)', background: 'rgba(188,239,213,0.12)' },
        info: { color: '#bcd5ef', border: 'rgba(188,213,239,0.4)', background: 'rgba(188,213,239,0.1)' }
      };
      var style = tones[tone] || tones.info;
      status.style.color = style.color;
      status.style.borderColor = style.border;
      status.style.backgroundColor = style.background;
      status.textContent = message;
      status.classList.remove('hidden');
    };
  }

  function initVault() {
    var form = document.getElementById('orbitLoginForm');
    if (!form) return;
    var email = document.getElementById('loginEmail');
    var password = document.getElementById('loginPassword');
    var submit = document.getElementById('loginSubmit');
    var label = document.getElementById('loginLabel');
    var spinner = document.getElementById('loginSpinner');
    var toggle = document.getElementById('togglePassword');
    var setStatus = initStatusHelpers();
    var busy = false;

    function markInvalid(input, invalid) {
      if (!input) return;
      input.classList.toggle('is-invalid', invalid);
      input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    }

    if (toggle && password) {
      toggle.addEventListener('click', function () {
        var show = password.type === 'password';
        password.type = show ? 'text' : 'password';
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        toggle.innerHTML = '<i data-lucide="' + (show ? 'eye-off' : 'eye') + '" class="w-4 h-4"></i>';
        refreshIcons();
        password.focus({ preventScroll: true });
      });
    }

    [email, password].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        markInvalid(input, false);
        if (setStatus) setStatus('', 'info');
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (busy) return;

      var emailValue = email ? email.value.trim() : '';
      var passwordValue = password ? password.value : '';
      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
      var passwordValid = passwordValue.length >= 8;

      markInvalid(email, !emailValid);
      markInvalid(password, !passwordValid);

      if (!emailValid || !passwordValid) {
        if (setStatus) {
          setStatus(
            !emailValid && !passwordValid
              ? 'Enter a valid email and a password of at least 8 characters.'
              : !emailValid
                ? 'That email address does not look right.'
                : 'Your password needs at least 8 characters.',
            'error'
          );
        }
        (!emailValid ? email : password).focus({ preventScroll: true });
        return;
      }

      busy = true;
      submit.disabled = true;
      if (spinner) spinner.classList.remove('hidden');
      if (label) label.textContent = 'Signing in\u2026';
      if (setStatus) setStatus('Checking your orbit\u2026', 'info');

      window.setTimeout(function () {
        busy = false;
        submit.disabled = false;
        if (spinner) spinner.classList.add('hidden');
        if (label) label.textContent = 'Sign in to Orbit';
        if (setStatus) setStatus('Signed in. Welcome back to Orbit.', 'success');
        if (window.showToast) window.showToast('Signed in to Orbit', 'mint');
        window.setTimeout(function () {
          window.location.href = 'orbit.html?welcome=1';
        }, 900);
      }, 900);
    });
  }

  function initPlaceholders() {
    document.querySelectorAll('[data-orbit-forgot]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        if (window.showToast) window.showToast('Password reset is not connected in this demo.', 'butter');
      });
    });

    document.querySelectorAll('[data-orbit-passkey]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.showToast) window.showToast('Passkey sign-in is not wired up yet.', 'sky');
      });
    });
  }

  function initWelcome() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('welcome') === '1' && window.showToast) {
      window.showToast('Welcome back to Orbit', 'mint');
    }
  }

  function boot() {
    refreshIcons();
    fillYears();
    initSwitches();
    initVault();
    initPlaceholders();
    initWelcome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
