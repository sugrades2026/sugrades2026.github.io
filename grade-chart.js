/* Semester GPA chart. Lazy-loads Chart.js on #/diploma and updates in place without flicker. */
(() => {
  'use strict';
  const rows = document.querySelector('#termRows');
  const result = document.querySelector('#diploma .result');
  if (!rows || !result) return;
  const messages = {
    tr: {
      title: 'Dönem GPA grafiği',
      empty: 'Grafik için dönem GPA ve kredi bilgilerini gir.',
      partialInvalid: 'Hatalı veya eksik satırlar grafikte gösterilmiyor; yukarıdaki uyarıyı kontrol et.',
      table: 'Girilen dönem ortalamaları',
      term: 'Dönem',
      gpa: 'Dönem GPA',
      credits: 'Kredi',
      dataset: 'Dönem GPA',
      unavailable: 'Grafik kütüphanesi yüklenemedi; dönem bilgileri aşağıdaki tabloda gösteriliyor.'
    },
    en: {
      title: 'Semester GPA chart',
      empty: 'Enter a semester GPA and credits to see your chart.',
      partialInvalid: 'Incomplete or invalid rows are omitted from the chart; check the warning above.',
      table: 'Entered semester averages',
      term: 'Semester',
      gpa: 'Semester GPA',
      credits: 'Credits',
      dataset: 'Semester GPA',
      unavailable: 'The chart library could not be loaded; semester details are shown in the table below.'
    }
  };

  const section = document.createElement('section');
  section.className = 'grade-chart';
  section.setAttribute('data-no-translate', 'true');
  const title = document.createElement('h3');
  const message = document.createElement('p');
  message.setAttribute('role', 'status');
  const holder = document.createElement('div');
  holder.className = 'grade-chart-canvas';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  holder.append(canvas);
  const table = document.createElement('table');
  const caption = document.createElement('caption');
  const head = document.createElement('thead');
  const tbody = document.createElement('tbody');
  table.append(caption, head, tbody);
  section.append(title, message, holder, table);
  result.append(section);

  let chart = null;
  let chartTheme = null;
  let chartLoadState = typeof window.Chart === 'function' ? 'loaded' : 'idle';

  const parse = raw => {
    const normalized = raw.trim().replace(',', '.');
    return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
  };
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'tr';
  const fmt = (n, min = 2, max = 2) => n.toLocaleString(language() === 'en' ? 'en-US' : 'tr-TR', {minimumFractionDigits: min, maximumFractionDigits: max});

  function ensureChartLoaded() {
    if (chartLoadState === 'loaded' || chartLoadState === 'loading') return;
    if (typeof window.Chart === 'function') { chartLoadState = 'loaded'; return; }
    if (typeof window.suLoadScript !== 'function') { chartLoadState = 'failed'; return; }
    chartLoadState = 'loading';
    window.suLoadScript('chart.umd.js').then(() => {
      chartLoadState = typeof window.Chart === 'function' ? 'loaded' : 'failed';
      render();
    }).catch(() => {
      chartLoadState = 'failed';
      render();
    });
  }

  function getRows() {
    const lang = language();
    return [...rows.querySelectorAll('.term-row')].map((row, index) => {
      const fields = row.querySelectorAll('input');
      if (fields.length < 2) return null;
      const gpa = parse(fields[0].value), credits = parse(fields[1].value);
      if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4 || !Number.isFinite(credits) || credits <= 0) return null;
      const strong = row.querySelector('.term-name strong');
      const span = row.querySelector('.term-name span');
      let label = [strong && strong.textContent, span && span.textContent].filter(Boolean).join(' ');
      if (!label) label = (lang === 'en' ? 'Semester ' : 'Dönem ') + (index + 1);
      return {label, gpa, credits};
    }).filter(Boolean);
  }

  function render() {
    const lang = language(), t = messages[lang], data = getRows();
    const hasChartLib = typeof window.Chart === 'function';
    if (data.length && !hasChartLib && chartLoadState === 'idle') ensureChartLoaded();

    title.textContent = t.title;
    caption.textContent = t.table;
    if (!data.length) {
      message.textContent = t.empty;
    } else if (chartLoadState === 'failed' && !hasChartLib) {
      message.textContent = t.unavailable;
    } else if (window.suDiplomaHasInvalid) {
      message.textContent = t.partialInvalid;
    } else {
      message.textContent = '';
    }
    message.hidden = !message.textContent;
    holder.hidden = !data.length || !hasChartLib;
    table.hidden = !data.length;

    head.replaceChildren();
    tbody.replaceChildren();
    const rowHead = document.createElement('tr');
    [t.term, t.gpa, t.credits].forEach(label => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      rowHead.append(th);
    });
    head.append(rowHead);
    for (const entry of data) {
      const tr = document.createElement('tr');
      [entry.label, fmt(entry.gpa, 2, 2), fmt(entry.credits, 0, 2)].forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      });
      tbody.append(tr);
    }

    if (!data.length || !hasChartLib) {
      if (chart) { chart.destroy(); chart = null; chartTheme = null; }
      return;
    }

    const dark = document.documentElement.dataset.theme === 'dark';
    const fg = dark ? '#a1a1a6' : '#6e6e73';
    const grid = dark ? 'rgba(255,255,255,0.12)' : '#e8e8ed';
    const accent = dark ? '#66a3ff' : '#002776';
    const labels = data.map(x => x.label);
    const values = data.map(x => x.gpa);

    if (chart && chartTheme === dark) {
      chart.data.labels = labels;
      chart.data.datasets[0].label = t.dataset;
      chart.data.datasets[0].data = values;
      chart.update('none');
      return;
    }
    if (chart) { chart.destroy(); chart = null; }
    chartTheme = dark;
    chart = new window.Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: t.dataset,
          data: values,
          borderColor: accent,
          backgroundColor: accent,
          borderWidth: 3,
          pointRadius: 4,
          tension: 0.15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {legend: {display: false}},
        scales: {
          x: {ticks: {color: fg, maxRotation: 45, minRotation: 0, autoSkip: true}, grid: {color: grid}},
          y: {min: 0, max: 4, ticks: {color: fg, stepSize: 1}, grid: {color: grid}}
        }
      }
    });
  }

  window.addEventListener('su:diploma-updated', render);
  window.addEventListener('su:langchange', render);
  new MutationObserver(() => render()).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  window.addEventListener('su:navigate', event => {
    if (event.detail.page === 'diploma') {
      ensureChartLoaded();
      requestAnimationFrame(() => { if (chart) chart.resize(); });
    }
  });
  if (location.hash.startsWith('#/diploma')) ensureChartLoaded();
  render();
})();
