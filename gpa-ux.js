/* Small-screen GPA guidance and a smart dismissible live result bar (auto-hides when result card is visible). */
(() => {
  'use strict';
  const page = document.querySelector('#gpa');
  const section = page?.querySelector('section.card');
  const explanation = section?.querySelector('p.muted');
  const result = page?.querySelector('aside.result');
  const score = document.querySelector('#gpaScore');
  if (!page || !section || !explanation || !result || !score) return;

  const intro = document.createElement('p');
  intro.className = 'gpa-quick-intro';
  intro.setAttribute('data-no-translate', 'true');
  const details = document.createElement('details');
  details.className = 'gpa-rules';
  const summary = document.createElement('summary');
  summary.setAttribute('data-no-translate', 'true');
  details.append(summary);
  explanation.before(intro, details);
  details.append(explanation);

  const restore = document.createElement('button');
  restore.type = 'button';
  restore.className = 'gpa-summary-restore';
  restore.setAttribute('data-no-translate', 'true');
  restore.hidden = true;
  section.insertBefore(restore, section.querySelector('.gpa-head'));

  const bar = document.createElement('aside');
  bar.className = 'gpa-mobile-summary';
  bar.setAttribute('data-no-translate', 'true');
  bar.hidden = true;
  const label = document.createElement('span');
  const value = document.createElement('strong');
  const show = document.createElement('button');
  show.type = 'button';
  show.className = 'gpa-mobile-summary-link';
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'gpa-mobile-summary-dismiss';
  dismiss.textContent = '×';
  const summaryText = document.createElement('div');
  summaryText.className = 'gpa-mobile-summary-value';
  summaryText.append(label, value);
  bar.append(summaryText, show, dismiss);
  page.append(bar);

  let dismissed = false;
  const setText = (element, text) => { if (element.textContent !== text) element.textContent = text; };
  let helpCounter = 0;
  function updateGradeHelp() {
    const en = document.documentElement.lang === 'en';
    page.querySelectorAll('#rows .gpa-grade select').forEach(select => {
      let help = select.parentElement.querySelector('.gpa-grade-help');
      if (!help) {
        help = document.createElement('small');
        help.className = 'gpa-grade-help';
        help.setAttribute('data-no-translate', 'true');
        help.id = 'gpa-grade-help-' + (++helpCounter);
        help.hidden = true;
        select.after(help);
        const describedBy = select.getAttribute('aria-describedby');
        select.setAttribute('aria-describedby', [describedBy, help.id].filter(Boolean).join(' '));
      }
      const special = select.value;
      const copy = special === 'NA' ? (en ? 'NA counts as 0 in GPA.' : 'NA, GPA hesabına 0 olarak katılır.') :
        special === 'NA_OUT' ? (en ? 'NA is excluded from GPA.' : 'NA, GPA hesabına katılmaz.') :
        special === 'P / S / U / T / W' ? (en ? 'This grade is excluded from GPA.' : 'Bu not GPA hesabına katılmaz.') : '';
      setText(help, copy);
      help.hidden = !copy;
    });
  }
  function updateCopy() {
    const en = document.documentElement.lang === 'en';
    setText(intro, en ? 'Choose a course, then enter its credits and letter grade.' : 'Dersini seç, ardından kredisini ve harf notunu gir.');
    setText(summary, en ? 'How is GPA calculated?' : 'GPA nasıl hesaplanır?');
    setText(label, en ? 'Current GPA' : 'Güncel GPA');
    setText(show, en ? 'View result' : 'Sonucu gör');
    setText(restore, en ? 'Show GPA summary' : 'GPA özetini göster');
    dismiss.setAttribute('aria-label', en ? 'Hide GPA summary' : 'GPA özetini gizle');
    updateGradeHelp();
  }
  function updateScore() {
    const current = score.textContent.trim();
    setText(value, current);
    const hasResult = current !== '' && current !== '—';
    bar.hidden = dismissed || !hasResult;
    restore.hidden = !dismissed || !hasResult;
    page.classList.toggle('gpa-has-summary', hasResult && !dismissed);
  }
  dismiss.addEventListener('click', () => { dismissed = true; updateScore(); restore.focus(); });
  restore.addEventListener('click', () => { dismissed = false; updateScore(); dismiss.focus(); });
  show.addEventListener('click', () => {
    result.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    result.setAttribute('tabindex', '-1');
    result.focus({preventScroll: true});
  });

  if (typeof IntersectionObserver === 'function') {
    const resultObserver = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      page.classList.toggle('gpa-result-visible', visible);
    }, {threshold: 0.15});
    resultObserver.observe(result);
  }

  document.addEventListener('focusin', event => {
    if (page.contains(event.target) && event.target.matches('input, textarea, select')) page.classList.add('gpa-editing');
  });
  document.addEventListener('focusout', event => {
    if (page.contains(event.target) && event.target.matches('input, textarea, select')) page.classList.remove('gpa-editing');
  });
  const rows = document.querySelector('#rows');
  if (rows) {
    rows.addEventListener('change', event => { if (event.target.matches('.gpa-grade select')) updateGradeHelp(); });
    new MutationObserver(updateGradeHelp).observe(rows, {childList: true, subtree: true});
  }
  new MutationObserver(updateScore).observe(score, {childList: true, characterData: true, subtree: true});
  window.addEventListener('su:langchange', updateCopy);
  updateCopy();
  updateScore();
})();
