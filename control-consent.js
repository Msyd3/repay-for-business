(function () {
  'use strict';

  var control = window.RePayControl;
  if (!control || typeof control.openPreferences === 'function') return;
  var project = (window.REPAY_CONTROL_CONFIG || {}).project ||
    document.querySelector('script[data-project]')?.dataset.project;
  if (!project) return;
  var prefix = 'rc:' + project + ':';
  var el, languageObserver;

  function read(key) {
    try { return localStorage.getItem(prefix + key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(prefix + key, value); } catch {}
  }
  function clear(key) {
    try { localStorage.removeItem(prefix + key); } catch {}
  }
  function privacySignal() {
    return navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  }
  function hide() {
    if (languageObserver) languageObserver.disconnect();
    languageObserver = null;
    if (el) el.remove();
    el = null;
  }
  function choose(accepted) {
    if (accepted && !privacySignal()) {
      clear('declined');
      control.grantConsent();
    } else {
      control.revokeConsent();
      write('declined', 'yes');
    }
    hide();
  }
  function mount() {
    if (el || privacySignal()) return;
    el = document.createElement('div');
    el.className = 'rc-consent';
    el.setAttribute('role', 'region');
    var copy = document.createElement('div');
    copy.className = 'rc-consent-copy';
    var title = document.createElement('strong');
    title.className = 'rc-consent-title';
    title.id = 'rc-consent-title';
    var description = document.createElement('p');
    description.id = 'rc-consent-description';
    copy.append(title, description);
    el.setAttribute('aria-labelledby', title.id);
    el.setAttribute('aria-describedby', description.id);
    var actions = document.createElement('div');
    actions.className = 'rc-consent-actions';
    var accept = document.createElement('button');
    accept.type = 'button';
    accept.onclick = function () { choose(true); };
    var decline = document.createElement('button');
    decline.type = 'button';
    decline.onclick = function () { choose(false); };
    actions.append(accept, decline);
    el.append(copy, actions);

    function translate() {
      var isArabic = /^ar(?:-|$)/i.test(document.documentElement.lang);
      el.lang = isArabic ? 'ar' : 'en';
      el.dir = isArabic ? 'rtl' : 'ltr';
      title.textContent = isArabic ? 'ملفات تعريف الارتباط' : 'Cookies';
      description.textContent = isArabic
        ? 'نستخدم ملفات تعريف الارتباط وقياس الاستخدام الاختياري لتحسين تجربتك. يمكنك استخدام الموقع دون الموافقة.'
        : 'We use cookies and optional analytics to improve your experience. You can use the website without accepting.';
      accept.textContent = isArabic ? 'قبول' : 'Accept';
      decline.textContent = isArabic ? 'رفض' : 'Reject';
    }
    translate();
    document.body.appendChild(el);
    languageObserver = new MutationObserver(translate);
    languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  function init() {
    if (privacySignal() || read('declined') === 'yes') {
      control.revokeConsent();
      return;
    }
    if (read('consent') !== 'yes') mount();
  }
  control.openPreferences = function () {
    control.revokeConsent();
    clear('declined');
    if (document.body) mount();
  };
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
