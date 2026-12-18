// stub DOM: run the page script, tap every operator answer, approve and undo on the Team tab, check what the rider page lists
const fs = require('fs'), dir = process.argv[2];
const mk = t => ({ tag: t, kids: [], attrs: {}, ev: {}, textContent: '', style: {},
  setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.ev[k] = f; },
  append(...k) { this.kids.push(...k); }, replaceChildren(...k) { this.kids = k; }, querySelector() { return null; }, focus() {} });
const els = { nav: mk('nav'), main: mk('main') }, store = {};
global.document = { createElement: mk, getElementById: id => els[id], activeElement: null };
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
global.location = { hash: '' }; global.history = { replaceState() {} }; global.navigator = {}; global.window = global;
global.addEventListener = () => {};
eval(fs.readFileSync(dir + '/data.js', 'utf8'));
const html = fs.readFileSync(dir + '/index.html', 'utf8');
eval(html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')) + `
global.go = t => { tab = t; render(); }; global.pick = o => { oOp = o; }; global.sub = (s, r) => { tSub = s; if (r) tRun = r; };
global.R = (r, d, s) => { rRoute = r; rDay = d; rStaff = s; rAll = true; };
global.reset = () => { for (const o of [answers, staff]) for (const k in o) delete o[k]; };`);
const text = e => typeof e === 'string' ? e : (e.textContent || '') + ' ' + e.kids.map(text).join(' ');
const all = (e, f, out = []) => { if (e && typeof e === 'object') { if (f(e)) out.push(e); e.kids.forEach(k => all(k, f, out)); } return out; };
const fail = m => { throw new Error(m); };
for (const t of ['team', 'operator', 'rider', 'proof', 'changes']) { go(t); const x = text(els.main); if (x.length < 500) fail(t + ' is empty');
  if (/prototype|view as/i.test(x + html.slice(html.indexOf('<body'), html.indexOf('<script')))) fail(t + ' still says prototype or View as');
  if (!x.includes('Messages to operators, timetable edits and hides are not sent to Travel.')) fail(t + ' has no line on what is not real'); }
const D = global.DATA; let taps = 0;
for (const op of new Set(D.cases.map(c => c.op))) { pick(op); go('operator');
  const n = all(els.main, e => e.attrs['data-answer']).length; if (n % 3 || !n) fail('answers ' + op);
  for (let i = 0; i < n; i++) { all(els.main, e => e.attrs['data-answer'])[i].ev.click(); taps++;
    if (!all(els.main, e => 'data-result' in e.attrs).length) fail('no result after tap'); } }
reset();
const find = (c) => D.cases.find(x => x.trip === c[0] && x.dt === c[1]);
const answer = (c, v) => { pick(c.op); go('operator'); all(els.main, e => e.attrs['data-answer'])[D.cases.filter(x => x.op === c.op).indexOf(c) * 3 + v].ev.click(); };
const listed = (route, day, trip, staffOn = false) => { R(route, day, staffOn); go('rider');
  const r = text(els.main).toLowerCase(); if (!staffOn && /reported on|of the last 6/.test(r)) fail('rider sees report history');
  return all(els.main, e => e.attrs['data-trip'] === trip).length > 0; };
// the Team tab has three sub-tabs (and three groups under "Running by itself"): find the row wherever it is.
// A "Hide..." button opens the confirm dialog; press its "Hide" to do what the click did before.
const teamBtn = (c, label) => { let row;
  for (const [s, r] of [['need'], ['hidden'], ['run', 'ask'], ['run', 'auto'], ['run', 'watch']]) { sub(s, r); go('team'); row = all(els.main, e => e.attrs['data-key'] === c.trip + '-' + c.dt)[0]; if (row) break; }
  if (!row) fail('no team row ' + c.trip);
  (all(row, e => e.tag === 'button' && e.textContent.startsWith(label))[0] || fail(label + ' missing on ' + c.trip)).ev.click();
  const dlg = all(els.main, e => 'data-confirm' in e.attrs)[0];
  if (label.startsWith('Hide')) { if (!dlg) fail('no confirm dialog for ' + label);
    if (!text(dlg).includes(`Riders stop seeing the ${c.dep} ${c.op} bus on`)) fail('confirm text');
    if (c.bk && !text(dlg).includes('This also stops ticket sales for this departure on')) fail('sold trip: confirm must say sales stop');
    all(dlg, e => 'data-ok' in e.attrs)[0].ev.click(); if (all(els.main, e => 'data-confirm' in e.attrs).length) fail('dialog stays open'); } };
// approve and undo on the Team tab: Halimaj 13:45 Sunday, a trip we sell, reported on 3 of 6 Sundays
const h = find([517, 'sun']); if (h.stage !== 'approve') fail('517 should need an OK');
if (!listed('Prizren', 'sun', 517)) fail('517 should be listed before approval');
teamBtn(h, 'Hide on Sundays');
if (listed('Prizren', 'sun', 517)) fail('approved 517 still listed');
if (!listed('Prizren', 'sun', 517, true)) fail('staff view does not list hidden 517');
if (!/reported on 3 of the last 6 sundays/.test(text(els.main).toLowerCase())) fail('staff view has no reason');
teamBtn(h, 'Undo'); if (!listed('Prizren', 'sun', 517)) fail('undo did not bring 517 back');
// auto-hidden trip (not sold, 4 of 6) can be undone
const a = D.cases.find(c => c.stage === 'hidden'); teamBtn(a, 'Undo'); sub('run', 'auto'); go('team');
if (text(all(els.main, e => e.attrs['data-group'] === 'auto')[0]).trim() !== 'Hidden automatically 0') fail('auto undo');
// "Not now" sends a case back to riders asked; the three tab labels keep their wording and counts
sub('need'); go('team'); if (!/Needs your OK \(\d+\)/.test(text(els.main)) || !/Hidden from riders \(\d+\)/.test(text(els.main)) || !/Being watched \(\d+\)/.test(text(els.main))) fail('tab labels');
// operator "no": hidden at once when we do not sell it, needs a click when we sell it; "runs" keeps it listed with no note
const s = find([1438, 'sat']); if (s.bk) fail('1438 should not be sold');
answer(s, 1); if (listed('Prizren', 'sat', 1438)) fail('"no" on an unsold trip should hide it');
answer(s, 0); if (!listed('Prizren', 'sat', 1438)) fail('"runs" should list it');
answer(h, 1); if (!listed('Prizren', 'sun', 517)) fail('"no" on a sold trip needs a staff click first');
teamBtn(h, 'Hide'); if (listed('Prizren', 'sun', 517)) fail('approve after "no" should hide');
for (const r of ['Prizren', 'Pejë']) for (const d of ['wd', 'sat', 'sun']) listed(r, d, 0);
console.log('ok', taps, 'taps');
