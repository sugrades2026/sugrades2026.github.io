/* Session overview and explicit, preview-first course/transcript import. Data stays in the browser. */
(() => {
  'use strict';

  const GRADE_RE = /^(A[-−]?|B[+\-−]?|C[+\-−]?|D\+?|F|NA-IN|NA-OUT|NA|P|S|U|T|W)$/i;

  function normalizeGrade(raw) {
    let g = String(raw || '').trim().toUpperCase().replace('-', '−');
    if (g === 'NA−IN' || g === 'NA') return 'NA';
    if (g === 'NA−OUT') return 'NA_OUT';
    if (['P', 'S', 'U', 'T', 'W'].includes(g)) return 'P / S / U / T / W';
    return g;
  }

  function parseCreditToken(raw) {
    const s = String(raw || '').trim().replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(s)) return null;
    const n = Number(s);
    if (!Number.isFinite(n) || n < 0 || n > 30) return null;
    return String(Number(n.toFixed(2)));
  }

  /* Parses both simple "CODE, CREDIT, GRADE" / "CODE; 3,5; B+" lines and
     multi-column tab-separated Sabancı SUIS/BannerWeb transcript rows. */
  function parseCourseList(rawText) {
    const lines = String(rawText || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (!lines.length) return {ok: false, reason: 'empty', entries: [], badLines: []};
    if (lines.length > 200) return {ok: false, reason: 'tooMany', entries: [], badLines: []};

    const entries = [];
    const badLines = [];

    lines.forEach((line, idx) => {
      // Skip common SUIS / BannerWeb section headers & summary lines when pasting a transcript block.
      if (/^(term|dönem|subject|course|ders|sub total|term totals|cumulative|genel toplam|gpa|earned|attempted|standing|academic|fall\s+\d{4}|spring\s+\d{4}|summer\s+\d{4}|güz\s+\d{4}|bahar\s+\d{4}|yaz\s+\d{4})\b/i.test(line) && !/^[A-Za-z]{2,8}\s*\d{3,8}[A-Za-z]?\s*[,;\t]/.test(line)) {
        return;
      }

      // Pattern 1: Semicolon or Tab separated with 3 fields (supports Turkish comma decimals like 3,5)
      const semiTab = line.match(/^\s*([A-Za-z]{2,8})\s*(\d{3,8}[A-Za-z]?)\s*[;\t]\s*(\d+(?:[.,]\d+)?)\s*[;\t]\s*(A[-−]?|B[+\-−]?|C[+\-−]?|D\+?|F|NA-IN|NA-OUT|NA|P|S|U|T|W)\s*$/i);
      if (semiTab) {
        const credit = parseCreditToken(semiTab[3]);
        if (credit !== null) {
          entries.push({code: semiTab[1].toUpperCase() + ' ' + semiTab[2].toUpperCase(), credit, grade: normalizeGrade(semiTab[4])});
          return;
        }
      }

      // Pattern 2: Comma separated ("CS 201, 3, B+" or "CS 201, 3.5, B+")
      const comma = line.match(/^\s*([A-Za-z]{2,8})\s*(\d{3,8}[A-Za-z]?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(A[-−]?|B[+\-−]?|C[+\-−]?|D\+?|F|NA-IN|NA-OUT|NA|P|S|U|T|W)\s*$/i);
      if (comma) {
        const credit = parseCreditToken(comma[3]);
        if (credit !== null) {
          entries.push({code: comma[1].toUpperCase() + ' ' + comma[2].toUpperCase(), credit, grade: normalizeGrade(comma[4])});
          return;
        }
      }

      // Pattern 3: SUIS / BannerWeb tab-separated transcript rows (4+ columns: e.g., Subject \t Number \t Title \t Grade \t Credits ... OR Code \t Title \t Credits \t Grade)
      if (line.includes('\t')) {
        const cols = line.split('\t').map(c => c.trim()).filter(Boolean);
        let code = null;
        let startCol = 0;
        if (cols.length >= 3 && /^[A-Za-z]{2,8}\s*\d{3,8}[A-Za-z]?$/.test(cols[0])) {
          const m = cols[0].match(/^([A-Za-z]{2,8})\s*(\d{3,8}[A-Za-z]?)$/);
          code = m[1].toUpperCase() + ' ' + m[2].toUpperCase();
          startCol = 1;
        } else if (cols.length >= 4 && /^[A-Za-z]{2,8}$/.test(cols[0]) && /^\d{3,8}[A-Za-z]?$/.test(cols[1])) {
          code = cols[0].toUpperCase() + ' ' + cols[1].toUpperCase();
          startCol = 2;
        }
        if (code) {
          const tail = cols.slice(startCol);
          const gradeCol = tail.find(c => GRADE_RE.test(c));
          const creditCol = tail.find(c => {
            const p = parseCreditToken(c);
            return p !== null && Number(p) <= 12;
          });
          if (gradeCol && creditCol !== undefined) {
            entries.push({code, credit: parseCreditToken(creditCol), grade: normalizeGrade(gradeCol)});
            return;
          }
        }
      }

      badLines.push(String(idx + 1));
    });

    if (entries.length > 100) return {ok: false, reason: 'tooMany', entries: [], badLines: []};
    if (badLines.length) return {ok: false, reason: 'bad', entries: [], badLines};
    if (!entries.length) return {ok: false, reason: 'empty', entries: [], badLines: []};
    return {ok: true, reason: 'ok', entries, badLines: []};
  }

  if (typeof window !== 'undefined') window.suParseCourseList = parseCourseList;
  if (typeof document === 'undefined') return;

  const byId = id => document.getElementById(id);
  const gpa = byId('gpaScore'), diploma = byId('diplomaScore');
  if (!gpa || !diploma || !byId('rows')) return;

  const refresh = () => {
    byId('dashboard-gpa').textContent = gpa.textContent;
    byId('dashboard-diploma').textContent = diploma.textContent;
    const en = document.documentElement.lang === 'en';
    byId('dashboard-gpa-info').textContent = gpa.textContent === '—' ? (en ? 'Not calculated yet' : 'Henüz hesaplanmadı') : byId('gpaInfo').textContent;
  };
  const observer = new MutationObserver(refresh);
  [gpa, diploma, byId('gpaInfo')].forEach(node => observer.observe(node, {subtree: true, childList: true, characterData: true}));
  window.addEventListener('su:langchange', refresh);
  refresh();

  const panel = document.createElement('details');
  panel.className = 'paste-panel';
  panel.setAttribute('data-no-translate', 'true');
  const summary = document.createElement('summary'), hint = document.createElement('p'), label = document.createElement('label');
  const input = document.createElement('textarea');
  input.id = 'coursePaste'; input.maxLength = 20000; input.spellcheck = false; label.htmlFor = input.id;
  const actions = document.createElement('div'); actions.className = 'paste-actions';
  const preview = document.createElement('button'), apply = document.createElement('button');
  [preview, apply].forEach(b => { b.type = 'button'; b.className = 'picker-button'; });
  apply.disabled = true;
  const result = document.createElement('p');
  result.className = 'paste-preview'; result.setAttribute('role', 'status'); result.setAttribute('aria-live', 'polite');
  actions.append(preview, apply);
  panel.append(summary, hint, label, input, actions, result);
  byId('rows').after(panel);

  let parsed = [], status = null;
  const words = {
    title: ['Ders listesi veya SUIS transkripti yapıştır', 'Paste a course list or SUIS transcript'],
    hint: ['Her satıra KOD, KREDİ, HARF yazabilir (ör. CS 201, 3, B+ veya CS 204; 3,5; A) ya da SUIS tablo satırlarını sekme (Tab) ile yapıştırabilirsin. Bilgiler cihazından gönderilmez; eklemeden önce önizle.', 'Enter CODE, CREDIT, GRADE per line (e.g. CS 201, 3, B+ or CS 204; 3,5; A) or paste tab-separated SUIS transcript rows. Data stays on your device; preview before adding.'],
    label: ['Ders listesi', 'Course list'],
    preview: ['Önizle', 'Preview'],
    apply: ['Dersleri GPA hesabına ekle', 'Add courses to GPA'],
    empty: ['Önizleme için en az bir ders gir.', 'Enter at least one course to preview.'],
    tooMany: ['Tek seferde en fazla 100 ders eklenebilir.', 'You can import up to 100 courses at once.'],
    bad: ['Geçersiz satırlar var. Her satırı KOD, KREDİ, HARF (veya noktalı virgül/sekme ile) biçiminde kontrol et:', 'Some lines are invalid. Check each line uses CODE, CREDIT, GRADE (or semicolon/tab separated):'],
    ok: ['Ders önizlemesi; eklemeden önce kontrol et:', 'Course preview; review before adding:'],
    added: ['Dersler GPA hesabına eklendi. Tekrarlanan derslerin sırasını kontrol et.', 'Courses added to GPA. Check the order of repeated courses.']
  };
  const lang = () => document.documentElement.lang === 'en' ? 1 : 0;
  const text = k => words[k][lang()];
  function localize() {
    summary.textContent = text('title'); hint.textContent = text('hint'); label.textContent = text('label');
    preview.textContent = text('preview'); apply.textContent = text('apply');
    if (status) show(status.key, status.extra);
  }
  function show(key, extra = '') { status = {key, extra}; result.textContent = text(key) + (extra ? '\n' + extra : ''); }
  window.addEventListener('su:langchange', localize);
  localize();

  input.addEventListener('input', () => { parsed = []; apply.disabled = true; status = null; result.textContent = ''; });
  preview.addEventListener('click', () => {
    parsed = []; apply.disabled = true;
    const outcome = parseCourseList(input.value);
    if (!outcome.ok) {
      if (outcome.reason === 'tooMany') show('tooMany');
      else if (outcome.reason === 'bad') show('bad', outcome.badLines.join(', '));
      else show('empty');
      return;
    }
    parsed = outcome.entries;
    const gradeNames = document.documentElement.lang === 'en'
      ? {NA: 'NA · counts in GPA', NA_OUT: 'NA · excluded from GPA'}
      : {NA: 'NA · GPA içi', NA_OUT: 'NA · GPA dışı'};
    show('ok', parsed.map(x => `${x.code} · ${x.credit} · ${gradeNames[x.grade] || x.grade}`).join('\n'));
    apply.disabled = false;
  });
  apply.addEventListener('click', () => {
    if (!parsed.length) return;
    for (const entry of parsed) {
      byId('add').click();
      const row = byId('rows').lastElementChild;
      const fields = row.querySelectorAll('input');
      fields[0].value = entry.code; fields[0].dispatchEvent(new Event('input', {bubbles: true}));
      fields[1].value = entry.credit; fields[1].dispatchEvent(new Event('input', {bubbles: true}));
      const grade = row.querySelector('select');
      grade.value = entry.grade;
      grade.dispatchEvent(new Event('change', {bubbles: true}));
      grade.dispatchEvent(new Event('input', {bubbles: true}));
    }
    parsed = []; apply.disabled = true; input.value = ''; show('added');
  });
})();
