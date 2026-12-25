import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { extractAssessmentCandidates, buildTemplateShareMessage } from '../pdf-import.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');

function loadGlobalFunction(file, exportName) {
  const code = read(file);
  const sandbox = {
    window: {},
    console,
    Date,
    Math,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    JSON,
    Intl,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: file });
  return sandbox.window[exportName];
}

function loadIndexPureHelpers() {
  const html = read('index.html');
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const mainScript = scriptMatches[1][1];
  const fnMatch = mainScript.match(/const grades=\{[\s\S]*?window\.suEvaluateGpaRows=evaluateGpaRows;/);
  const normMatch = mainScript.match(/const suNormalizeSearch=[\s\S]*?window\.suNormalizeSearch=suNormalizeSearch;/);
  assert.ok(fnMatch, 'Could not locate evaluateGpaRows in index.html');
  assert.ok(normMatch, 'Could not locate suNormalizeSearch in index.html');
  const sandbox = { window: {}, Map, Set, Number, String, Object, Array, RegExp };
  vm.createContext(sandbox);
  vm.runInContext(`${normMatch[0]}\n${fnMatch[0]}`, sandbox, { filename: 'index.html#helpers' });
  return {
    evaluateGpaRows: sandbox.window.suEvaluateGpaRows,
    normalizeSearch: sandbox.window.suNormalizeSearch,
  };
}

test('GPA calculation: Sabancı grade scale & repeat/W/NA_OUT rules', () => {
  const { evaluateGpaRows } = loadIndexPureHelpers();

  // Basic weighted GPA: (3*4.0 + 4*3.3) / 7 = 25.2 / 7 = 3.60
  const basic = evaluateGpaRows([
    { code: 'CS 201', credit: '3', grade: 'A', estimate: false },
    { code: 'NS 101', credit: '4', grade: 'B+', estimate: false },
  ]);
  assert.equal(Number(basic.gpa.toFixed(2)), 3.6);
  assert.equal(basic.credits, 7);

  // Repeat course replaced by newer earned grade (C -> A)
  const replaced = evaluateGpaRows([
    { code: 'MATH 101', credit: '3', grade: 'C', estimate: false },
    { code: 'MATH 101', credit: '3', grade: 'A', estimate: false },
  ]);
  assert.equal(Number(replaced.gpa.toFixed(2)), 4.0);
  assert.equal(replaced.credits, 3);
  assert.equal(replaced.supersededIndices.has(0), true);
  assert.equal(replaced.supersededIndices.has(1), false);

  // CRITICAL REGRESSION: Repeat attempt with W must NOT erase prior earned grade!
  const withdrawnRepeat = evaluateGpaRows([
    { code: 'MATH 101', credit: '3', grade: 'C', estimate: false },
    { code: 'MATH 101', credit: '3', grade: 'P / S / U / T / W', estimate: false },
  ]);
  assert.equal(Number(withdrawnRepeat.gpa.toFixed(2)), 2.0);
  assert.equal(withdrawnRepeat.credits, 3);
  assert.equal(withdrawnRepeat.excludedRepeatKeptPrior, true);
  assert.equal(withdrawnRepeat.excluded, 1);

  // Repeat attempt with NA_OUT must NOT erase prior earned grade
  const naOutRepeat = evaluateGpaRows([
    { code: 'IF 100', credit: '3', grade: 'B', estimate: false },
    { code: 'IF 100', credit: '3', grade: 'NA_OUT', estimate: false },
  ]);
  assert.equal(Number(naOutRepeat.gpa.toFixed(2)), 3.0);
  assert.equal(naOutRepeat.excludedRepeatKeptPrior, true);

  // C -> W -> A uses A (4.0) and supersedes C
  const triple = evaluateGpaRows([
    { code: 'MATH 101', credit: '3', grade: 'C', estimate: false },
    { code: 'MATH 101', credit: '3', grade: 'P / S / U / T / W', estimate: false },
    { code: 'MATH 101', credit: '3', grade: 'A', estimate: false },
  ]);
  assert.equal(Number(triple.gpa.toFixed(2)), 4.0);
  assert.equal(triple.supersededIndices.has(0), true);
  assert.equal(triple.supersededIndices.has(1), false);

  // Incomplete latest repeat surfaces warning
  const incomplete = evaluateGpaRows([
    { code: 'MATH 101', credit: '3', grade: 'C', estimate: false },
    { code: 'MATH 101', credit: '3', grade: '', estimate: false },
  ]);
  assert.equal(incomplete.incompleteRepeat, true);
  assert.equal(incomplete.gpa, null);

  // Only W grade gives null GPA and excluded = 1
  const onlyW = evaluateGpaRows([
    { code: 'CS 300', credit: '3', grade: 'P / S / U / T / W', estimate: false },
  ]);
  assert.equal(onlyW.gpa, null);
  assert.equal(onlyW.excluded, 1);
});

test('Turkish search normalization handles dotless ı and dotted İ', () => {
  const { normalizeSearch } = loadIndexPureHelpers();
  assert.equal(normalizeSearch('Sınıf İstanbul'), 'sinifistanbul');
  assert.equal(normalizeSearch('CS 201'), 'cs201');
});

const plain = value => JSON.parse(JSON.stringify(value));

test('Course list & SUIS transcript paste parser', () => {
  const parseCourseList = loadGlobalFunction('student-dashboard.js', 'suParseCourseList');
  assert.equal(typeof parseCourseList, 'function');

  // Comma, semicolon with Turkish comma decimal, and tab-separated SUIS transcript
  const sample = [
    'Fall 2026',
    'Subject\tCourse\tTitle\tCredits\tGrade',
    'CS 201, 3, B+',
    'CS 204; 3,5; A-',
    'MATH\t101\tCalculus I\t3.00\tA',
    'NS 101\tScience of Nature I\t4,0\tB-',
    'Term Totals\t13.5\t3.65',
  ].join('\n');

  const out = plain(parseCourseList(sample));
  assert.equal(out.ok, true);
  assert.equal(out.entries.length, 4);
  assert.deepEqual(out.entries[0], { code: 'CS 201', credit: '3', grade: 'B+' });
  assert.deepEqual(out.entries[1], { code: 'CS 204', credit: '3.5', grade: 'A−' });
  assert.deepEqual(out.entries[2], { code: 'MATH 101', credit: '3', grade: 'A' });
  assert.deepEqual(out.entries[3], { code: 'NS 101', credit: '4', grade: 'B−' });

  // Invalid line caught
  const bad = plain(parseCourseList('NOT_A_VALID_ROW'));
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'bad');
  assert.deepEqual(bad.badLines, ['1']);
});

test('Quiz average parser tolerates trailing delimiters & rejects out-of-range values', () => {
  const parseQuizTokens = loadGlobalFunction('planning-final.js', 'suParseQuizTokens');
  const ok = plain(parseQuizTokens('80, 90, 75,\n'));
  assert.equal(ok.kind, 'ok');
  assert.deepEqual(ok.scores, [80, 90, 75]);

  const bad = plain(parseQuizTokens('80, 105'));
  assert.equal(bad.kind, 'invalid');
});

test('Discrete grade combination DP solver', () => {
  const solve = loadGlobalFunction('planning-solver.js', 'suSolveGradePlan');
  // Current 3.00 over 30 credits (60 half-credits), max with 6 new credits is (90+24)/36 = 3.1667.
  // Target 3.15 is reachable; target 3.20 is mathematically impossible.
  const res = solve(300, 60, 315, [
    { half: 6, preference: 40 },
    { half: 6, preference: 40 },
  ]);
  assert.ok(res);
  assert.ok(res.cumulative >= 3.15 - 1e-9);

  const impossible = solve(300, 60, 320, [
    { half: 6, preference: null },
    { half: 6, preference: null },
  ]);
  assert.equal(impossible, null);
});

test('Syllabus PDF text extraction covers FENS, FASS/SBS, and Turkish labels', () => {
  const fassText = [
    'Midterm Exam .... 25%',
    'Case Study: 20%',
    'Discussion 15%',
    'Final Paper — 40%',
  ].join('\n');
  const fass = extractAssessmentCandidates(fassText);
  assert.equal(fass.length, 4);
  assert.equal(fass.reduce((s, x) => s + x.weight, 0), 100);

  const trText = 'Ara sınav %30\nÖdevler %20\nKatılım %10\nFinal %40';
  const tr = extractAssessmentCandidates(trText);
  assert.equal(tr.length, 4);
  assert.equal(tr.reduce((s, x) => s + x.weight, 0), 100);
});

test('Template share message includes weights only and never leaks personal scores', () => {
  const trMsg = buildTemplateShareMessage({
    code: 'cs 204',
    components: [
      { name: 'Midterm', weight: '40', score: '97.5' },
      { name: 'Final', weight: '60', score: '88' },
    ],
    lang: 'tr',
  });
  assert.match(trMsg, /Ders kodu: CS 204/);
  assert.match(trMsg, /- Midterm: %40/);
  assert.match(trMsg, /- Final: %60/);
  assert.doesNotMatch(trMsg, /97\.5|88/, 'Personal student scores must never be included');

  const enMsg = buildTemplateShareMessage({
    code: '',
    components: [{ name: 'Essay', weight: '100', score: '92' }],
    lang: 'en',
  });
  assert.match(enMsg, /Course code: \(please enter course code\)/);
  assert.match(enMsg, /- Essay: 100%/);
  assert.doesNotMatch(enMsg, /92/);
});

test('Final exams clash detector and RFC 5545 .ics calendar export', () => {
  const helpers = loadGlobalFunction('final-exams.js', 'suFinalsHelpers');
  const e1 = { code: 'CS 201', section: 'A', title: 'Programming', faculty: 'FENS', instructor: 'Saima', date: '2027-01-09', start: '09:00', end: '11:30', rooms: 'FMAN G071' };
  const e2 = { code: 'CS 308', section: '0', title: 'Software Eng', faculty: 'FENS', instructor: 'Yusaf', date: '2027-01-09', start: '09:00', end: '11:30', rooms: 'FENS G032' };
  const e3 = { code: 'MATH 101', section: 'A', title: 'Calculus I', faculty: 'FENS', instructor: 'Sirin', date: '2027-01-09', start: '14:40', end: '17:10', rooms: 'FENS G025' };

  const clashes = helpers.detectExamClashes([e1, e2, e3]);
  assert.equal(clashes.pairs.length, 1);
  assert.equal(clashes.clashingKeys.has('CS 201::A'), true);
  assert.equal(clashes.clashingKeys.has('CS 308::0'), true);
  assert.equal(clashes.clashingKeys.has('MATH 101::A'), false);

  const ics = helpers.buildFinalsIcs([e1, e3]);
  assert.match(ics, /^BEGIN:VCALENDAR/);
  assert.match(ics, /TZID:Europe\/Istanbul/);
  assert.match(ics, /DTSTART;TZID=Europe\/Istanbul:20270109T090000/);
  assert.match(ics, /SUMMARY:CS 201 \(A\) Final — Programming/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

test('Security & static asset integrity checks', () => {
  // 1. Strict CSP verification via refresh-csp.py --check
  execFileSync('python3', ['refresh-csp.py', '--check'], { cwd: ROOT, stdio: 'pipe' });

  // 2. Zero inline <style>, zero inline style="", zero unsafe-inline, zero ?v= mismatch, and .hidden wins over .layout
  const indexHtml = read('index.html');
  const notFoundHtml = read('404.html');
  const mainCss = read('main.css');
  assert.match(mainCss, /\[hidden\]\s*,\s*\.hidden\s*\{\s*display\s*:\s*none\s*!important\s*\}/, '.hidden must use !important so .layout never overrides it');
  assert.doesNotMatch(indexHtml, /<style\b/i, 'index.html must not contain inline <style>');
  assert.doesNotMatch(notFoundHtml, /<style\b/i, '404.html must not contain inline <style>');
  assert.doesNotMatch(indexHtml, /unsafe-inline/i, 'CSP must not allow unsafe-inline');
  assert.doesNotMatch(read('_headers'), /unsafe-inline/i, '_headers CSP must not allow unsafe-inline');
  assert.doesNotMatch(indexHtml, /\sstyle\s*=\s*["']/i, 'index.html must not contain inline style attributes');
  assert.doesNotMatch(indexHtml, /\?v=/i, 'index.html should not use mismatched ?v= query params');

  // 3. No first-party JS injects <style> dynamically
  const firstPartyJs = fs.readdirSync(ROOT).filter(f =>
    (f.endsWith('.js') || f.endsWith('.mjs')) &&
    !f.startsWith('workbox-') &&
    !['chart.umd.js', 'dexie.min.js', 'pdf.min.mjs', 'pdf.worker.min.mjs'].includes(f)
  );
  for (const file of firstPartyJs) {
    const src = read(file);
    assert.doesNotMatch(src, /createElement\s*\(\s*['"]style['"]\s*\)/i, `${file} must not inject inline <style>`);
    assert.doesNotMatch(src, /make\s*\(\s*['"]style['"]\s*\)/i, `${file} must not inject inline <style>`);
    assert.doesNotMatch(src, /el\s*\(\s*['"]style['"]\s*\)/i, `${file} must not inject inline <style>`);
    assert.doesNotMatch(src, /element\s*\(\s*['"]style['"]\s*\)/i, `${file} must not inject inline <style>`);
  }

  // 4. All target="_blank" anchors include both noopener and noreferrer
  const blankLinks = [...indexHtml.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)];
  assert.ok(blankLinks.length >= 4);
  for (const [tag] of blankLinks) {
    assert.match(tag, /rel="[^"]*noopener[^"]*noreferrer[^"]*"|rel="[^"]*noreferrer[^"]*noopener[^"]*"/i, `Missing noopener noreferrer on: ${tag}`);
  }

  // 5. All assets listed in sw.js exist on disk & zero dangling sourceMappingURLs
  const sw = read('sw.js');
  const assetRefs = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  assert.ok(assetRefs.length >= 30);
  for (const rel of assetRefs) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing SW asset on disk: ${rel}`);
  }
  for (const file of fs.readdirSync(ROOT).filter(f => f.endsWith('.js') || f.endsWith('.mjs'))) {
    assert.doesNotMatch(read(file), /sourceMappingURL=/i, `Dangling sourceMappingURL in ${file}`);
  }

  // 6. Verify vendor-manifest.json SHA-256 hashes match files on disk
  const manifest = JSON.parse(read('vendor-manifest.json'));
  for (const lib of manifest.libraries) {
    const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, lib.file))).digest('hex');
    assert.equal(actual, lib.sha256, `SHA-256 mismatch for ${lib.file}`);
  }
});

test('Course syllabus templates & English translations integrity', () => {
  const html = read('index.html');
  const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const mainScript = scriptMatches[1][1];
  const coursesMatch = mainScript.match(/const courses=\[[\s\S]*?courses\.push\(\{name:'Kendi dersini oluştur'[\s\S]*?\}\);/);
  assert.ok(coursesMatch, 'Could not locate courses definitions in index.html');

  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(`${coursesMatch[0]}\nwindow.__courses = courses;`, sandbox, { filename: 'index.html#courses' });
  const courses = sandbox.window.__courses;

  assert.equal(courses[courses.length - 1].custom, true, 'Custom course must stay last for command palette');
  const builtins = courses.filter(c => !c.custom);
  assert.equal(new Set(builtins.map(c => c.name)).size, builtins.length, 'Builtin course names must be unique');

  const allowedFlags = new Set([undefined, 'ns', 'cap15', 'bonus3', 'bonus5']);
  for (const c of builtins) {
    assert.ok(Array.isArray(c.fields) && c.fields.length > 0 && c.fields.length <= 30, `Invalid fields in ${c.name}`);
    const total = c.fields.reduce((sum, f) => sum + f[1], 0);
    if (c.raw) {
      assert.ok(total > 0, `Raw course total must be positive in ${c.name}`);
    } else {
      assert.ok(Math.abs(total - 100) < 1e-6, `Course ${c.name} weights must total 100, got ${total}`);
    }
    for (const f of c.fields) {
      assert.equal(allowedFlags.has(f[2]), true, `Unexpected field flag ${f[2]} in ${c.name}`);
    }
    if (c.examAvgFail) {
      assert.equal(c.examAvgFail.length, 2);
      assert.ok(c.examAvgFail.every(idx => Number.isInteger(idx) && idx >= 0 && idx < c.fields.length));
    }
  }

  // Verify the five Fall 2025-2026 templates specifically and that no builtin course name includes year/term suffixes
  for (const c of builtins) {
    assert.doesNotMatch(c.name, /·|202\d|Güz|Bahar/i, `Course name should not include year/term suffix: ${c.name}`);
  }
  const byName = new Map(builtins.map(c => [c.name, c]));
  const ns102 = byName.get('NS 102');
  assert.ok(ns102);
  assert.equal(ns102.sourceTerm, '202501');
  assert.equal(ns102.round, true);
  assert.deepEqual(plain(ns102.examAvgFail), [4, 5]);
  assert.equal(ns102.fields[1][2], 'ns');
  assert.equal(ns102.fields[4][1], 32.5);
  assert.equal(ns102.fields[5][1], 32.5);

  const math102 = byName.get('MATH 102');
  assert.ok(math102);
  assert.equal(math102.sourceTerm, '202501');
  assert.equal(math102.raw, true);
  assert.equal(math102.fields.reduce((s, f) => s + f[1], 0), 105);

  const sps102 = byName.get('SPS 102');
  assert.ok(sps102);
  assert.equal(sps102.sourceTerm, '202501');
  assert.equal(sps102.syllabusTable, true);

  const math201 = byName.get('MATH 201');
  assert.ok(math201);
  assert.equal(math201.sourceTerm, '202501');
  assert.equal(math201.raw, true);
  assert.equal(math201.fields.reduce((s, f) => s + f[1], 0), 105);

  const math203 = byName.get('MATH 203');
  assert.ok(math203);
  assert.equal(math203.sourceTerm, '202501');
  assert.equal(math203.fields.reduce((s, f) => s + f[1], 0), 100);

  // Verify the 15 additional Fall 2025-2026 templates & promo removal
  assert.equal(builtins.length, 34);
  for (const code of ['SPS 303', 'PHYS 113', 'CS 201', 'ENS 208', 'DSA 210', 'MATH 306', 'HUM 207', 'HUM 201', 'HUM 202', 'AL 102', 'HIST 192', 'TLL 102', 'CS 408', 'CS 412', 'MATH 204']) {
    const course = byName.get(code);
    assert.ok(course, `Missing course ${code}`);
    assert.equal(course.sourceTerm, '202501');
  }
  assert.equal(byName.get('PHYS 113').fields[3][2], 'cap15');
  assert.equal(byName.get('ENS 208').fields[2][2], 'bonus5');
  assert.equal(byName.get('MATH 204').raw, true);
  assert.equal(byName.get('MATH 204').fields.reduce((s, f) => s + f[1], 0), 105);
  assert.doesNotMatch(html, /research-promo|research-ad/i, 'Research promo markup/assets should be removed');
  assert.doesNotMatch(read('sw.js'), /research-promo|research-ad/i, 'Research promo SW assets should be removed');

  // Verify translations.js translates every course name, field label, and note into English
  const trSrc = read('translations.js');
  const pairsMatch = trSrc.match(/const pairs=\[[\s\S]*?pairs\.sort\([\s\S]*?\);/);
  const fnMatch = trSrc.match(/function english\(s\)\{[\s\S]*?\n  \}/);
  assert.ok(pairsMatch && fnMatch, 'Could not extract english() from translations.js');
  const trSandbox = { window: {} };
  vm.createContext(trSandbox);
  vm.runInContext(`${pairsMatch[0]}\n${fnMatch[0]}\nwindow.__en = english;`, trSandbox, { filename: 'translations.js' });
  const toEn = trSandbox.window.__en;

  for (const c of builtins) {
    const enName = toEn(c.name);
    assert.doesNotMatch(enName, /Güz/i, `Untranslated course name: ${enName}`);
    const enNote = toEn(c.note);
    assert.notEqual(enNote, c.note, `Untranslated course note for ${c.name}`);
    assert.doesNotMatch(enNote, /[ğışçöüĞİŞÇÖÜ]|şablon|doğrula|sınav|katılım/i, `Residual Turkish in note for ${c.name}: ${enNote}`);
    for (const f of c.fields) {
      const enField = toEn(f[0]);
      assert.doesNotMatch(enField, /[ğışçöüĞİŞÇÖÜ]|Vize|Ödev|Katılım/i, `Residual Turkish in field "${f[0]}" of ${c.name}: ${enField}`);
    }
  }
  const roundNoteEn = toEn('Tahmini puan harf için yuvarlanır; başlangıç sınırları örnek ölçektir ve bu dersin resmî sınırları olarak doğrulanmamıştır. Sınav kaçırma ve NA koşulları ayrıca kontrol edilmelidir.');
  assert.doesNotMatch(roundNoteEn, /[ğışçöüĞİŞÇÖÜ]|yuvarlanır/i);
});
