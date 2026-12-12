/* Research invitation. The response URL is supplied by the form owner. */
(() => {
  'use strict';
  const dialog = document.querySelector('#research-promo');
  const link = document.querySelector('#research-promo-link');
  const closeButton = document.querySelector('#research-promo-close');
  if (!dialog || !link || !closeButton) return;
  const key = 'sugrades.research-promo.closed.v1';
  const text = {
    tr: {kicker:'ÖĞRENCİ ARAŞTIRMASI', title:'Araştırma Projesine Katkıda Bulun!', description:'Üretken yapay zekâ ve öğrenme üzerine öğrenci araştırmasına katıl.', action:'Anketi incele', close:'Kapat', link:'Araştırma anketini yeni sekmede aç'},
    en: {kicker:'STUDENT RESEARCH', title:'Contribute to a Research Project!', description:'Take part in student research on generative AI and learning.', action:'View the survey', close:'Close', link:'Open the research survey in a new tab'}
  };
  const updateLanguage = () => {
    const copy = text[document.documentElement.lang === 'en' ? 'en' : 'tr'];
    dialog.querySelector('.research-promo-kicker').textContent = copy.kicker;
    dialog.querySelector('.research-promo-title').textContent = copy.title;
    dialog.querySelector('.research-promo-description').textContent = copy.description;
    dialog.querySelector('.research-promo-action-text').textContent = copy.action;
    closeButton.setAttribute('aria-label', copy.close);
    link.setAttribute('aria-label', copy.link);
  };
  const remember = () => { try { sessionStorage.setItem(key, '1'); } catch (_) {} };
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', remember);
  link.addEventListener('click', () => { remember(); dialog.close(); });
  new MutationObserver(updateLanguage).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  updateLanguage();
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(key) === '1'; } catch (_) {}
  if (!dismissed && typeof dialog.showModal === 'function') {
    dialog.showModal();
    closeButton.focus();
  }
})();
