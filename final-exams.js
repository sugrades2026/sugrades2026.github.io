/* Final schedule copied from the university source; lazy-loaded with My Exams, clash detection & .ics export. */
(() => {
  'use strict';

  function examKey(exam) {
    return `${String(exam.code || '').trim().toUpperCase().replace(/\s+/g, ' ')}::${String(exam.section || '0').trim().toUpperCase()}`;
  }
  function toMinutes(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }
  function detectExamClashes(selectedExams) {
    const clashingKeys = new Set();
    const pairs = [];
    for (let i = 0; i < selectedExams.length; i++) {
      for (let j = i + 1; j < selectedExams.length; j++) {
        const a = selectedExams[i], b = selectedExams[j];
        if (!a.date || a.date !== b.date) continue;
        const aStart = toMinutes(a.start), aEnd = toMinutes(a.end);
        const bStart = toMinutes(b.start), bEnd = toMinutes(b.end);
        if (aStart === null || aEnd === null || bStart === null || bEnd === null) continue;
        if (aStart < bEnd && bStart < aEnd) {
          clashingKeys.add(examKey(a));
          clashingKeys.add(examKey(b));
          pairs.push([a, b]);
        }
      }
    }
    return {clashingKeys, pairs};
  }
  function icsEscape(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }
  function buildFinalsIcs(selectedExams) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//su.grades//Final Exam Schedule//TR',
      'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE',
      'TZID:Europe/Istanbul',
      'BEGIN:STANDARD',
      'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0300',
      'TZOFFSETTO:+0300',
      'TZNAME:TRT',
      'END:STANDARD',
      'END:VTIMEZONE'
    ];
    selectedExams.forEach((exam, idx) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(exam.date || ''))) return;
      const d = exam.date.replace(/-/g, '');
      const s = String(exam.start || '09:00').replace(':', '') + '00';
      const e = String(exam.end || '11:30').replace(':', '') + '00';
      const summary = `${exam.code}${exam.section ? ' (' + exam.section + ')' : ''} Final${exam.title ? ' — ' + exam.title : ''}`;
      const desc = [exam.instructor ? 'Instructor: ' + exam.instructor : '', exam.faculty ? 'Faculty: ' + exam.faculty : '', 'su.grades snapshot — verify official SUIS schedule before exam.'].filter(Boolean).join('\\n');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${d}-${s}-${idx}@sugrades2026.github.io`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=Europe/Istanbul:${d}T${s}`,
        `DTEND;TZID=Europe/Istanbul:${d}T${e}`,
        `SUMMARY:${icsEscape(summary)}`,
        ...(exam.rooms ? [`LOCATION:${icsEscape(exam.rooms)}`] : []),
        `DESCRIPTION:${icsEscape(desc)}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  if (typeof window !== 'undefined') window.suFinalsHelpers = {examKey, detectExamClashes, buildFinalsIcs};
  if (typeof document === 'undefined') return;

  const root = document.querySelector('#finals-app');
  const page = document.querySelector('#finals');
  if (!root || !page) return;

  const sourceUrl = 'https://suis.sabanciuniv.edu/HbbmInst/P_FINAL_EXAM_SCHEDULE.p_print_shedule';
  const groupKey = 'sugrades.final-exams.groups.v1';
  const mineKey = 'sugrades.final-exams.mine.v1';
  const suggestions = {'IF 100': 'y1s1', 'MATH 101': 'y1s1', 'NS 101': 'y1s1', 'SPS 101': 'y1s1', 'TLL 101': 'y1s1', 'HIST 191': 'y1s1', 'CIP 101N': 'y1s1', 'AL 102': 'y1s2', 'MATH 102': 'y1s2', 'NS 102': 'y1s2', 'SPS 102': 'y1s2', 'TLL 102': 'y1s2', 'HIST 192': 'y1s2'};

  let source = window.SU_FINAL_EXAMS || {};
  let exams = [];
  let dataLoadState = Array.isArray(source.exams) ? 'loaded' : 'idle';
  let assignments = {};
  let mine = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(groupKey) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      Object.entries(saved).forEach(([code, group]) => {
        if (typeof code === 'string' && typeof group === 'string' && (group === '' || /^y[1-4]s[12]$/.test(group))) assignments[code] = group;
      });
    }
  } catch (_) {}
  try {
    const savedMine = JSON.parse(localStorage.getItem(mineKey) || '[]');
    if (Array.isArray(savedMine)) {
      savedMine.slice(0, 40).forEach(k => { if (typeof k === 'string' && k.length <= 60) mine.add(k); });
    }
  } catch (_) {}

  const copy = {
    tr: {
      title: 'Final sınavları', heading: 'Final sınav programı',
      intro: 'Bu listede yalnızca 2026–2027 Güz final programı yer alır. Ders kodu veya adıyla arayarak her şubenin tarihini, saatini ve sınav yerini gör; kendi sınavlarını işaretleyip çakışma kontrolü yap ve takvimine (.ics) aktar.',
      sourceLabel: 'Kaynak: Sabancı Üniversitesi resmî final sınav programı', sourceLink: 'Güncel resmî programı aç ↗',
      warning: 'Program değişebilir', warningBody: 'Buradaki liste kaynağın alındığı tarihteki programdır. Sınavdan önce güncel resmî programı ve kendi şubeni mutlaka kontrol et.',
      search: 'Ders veya öğretim elemanı ara', placeholder: 'Örn. NS 101, MATH 101', clearSearch: 'Aramayı temizle',
      filter: 'Sınıf, dönem veya seçim', all: 'Programdaki tüm sınavlar', mineFilter: 'Sadece seçtiğim sınavlar', none: 'Dönem atanmamış dersler',
      assignment: 'Dersin dönemi', unassign: 'Dönem seç',
      groupNote: 'Birinci sınıf ortak dersleri, örnek programlara göre öneridir. Diğer dersleri kendi programına göre sınıf ve döneme atayabilirsin; seçimin yalnızca bu cihazda saklanır. Aynı dersin tüm şubelerine uygulanır.',
      group: 'Sınıf ve dönemine göre düzenle', section: 'Şube', rooms: 'Sınav yeri', instructor: 'Öğretim elemanı',
      empty: '2026–2027 Güz programında bu seçim için sınav bulunamadı. Ders kodunu veya başka bir filtreyi dene.',
      loading: 'Final sınav programı yükleniyor…',
      previous: 'Önceki', next: 'Sonraki', result: 'sınav kaydı', of: '/', page: 'Sayfa',
      noData: 'Sınav programı şu anda yüklenemedi. Güncel resmî programı kontrol et.',
      banner: 'Finallerinin tarihini bil, daha odaklı çalış!', bannerKicker: 'FİNAL SINAV PROGRAMI', bannerSub: '2026–2027 Güz · Tarih, saat ve salonlar', bannerLink: 'Sınavları gör', bannerAria: 'Final sınav programını aç',
      label: 'Final sınav programı', headingIntro: 'Resmî programdaki tarihleri ve saatleri dersine göre incele.',
      myExam: 'Sınavlarıma ekle', myCount: n => `Seçilen sınav: ${n}`, exportIcs: 'Takvime ekle (.ics indir)', clearMine: 'Seçimi temizle',
      clashWarning: pairs => `Sınav çakışması tespit edildi: ${pairs.map(([a, b]) => `${a.code} (${a.section}) ↔ ${b.code} (${b.section}) · ${a.date} ${a.start}`).join('; ')}`,
      year: (y, s) => `${y}. sınıf ${s}. dönem`
    },
    en: {
      title: 'Final exams', heading: 'Final exam schedule',
      intro: 'This list contains only the Fall 2026–2027 final exam schedule. Search by course code or name, mark your own exams for clash detection, and export them to your calendar (.ics).',
      sourceLabel: 'Source: Sabancı University official final exam schedule', sourceLink: 'Open the current official schedule ↗',
      warning: 'The schedule may change', warningBody: 'This list is a snapshot of the source. Check the latest official schedule and your section before your exam.',
      search: 'Search course or instructor', placeholder: 'e.g. NS 101, MATH 101', clearSearch: 'Clear search',
      filter: 'Year, semester or selection', all: 'All exams in this schedule', mineFilter: 'Only my selected exams', none: 'Courses without a semester',
      assignment: 'Course semester', unassign: 'Choose semester',
      groupNote: 'First-year common courses are suggestions based on sample curricula. Assign other courses to a year and semester based on your own program; choices are stored only on this device and apply to all sections of a course.',
      group: 'Organize by year and semester', section: 'Section', rooms: 'Exam location', instructor: 'Instructor',
      empty: 'No exams match this selection in the Fall 2026–2027 schedule. Try another course code or filter.',
      loading: 'Loading final exam schedule…',
      previous: 'Previous', next: 'Next', result: 'exam entries', of: '/', page: 'Page',
      noData: 'The exam schedule could not be loaded. Please check the current official schedule.',
      banner: 'Know your finals. Focus on what matters!', bannerKicker: 'FINAL EXAM SCHEDULE', bannerSub: 'Fall 2026–2027 · Dates, times and rooms', bannerLink: 'View exams', bannerAria: 'Open the final exam schedule',
      label: 'Final exam schedule', headingIntro: 'Find dates and times for your courses in the official schedule.',
      myExam: 'Add to my exams', myCount: n => `Selected exams: ${n}`, exportIcs: 'Export calendar (.ics)', clearMine: 'Clear selection',
      clashWarning: pairs => `Exam time clash detected: ${pairs.map(([a, b]) => `${a.code} (${a.section}) ↔ ${b.code} (${b.section}) · ${a.date} ${a.start}`).join('; ')}`,
      year: (y, s) => `Year ${y}, semester ${s}`
    }
  };
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'tr';
  const t = () => copy[language()];
  const el = (tag, cls, parent) => { const node = document.createElement(tag); if (cls) node.className = cls; if (parent) parent.append(node); return node; };
  const put = (tag, cls, parent, text) => { const node = el(tag, cls, parent); if (text !== undefined) node.textContent = text; return node; };
  const groupIds = Array.from({length: 8}, (_, i) => `y${Math.floor(i / 2) + 1}s${i % 2 + 1}`);
  const groupLabel = id => { const m = /^y([1-4])s([12])$/.exec(id); return m ? t().year(Number(m[1]), Number(m[2])) : t().unassign; };
  const normCode = value => String(value || '').trim().toUpperCase().replace(/\s+/g, ' ');
  const textSearch = value => String(value || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const groupFor = code => Object.prototype.hasOwnProperty.call(assignments, code) ? assignments[code] : (suggestions[code] || '');
  const persistGroups = () => { try { localStorage.setItem(groupKey, JSON.stringify(assignments)); } catch (_) {} };
  const persistMine = () => { try { localStorage.setItem(mineKey, JSON.stringify([...mine])); } catch (_) {} };

  let query = '', selectedGroup = 'all', pageNo = 0;
  const perPage = 25;

  function hydrateExams() {
    source = window.SU_FINAL_EXAMS || {};
    exams = Array.isArray(source.exams) ? source.exams.slice() : [];
    exams.sort((a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999')) || String(a.start || '').localeCompare(String(b.start || '')) || String(a.code || '').localeCompare(String(b.code || '')) || String(a.section || '').localeCompare(String(b.section || '')));
  }
  if (dataLoadState === 'loaded') hydrateExams();

  function ensureDataLoaded() {
    if (dataLoadState === 'loaded' || dataLoadState === 'loading') return;
    if (window.SU_FINAL_EXAMS && Array.isArray(window.SU_FINAL_EXAMS.exams)) {
      dataLoadState = 'loaded'; hydrateExams(); updateStatic(); render(); return;
    }
    if (typeof window.suLoadScript !== 'function') { dataLoadState = 'failed'; render(); return; }
    dataLoadState = 'loading';
    render();
    window.suLoadScript('final-exams-data.js').then(() => {
      dataLoadState = window.SU_FINAL_EXAMS && Array.isArray(window.SU_FINAL_EXAMS.exams) ? 'loaded' : 'failed';
      if (dataLoadState === 'loaded') hydrateExams();
      updateStatic();
      render();
    }).catch(() => {
      dataLoadState = 'failed';
      render();
    });
  }

  const shell = el('div', 'finals-shell', root);
  const top = el('section', 'card finals-top', shell);
  const heading = put('h2', '', top);
  const intro = put('p', 'finals-intro', top);
  const controls = el('div', 'finals-controls', top);
  const searchLabel = el('label', '', controls), searchLabelText = put('span', '', searchLabel);
  const searchWrap = el('div', 'finals-search-wrap', searchLabel);
  const search = el('input', '', searchWrap);
  search.type = 'search'; search.autocomplete = 'off'; search.id = 'finals-search';
  const clearSearchBtn = put('button', 'finals-search-clear', searchWrap, '×');
  clearSearchBtn.type = 'button'; clearSearchBtn.hidden = true;
  const filterLabel = el('label', '', controls), filterLabelText = put('span', '', filterLabel), filter = el('select', '', filterLabel);
  filter.id = 'finals-filter';

  const myBar = el('div', 'finals-my-bar', top);
  myBar.hidden = true;
  const myCountText = put('strong', '', myBar);
  const myActions = el('div', 'finals-my-actions', myBar);
  const exportIcsBtn = put('button', 'picker-button btn-primary-sm', myActions); exportIcsBtn.type = 'button';
  const clearMineBtn = put('button', 'picker-button btn-danger-ghost', myActions); clearMineBtn.type = 'button';
  const clashAlert = put('p', 'finals-clash-alert', top);
  clashAlert.setAttribute('role', 'alert');
  clashAlert.hidden = true;

  const warning = el('div', 'finals-warning', top);
  const warningTitle = put('strong', '', warning);
  const warningBody = put('span', '', warning);
  const sourceAnchor = put('a', 'finals-source', warning);
  sourceAnchor.href = sourceUrl; sourceAnchor.target = '_blank'; sourceAnchor.rel = 'noopener noreferrer';
  const sourceLabel = put('p', 'finals-note', top);
  const groupsNote = put('p', 'finals-note', top);
  const results = el('section', 'card finals-results', shell);
  const resultsHeading = put('h2', '', results);
  const resultsFreshness = put('p', 'finals-freshness', results);
  const count = put('p', 'finals-counter', results); count.setAttribute('aria-live', 'polite');
  const list = el('div', 'finals-list', results);
  const controlsPage = el('div', 'finals-pages', results);
  const prev = put('button', '', controlsPage); prev.type = 'button';
  const pageText = put('span', '', controlsPage);
  const next = put('button', '', controlsPage); next.type = 'button';

  function option(select, value, label, selected) { const node = put('option', '', select, label); node.value = value; node.selected = selected; return node; }
  function setGroupOptions(select, value, all) {
    select.replaceChildren();
    if (all) {
      option(select, 'all', t().all, value === 'all');
      option(select, 'mine', t().mineFilter, value === 'mine');
      option(select, 'none', t().none, value === 'none');
    } else {
      option(select, '', t().unassign, value === '');
    }
    groupIds.forEach(id => option(select, id, groupLabel(id), value === id));
  }
  function dateText(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return String(value || '—');
    const d = new Date(value + 'T12:00:00Z');
    return Number.isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat(language() === 'en' ? 'en-GB' : 'tr-TR', {day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'UTC'}).format(d);
  }
  function updateStatic() {
    const tr = t();
    document.querySelector('#tab-finals').textContent = tr.title;
    document.querySelector('#heading-finals .eyebrow').textContent = language() === 'en' ? 'Exam schedule' : 'Sınav programı';
    document.querySelector('#heading-finals h1').textContent = tr.title;
    document.querySelector('#heading-finals p').textContent = tr.headingIntro;
    page.setAttribute('aria-label', tr.label);
    const banner = document.querySelector('.finals-banner');
    banner.setAttribute('aria-label', tr.bannerAria);
    banner.querySelector('.finals-banner-kicker').textContent = tr.bannerKicker;
    banner.querySelector('strong').textContent = tr.banner;
    banner.querySelector('.finals-banner-sub').textContent = tr.bannerSub;
    banner.querySelector('.finals-banner-link').replaceChildren(document.createTextNode(tr.bannerLink + ' '), Object.assign(document.createElement('span'), {textContent: '→'}));
    heading.textContent = tr.heading; intro.textContent = tr.intro;
    warningTitle.textContent = tr.warning; warningBody.textContent = tr.warningBody; sourceAnchor.textContent = tr.sourceLink;
    const timestamp = source.retrievedAt ? new Date(source.retrievedAt) : null;
    const checkedAt = timestamp && !Number.isNaN(timestamp.getTime())
      ? new Intl.DateTimeFormat(language() === 'en' ? 'en-GB' : 'tr-TR', {day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul'}).format(timestamp)
      : '';
    const term = language() === 'en' ? source.termEn : source.term;
    sourceLabel.textContent = [tr.sourceLabel, term, checkedAt ? (language() === 'en' ? 'Last checked: ' : 'Son kontrol: ') + checkedAt + ' (İstanbul)' : ''].filter(Boolean).join(' · ');
    resultsFreshness.textContent = [term, checkedAt ? (language() === 'en' ? 'Last checked: ' : 'Son kontrol: ') + checkedAt + ' (İstanbul)' : ''].filter(Boolean).join(' · ');
    searchLabelText.textContent = tr.search; search.placeholder = tr.placeholder;
    clearSearchBtn.setAttribute('aria-label', tr.clearSearch);
    filterLabelText.textContent = tr.filter; setGroupOptions(filter, selectedGroup, true);
    exportIcsBtn.textContent = tr.exportIcs; clearMineBtn.textContent = tr.clearMine;
    groupsNote.textContent = tr.groupNote; resultsHeading.textContent = tr.group;
    prev.textContent = tr.previous; next.textContent = tr.next;
  }
  function render() {
    const tr = t();
    clearSearchBtn.hidden = !query.trim();
    const myExams = exams.filter(ex => mine.has(examKey(ex)));
    const {clashingKeys, pairs} = detectExamClashes(myExams);
    myBar.hidden = myExams.length === 0;
    myCountText.textContent = tr.myCount(myExams.length);
    clashAlert.hidden = pairs.length === 0;
    clashAlert.textContent = pairs.length ? tr.clashWarning(pairs) : '';

    const q = textSearch(query.trim()).replace(/\s+/g, '');
    const visible = exams.filter(exam => {
      const code = normCode(exam.code);
      const group = groupFor(code);
      const groupMatch = selectedGroup === 'all'
        || (selectedGroup === 'mine' ? mine.has(examKey(exam)) : selectedGroup === 'none' ? !group : group === selectedGroup);
      return groupMatch && (!q || textSearch([exam.code, exam.title, exam.section, exam.instructor, exam.faculty, exam.rooms].join(' ')).replace(/\s+/g, '').includes(q));
    });
    const maxPage = Math.max(0, Math.ceil(visible.length / perPage) - 1);
    pageNo = Math.min(pageNo, maxPage);
    count.textContent = dataLoadState === 'loading' ? tr.loading : `${visible.length} ${tr.result}`;
    list.replaceChildren();
    if (dataLoadState === 'loading') put('div', 'finals-empty', list, tr.loading);
    else if (!exams.length) put('div', 'finals-empty', list, tr.noData);
    else if (!visible.length) put('div', 'finals-empty', list, tr.empty);

    visible.slice(pageNo * perPage, (pageNo + 1) * perPage).forEach(exam => {
      const code = normCode(exam.code);
      const key = examKey(exam);
      const isMine = mine.has(key);
      const isClash = clashingKeys.has(key);
      const card = el('article', 'finals-exam' + (isMine ? ' is-mine' : '') + (isClash ? ' is-clash' : ''), list);
      const main = el('div', 'finals-exam-main', card);
      const line = el('div', '', main);
      put('span', 'finals-exam-code', line, code);
      if (exam.section) put('span', 'finals-exam-section', line, tr.section + ' ' + exam.section);
      if (exam.title) put('p', 'finals-exam-title', main, exam.title);
      const meta = [exam.faculty, exam.instructor ? tr.instructor + ': ' + exam.instructor : ''].filter(Boolean).join(' · ');
      if (meta) put('div', 'finals-exam-meta', main, meta);
      const toggleLabel = el('label', 'finals-my-toggle', main);
      const check = el('input', '', toggleLabel);
      check.type = 'checkbox'; check.checked = isMine;
      check.addEventListener('change', () => {
        if (check.checked) mine.add(key); else mine.delete(key);
        persistMine(); render();
      });
      put('span', '', toggleLabel, tr.myExam);
      const assign = el('label', 'finals-assign', main);
      put('span', '', assign, tr.assignment);
      const select = el('select', '', assign);
      setGroupOptions(select, groupFor(code), false);
      select.setAttribute('aria-label', code + ' · ' + tr.assignment);
      select.addEventListener('change', () => { assignments[code] = select.value; persistGroups(); render(); });
      const when = el('div', 'finals-exam-time', card);
      put('div', 'finals-exam-date', when, dateText(exam.date));
      const hours = [exam.start, exam.end].filter(Boolean).join(' – ');
      if (hours) put('div', 'finals-exam-hours', when, hours);
      if (exam.rooms) put('div', 'finals-exam-hours', when, tr.rooms + ': ' + exam.rooms);
    });
    controlsPage.hidden = visible.length <= perPage;
    prev.disabled = pageNo === 0; next.disabled = pageNo >= maxPage;
    pageText.textContent = tr.page + ' ' + (pageNo + 1) + ' ' + tr.of + ' ' + (maxPage + 1);
  }

  search.addEventListener('input', () => { query = search.value; pageNo = 0; render(); });
  clearSearchBtn.addEventListener('click', () => { query = ''; search.value = ''; pageNo = 0; render(); search.focus(); });
  filter.addEventListener('change', () => { selectedGroup = filter.value; pageNo = 0; render(); });
  prev.addEventListener('click', () => { pageNo = Math.max(0, pageNo - 1); render(); results.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  next.addEventListener('click', () => { pageNo++; render(); results.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  exportIcsBtn.addEventListener('click', () => {
    const myExams = exams.filter(ex => mine.has(examKey(ex)));
    if (!myExams.length) return;
    const blob = new Blob([buildFinalsIcs(myExams)], {type: 'text/calendar;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'su-grades-finals.ics';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
  clearMineBtn.addEventListener('click', () => {
    mine.clear(); persistMine();
    if (selectedGroup === 'mine') { selectedGroup = 'all'; filter.value = 'all'; }
    render();
  });

  window.addEventListener('su:navigate', event => { if (event.detail.page === 'finals') ensureDataLoaded(); });
  if (location.hash.startsWith('#/finals')) ensureDataLoaded();

  let lastLanguage = '';
  function refreshLanguage() {
    const now = language();
    if (now === lastLanguage) return;
    lastLanguage = now;
    updateStatic(); render();
  }
  window.addEventListener('su:langchange', refreshLanguage);
  refreshLanguage();
})();
