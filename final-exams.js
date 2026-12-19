/* Final schedule copied from the university source; student grouping stays on this device. */
(() => {
  'use strict';
  const root = document.querySelector('#finals-app');
  const page = document.querySelector('#finals');
  if (!root || !page) return;
  const source = window.SU_FINAL_EXAMS || {};
  const exams = Array.isArray(source.exams) ? source.exams.slice() : [];
  const sourceUrl = 'https://suis.sabanciuniv.edu/HbbmInst/P_FINAL_EXAM_SCHEDULE.p_print_shedule';
  const key = 'sugrades.final-exams.groups.v1';
  const suggestions = { 'IF 100':'y1s1', 'MATH 101':'y1s1', 'NS 101':'y1s1', 'SPS 101':'y1s1', 'TLL 101':'y1s1', 'HIST 191':'y1s1', 'CIP 101N':'y1s1', 'AL 102':'y1s2', 'MATH 102':'y1s2', 'NS 102':'y1s2', 'SPS 102':'y1s2', 'TLL 102':'y1s2', 'HIST 192':'y1s2' };
  let assignments = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      Object.entries(saved).forEach(([code, group]) => {if (typeof code === 'string' && typeof group === 'string' && (group === '' || /^y[1-4]s[12]$/.test(group))) assignments[code] = group;});
    }
  } catch (_) { /* Keep the tool usable if storage is unavailable. */ }
  const copy = {
    tr: { title:'Final sınavları', heading:'Final sınav programı', intro:'Bu listede yalnızca 2026–2027 Güz final programı yer alır. Ders kodu veya adıyla arayarak her şubenin tarihini, saatini ve sınav yerini gör.', sourceLabel:'Kaynak: Sabancı Üniversitesi resmî final sınav programı', sourceLink:'Güncel resmî programı aç ↗', warning:'Program değişebilir', warningBody:'Buradaki liste kaynağın alındığı tarihteki programdır. Sınavdan önce güncel resmî programı ve kendi şubeni mutlaka kontrol et.', search:'Ders veya öğretim elemanı ara', placeholder:'Örn. NS 101, MATH 101', filter:'Sınıf ve dönem', all:'Programdaki tüm sınavlar', none:'Dönem atanmamış dersler', assignment:'Dersin dönemi', unassign:'Dönem seç', groupNote:'Birinci sınıf ortak dersleri, örnek programlara göre öneridir. Diğer dersleri kendi programına göre sınıf ve döneme atayabilirsin; seçimin yalnızca bu cihazda saklanır. Aynı dersin tüm şubelerine uygulanır.', group:'Sınıf ve dönemine göre düzenle', section:'Şube', rooms:'Sınav yeri', instructor:'Öğretim elemanı', empty:'2026–2027 Güz programında bu seçim için sınav bulunamadı. Başka dönemlerin sınavları bu listede yer almaz; ders kodunu veya başka bir sınıf ve dönem seçimini dene.', previous:'Önceki', next:'Sonraki', result:'sınav kaydı', of:'/', page:'Sayfa', noData:'Sınav programı şu anda yüklenemedi. Güncel resmî programı kontrol et.', snapshot:'Liste kaynağı: ', banner:'Finallerinin tarihini bil, daha odaklı çalış!', bannerKicker:'FİNAL SINAV PROGRAMI', bannerSub:'2026–2027 Güz · Tarih, saat ve salonlar', bannerLink:'Sınavları gör', bannerAria:'Final sınav programını aç', label:'Final sınav programı', headingIntro:'Resmî programdaki tarihleri ve saatleri dersine göre incele.', year:(y,s)=>`${y}. sınıf ${s}. dönem` },
    en: { title:'Final exams', heading:'Final exam schedule', intro:'This list contains only the Fall 2026–2027 final exam schedule. Search by course code or name to see each section’s date, time and location.', sourceLabel:'Source: Sabancı University official final exam schedule', sourceLink:'Open the current official schedule ↗', warning:'The schedule may change', warningBody:'This list is a snapshot of the source. Check the latest official schedule and your section before your exam.', search:'Search course or instructor', placeholder:'e.g. NS 101, MATH 101', filter:'Year and semester', all:'All exams in this schedule', none:'Courses without a semester', assignment:'Course semester', unassign:'Choose semester', groupNote:'First-year common courses are suggestions based on sample curricula. Assign other courses to a year and semester based on your own program; choices are stored only on this device and apply to all sections of a course.', group:'Organize by year and semester', section:'Section', rooms:'Exam location', instructor:'Instructor', empty:'No exams match this selection in the Fall 2026–2027 schedule. Exams from other terms are not included; try another course code, year or semester.', previous:'Previous', next:'Next', result:'exam entries', of:'/', page:'Page', noData:'The exam schedule could not be loaded. Please check the current official schedule.', snapshot:'Schedule snapshot: ', banner:'Know your finals. Focus on what matters!', bannerKicker:'FINAL EXAM SCHEDULE', bannerSub:'Fall 2026–2027 · Dates, times and rooms', bannerLink:'View exams', bannerAria:'Open the final exam schedule', label:'Final exam schedule', headingIntro:'Find dates and times for your courses in the official schedule.', year:(y,s)=>`Year ${y}, semester ${s}` }
  };
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'tr';
  const t = () => copy[language()];
  const el = (tag, cls, parent) => { const node = document.createElement(tag); if (cls) node.className = cls; if (parent) parent.append(node); return node; };
  const put = (tag, cls, parent, text) => { const node = el(tag, cls, parent); if (text !== undefined) node.textContent = text; return node; };
  const groupIds = Array.from({length:8}, (_,i)=>`y${Math.floor(i/2)+1}s${i%2+1}`);
  const groupLabel = id => {const m = /^y([1-4])s([12])$/.exec(id); return m ? t().year(Number(m[1]),Number(m[2])) : t().unassign;};
  const normCode = value => String(value || '').trim().toUpperCase().replace(/\s+/g,' ');
  const textSearch = value => String(value || '').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const groupFor = code => Object.prototype.hasOwnProperty.call(assignments, code) ? assignments[code] : (suggestions[code] || '');
  const persist = () => {try {localStorage.setItem(key, JSON.stringify(assignments));} catch (_) { /* Optional convenience only. */ }};
  let query = '', selectedGroup = 'all', pageNo = 0;
  const perPage = 25;
  exams.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')) || String(a.start||'').localeCompare(String(b.start||'')) || String(a.code||'').localeCompare(String(b.code||'')) || String(a.section||'').localeCompare(String(b.section||'')));
  const shell = el('div','finals-shell',root);
  const top = el('section','card finals-top',shell);
  const heading = put('h2','',top);
  const intro = put('p','finals-intro',top);
  const controls = el('div','finals-controls',top);
  const searchLabel = el('label','',controls), searchLabelText = put('span','',searchLabel), search = el('input','',searchLabel);
  search.type='search'; search.autocomplete='off'; search.id='finals-search';
  const filterLabel = el('label','',controls), filterLabelText = put('span','',filterLabel), filter = el('select','',filterLabel);
  filter.id='finals-filter';
  const warning = el('div','finals-warning',top);
  const warningTitle = put('strong','',warning);
  const warningBody = put('span','',warning);
  const sourceAnchor = put('a','finals-source',warning);
  sourceAnchor.href = sourceUrl; sourceAnchor.target = '_blank'; sourceAnchor.rel = 'noopener noreferrer';
  const sourceLabel = put('p','finals-note',top);
  const groupsNote = put('p','finals-note',top);
  const results = el('section','card finals-results',shell);
  const resultsHeading = put('h2','',results);
  const resultsFreshness = put('p','finals-freshness',results);
  const count = put('p','finals-counter',results); count.setAttribute('aria-live','polite');
  const list = el('div','finals-list',results);
  const controlsPage = el('div','finals-pages',results);
  const prev = put('button','',controlsPage); prev.type='button';
  const pageText = put('span','',controlsPage);
  const next = put('button','',controlsPage); next.type='button';
  function option(select,value,label,selected) {const node = put('option','',select,label);node.value=value;node.selected=selected;return node;}
  function setGroupOptions(select, value, all) {
    select.replaceChildren();
    if (all) { option(select,'all',t().all,value==='all'); option(select,'none',t().none,value==='none'); }
    else option(select,'',t().unassign,value==='');
    groupIds.forEach(id => option(select,id,groupLabel(id),value===id));
  }
  function dateText(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value||''))) return String(value||'—');
    const d = new Date(value+'T12:00:00Z');
    return Number.isNaN(d.getTime()) ? String(value) : new Intl.DateTimeFormat(language()==='en'?'en-GB':'tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'UTC'}).format(d);
  }
  function updateStatic() {
    const tr=t();
    document.querySelector('#tab-finals').textContent=tr.title;
    document.querySelector('#heading-finals .eyebrow').textContent=language()==='en'?'Exam schedule':'Sınav programı';
    document.querySelector('#heading-finals h1').textContent=tr.title;
    document.querySelector('#heading-finals p').textContent=tr.headingIntro;
    page.setAttribute('aria-label',tr.label);
    const banner=document.querySelector('.finals-banner');
    banner.setAttribute('aria-label',tr.bannerAria);
    banner.querySelector('.finals-banner-kicker').textContent=tr.bannerKicker;
    banner.querySelector('strong').textContent=tr.banner;
    banner.querySelector('.finals-banner-sub').textContent=tr.bannerSub;
    banner.querySelector('.finals-banner-link').replaceChildren(document.createTextNode(tr.bannerLink+' '), Object.assign(document.createElement('span'),{textContent:'→'}));
    heading.textContent=tr.heading; intro.textContent=tr.intro;
    warningTitle.textContent=tr.warning; warningBody.textContent=tr.warningBody; sourceAnchor.textContent=tr.sourceLink;
    const timestamp = source.retrievedAt ? new Date(source.retrievedAt) : null;
    const checkedAt = timestamp && !Number.isNaN(timestamp.getTime())
      ? new Intl.DateTimeFormat(language()==='en'?'en-GB':'tr-TR', {day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'}).format(timestamp)
      : '';
    const term = language()==='en' ? source.termEn : source.term;
    sourceLabel.textContent = [tr.sourceLabel, term, checkedAt ? (language()==='en'?'Last checked: ':'Son kontrol: ') + checkedAt + ' (İstanbul)' : ''].filter(Boolean).join(' · ');
    resultsFreshness.textContent = [term, checkedAt ? (language()==='en'?'Last checked: ':'Son kontrol: ') + checkedAt + ' (İstanbul)' : ''].filter(Boolean).join(' · ');
    searchLabelText.textContent=tr.search; search.placeholder=tr.placeholder;
    filterLabelText.textContent=tr.filter; setGroupOptions(filter,selectedGroup,true);
    groupsNote.textContent=tr.groupNote; resultsHeading.textContent=tr.group;
    prev.textContent=tr.previous; next.textContent=tr.next;
  }
  function render() {
    const tr=t(); const q=textSearch(query.trim()).replace(/\s+/g,'');
    const visible=exams.filter(exam=>{
      const group=groupFor(normCode(exam.code));
      return (selectedGroup==='all'||(selectedGroup==='none'?!group:group===selectedGroup)) && (!q || textSearch([exam.code,exam.title,exam.section,exam.instructor,exam.faculty,exam.rooms].join(' ')).replace(/\s+/g,'').includes(q));
    });
    const maxPage=Math.max(0,Math.ceil(visible.length/perPage)-1);pageNo=Math.min(pageNo,maxPage);
    count.textContent=visible.length+' '+tr.result;
    list.replaceChildren();
    if (!exams.length) put('div','finals-empty',list,tr.noData);
    else if (!visible.length) put('div','finals-empty',list,tr.empty);
    visible.slice(pageNo*perPage,(pageNo+1)*perPage).forEach(exam=>{
      const code=normCode(exam.code), card=el('article','finals-exam',list), main=el('div','finals-exam-main',card);
      const line=el('div','',main); put('span','finals-exam-code',line,code);
      if (exam.section) put('span','finals-exam-section',line,tr.section+' '+exam.section);
      if (exam.title) put('p','finals-exam-title',main,exam.title);
      const meta=[exam.faculty,exam.instructor ? tr.instructor+': '+exam.instructor : ''].filter(Boolean).join(' · ');
      if (meta) put('div','finals-exam-meta',main,meta);
      const assign=el('label','finals-assign',main);put('span','',assign,tr.assignment);
      const select=el('select','',assign);setGroupOptions(select,groupFor(code),false);
      select.setAttribute('aria-label',code+' · '+tr.assignment);
      select.addEventListener('change',()=>{assignments[code]=select.value;persist();render();});
      const when=el('div','finals-exam-time',card);put('div','finals-exam-date',when,dateText(exam.date));
      const hours=[exam.start,exam.end].filter(Boolean).join(' – ');
      if(hours)put('div','finals-exam-hours',when,hours);
      if(exam.rooms)put('div','finals-exam-hours',when,tr.rooms+': '+exam.rooms);
    });
    controlsPage.hidden=visible.length<=perPage;
    prev.disabled=pageNo===0;next.disabled=pageNo>=maxPage;
    pageText.textContent=tr.page+' '+(pageNo+1)+' '+tr.of+' '+(maxPage+1);
  }
  search.addEventListener('input',()=>{query=search.value;pageNo=0;render();});
  filter.addEventListener('change',()=>{selectedGroup=filter.value;pageNo=0;render();});
  prev.addEventListener('click',()=>{pageNo=Math.max(0,pageNo-1);render();results.scrollIntoView({behavior:'smooth',block:'start'});});
  next.addEventListener('click',()=>{pageNo++;render();results.scrollIntoView({behavior:'smooth',block:'start'});});
  let lastLanguage='';
  function refreshLanguage(){const now=language();if(now===lastLanguage)return;lastLanguage=now;updateStatic();render();}
  new MutationObserver(refreshLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  refreshLanguage();
})();
