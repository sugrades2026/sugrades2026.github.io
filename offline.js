/* Register the offline shell and let visitors opt in to an available update. */
(() => {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  let updateRegistration = null, reloadRequested = false, dismissedWorker = null;
  const banner = document.createElement('section');
  banner.className = 'offline-update';
  banner.hidden = true;
  banner.setAttribute('role', 'region');
  banner.setAttribute('data-no-translate', 'true');
  const label = document.createElement('span');
  label.className = 'offline-update-message';
  label.setAttribute('role', 'status');
  const actions = document.createElement('div');
  actions.className = 'offline-update-actions';
  const button = document.createElement('button');
  button.type = 'button';
  const later = document.createElement('button');
  later.type = 'button';
  actions.append(button, later);
  banner.append(label, actions);
  const main = document.querySelector('main');
  if (main && main.parentNode === document.body) document.body.insertBefore(banner, main);
  else document.body.append(banner);
  let lastLanguage = null;
  function updateText() {
    const lang = document.documentElement.lang;
    if (lang === lastLanguage) return;
    lastLanguage = lang;
    const en = lang === 'en';
    banner.setAttribute('aria-label', en ? 'Update notification' : 'Güncelleme bildirimi');
    label.textContent = en ? 'An updated version is available. Save your work before updating.' : 'Yeni bir sürüm hazır. Güncellemeden önce notlarını kaydet.';
    button.textContent = en ? 'Update' : 'Güncelle';
    later.textContent = en ? 'Later' : 'Daha sonra';
  }
  window.addEventListener('su:langchange', updateText);
  updateText();
  button.addEventListener('click', () => {
    if (updateRegistration && updateRegistration.waiting) {
      reloadRequested = true;
      updateRegistration.waiting.postMessage({type: 'SKIP_WAITING'});
      button.disabled = true;
      later.disabled = true;
    }
  });
  later.addEventListener('click', () => {
    dismissedWorker = updateRegistration && updateRegistration.waiting;
    const hadFocus = document.activeElement === later;
    banner.hidden = true;
    if (hadFocus && main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      main.focus({preventScroll: true});
    }
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloadRequested) window.location.reload(); });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', {scope: './'}).then(reg => {
      updateRegistration = reg;
      const show = () => { if (reg.waiting && navigator.serviceWorker.controller && reg.waiting !== dismissedWorker) banner.hidden = false; };
      show();
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => { if (installing.state === 'installed') show(); });
      });
    }).catch(() => { /* The calculator still works without offline support. */ });
  });
})();
