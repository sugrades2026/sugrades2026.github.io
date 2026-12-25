/* Graduation cumulative GPA calculator with local draft persistence and locale formatting. */
(() => {
  'use strict';
  const list = document.querySelector('#termRows');
  const score = document.querySelector('#diplomaScore');
  const info = document.querySelector('#diplomaInfo');
  const error = document.querySelector('#termError');
  const clearBtn = document.querySelector('#clearDiploma');
  const draftStatus = document.querySelector('#diplomaDraftStatus');
  if (!list || !score || !info || !error) return;

  const DRAFT_KEY = 'sugrades-diploma-draft-v1';
  let extraCount = 0;
  let termCount = 0;
  let restoring = false;
  let draftLocked = false;
  let draftStatusKey = 'empty';

  const draftCopy = {
    tr: {
      empty: 'Dönem bilgilerin bu tarayıcıda otomatik saklanır.',
      saved: 'Dönem bilgilerin bu cihazda kaydedildi.',
      loaded: 'Bu cihazdaki kayıtlı dönem bilgileri geri yüklendi.',
      cleared: 'Tüm dönem bilgileri temizlendi.',
      unavailable: 'Tarayıcı depolaması kullanılamıyor; bilgiler yalnızca bu oturumda kalır.',
      bad: 'Kayıtlı dönem verisi okunamadı; mevcut kayıt korundu. Sıfırlamak için Tümünü temizle’yi kullan.'
    },
    en: {
      empty: 'Your semester entries are saved automatically in this browser.',
      saved: 'Semester entries saved on this device.',
      loaded: 'Saved semester entries restored from this device.',
      cleared: 'All semester entries cleared.',
      unavailable: 'Browser storage is unavailable; entries stay only for this session.',
      bad: 'Saved semester data could not be read and was preserved. Use Clear all to reset.'
    }
  };

  const isEn = () => document.documentElement.lang === 'en';
  const formatNum = value => value.toLocaleString(isEn() ? 'en-US' : 'tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});

  function setDraftStatus(key = draftStatusKey) {
    draftStatusKey = key;
    if (draftStatus) draftStatus.textContent = draftCopy[isEn() ? 'en' : 'tr'][key] || '';
  }

  function updatePlaceholders() {
    const ph = isEn() ? '0.00' : '0,00';
    list.querySelectorAll('.term-row').forEach(row => {
      const firstInput = row.querySelector('input');
      if (firstInput) firstInput.placeholder = ph;
    });
  }

  function addTerm(year, semester, extra = false) {
    const termId = `diploma-term-${++termCount}`;
    const row = document.createElement('div');
    row.className = 'term-row';
    if (extra) row.dataset.extra = 'true';
    const name = document.createElement('div');
    name.className = 'term-name';
    const heading = document.createElement('strong');
    heading.id = `${termId}-heading`;
    heading.textContent = extra ? 'Ek dönem' : `${year}. yıl`;
    const subtitle = document.createElement('span');
    subtitle.id = `${termId}-subtitle`;
    subtitle.textContent = extra ? String(++extraCount) : semester;
    name.append(heading, subtitle);

    const gpaLabel = document.createElement('label');
    const gpaLabelText = document.createElement('span');
    gpaLabelText.id = `${termId}-gpa-label`;
    gpaLabelText.textContent = 'Dönem GPA';
    gpaLabel.append(gpaLabelText);
    const gpa = document.createElement('input');
    gpa.type = 'text';
    gpa.inputMode = 'decimal';
    gpa.placeholder = isEn() ? '0.00' : '0,00';
    gpa.setAttribute('aria-labelledby', `${heading.id} ${subtitle.id} ${gpaLabelText.id}`);
    gpaLabel.append(gpa);

    const creditLabel = document.createElement('label');
    const creditLabelText = document.createElement('span');
    creditLabelText.id = `${termId}-credit-label`;
    creditLabelText.textContent = 'GPA kredisi';
    creditLabel.append(creditLabelText);
    const credit = document.createElement('input');
    credit.type = 'text';
    credit.inputMode = 'decimal';
    credit.placeholder = '0';
    credit.setAttribute('aria-labelledby', `${heading.id} ${subtitle.id} ${creditLabelText.id}`);
    creditLabel.append(credit);

    row.append(name, gpaLabel, creditLabel);
    if (extra) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove';
      remove.setAttribute('aria-label', 'Ek dönemi sil');
      remove.textContent = '×';
      remove.addEventListener('click', () => { row.remove(); calculate(); });
      row.append(remove);
    } else {
      const spacer = document.createElement('span');
      spacer.className = 'spacer';
      row.append(spacer);
    }
    gpa.addEventListener('input', calculate);
    credit.addEventListener('input', calculate);
    list.append(row);
    return row;
  }

  function parse(value) {
    const v = value.trim().replace(',', '.');
    return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) ? Number(v) : NaN;
  }

  function saveDraft() {
    if (restoring || draftLocked) return;
    const rows = [...list.querySelectorAll('.term-row')];
    const standard = rows.slice(0, 8).map(r => {
      const [g, c] = r.querySelectorAll('input');
      return [g.value, c.value];
    });
    const extras = rows.slice(8).map(r => {
      const [g, c] = r.querySelectorAll('input');
      return [g.value, c.value];
    });
    const hasAny = standard.some(([g, c]) => g || c) || extras.length > 0;
    try {
      if (!hasAny) {
        localStorage.removeItem(DRAFT_KEY);
        setDraftStatus('empty');
        return;
      }
      if (extras.length <= 20) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({v: 1, standard, extras}));
        setDraftStatus('saved');
      }
    } catch (_) {
      setDraftStatus('unavailable');
    }
  }

  function calculate() {
    let weighted = 0, credits = 0, invalid = false;
    for (const row of list.querySelectorAll('.term-row')) {
      const [gpa, credit] = row.querySelectorAll('input');
      const gv = gpa.value.trim(), cv = credit.value.trim();
      const untouched = !gv && !cv;
      const g = parse(gv), c = parse(cv);
      const bad = !untouched && (!gv || !cv || !Number.isFinite(g) || g < 0 || g > 4 || !Number.isFinite(c) || c <= 0);
      gpa.setAttribute('aria-invalid', String(bad));
      credit.setAttribute('aria-invalid', String(bad));
      if (bad) { invalid = true; continue; }
      if (!untouched) { weighted += g * c; credits += c; }
    }
    window.suDiplomaHasInvalid = invalid;
    error.textContent = invalid ? 'Dolu satırlarda GPA 0–4 arasında ve kredi sıfırdan büyük olmalı; iki alanı da doldur.' : '';
    const display = !invalid && credits > 0 ? formatNum(weighted / credits) : '—';
    score.textContent = display;
    score.classList.toggle('is-empty', display === '—');
    info.textContent = !invalid && credits > 0 ? 'Girilen dönemlerin kredi ağırlıklı tahmini' : 'Hesaplamak için dönem bilgilerini gir.';
    saveDraft();
    window.dispatchEvent(new CustomEvent('su:diploma-updated', {detail: {invalid, credits}}));
  }

  function buildStandardRows() {
    extraCount = 0;
    list.replaceChildren();
    for (let year = 1; year <= 4; year++) {
      addTerm(year, 'Güz dönemi');
      addTerm(year, 'Bahar dönemi');
    }
  }

  function restoreDraft() {
    restoring = true;
    buildStandardRows();
    let raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (_) { setDraftStatus('unavailable'); }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const pairOk = p => Array.isArray(p) && p.length === 2 && typeof p[0] === 'string' && p[0].length <= 16 && typeof p[1] === 'string' && p[1].length <= 16;
        if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.standard) || parsed.standard.length !== 8 || !parsed.standard.every(pairOk) || !Array.isArray(parsed.extras) || parsed.extras.length > 20 || !parsed.extras.every(pairOk)) {
          throw new Error('invalid');
        }
        const rows = list.querySelectorAll('.term-row');
        parsed.standard.forEach(([g, c], i) => {
          const inputs = rows[i].querySelectorAll('input');
          inputs[0].value = g;
          inputs[1].value = c;
        });
        parsed.extras.forEach(([g, c]) => {
          const row = addTerm(null, null, true);
          const inputs = row.querySelectorAll('input');
          inputs[0].value = g;
          inputs[1].value = c;
        });
        restoring = false;
        calculate();
        setDraftStatus('loaded');
        return;
      } catch (_) {
        draftLocked = true;
        setDraftStatus('bad');
      }
    }
    restoring = false;
    calculate();
    if (!draftLocked && draftStatusKey !== 'unavailable') setDraftStatus('empty');
  }

  document.querySelector('#addTerm').addEventListener('click', () => {
    const row = addTerm(null, null, true);
    if (typeof window.suTranslationRefresh === 'function') window.suTranslationRefresh();
    row.querySelector('input').focus();
    saveDraft();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      const msg = isEn()
        ? 'Clear all entered semesters and remove the saved draft on this device?'
        : 'Girilen tüm dönemler ve bu cihazdaki kayıtlı mezuniyet taslağı temizlensin mi?';
      if (!window.confirm(msg)) return;
      restoring = true;
      draftLocked = false;
      buildStandardRows();
      try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
      restoring = false;
      if (typeof window.suTranslationRefresh === 'function') window.suTranslationRefresh();
      calculate();
      setDraftStatus('cleared');
    });
  }

  window.addEventListener('su:langchange', () => {
    updatePlaceholders();
    setDraftStatus();
    calculate();
  });

  restoreDraft();
})();
