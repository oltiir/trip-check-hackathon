const fs = require('fs');
const mk = t => ({ tag: t, kids: [], attrs: {}, ev: {}, textContent: '', style: {},
  setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.ev[k] = f; }, append(...k) { this.kids.push(...k); }, replaceChildren(...k) { this.kids = k; } });
const els = { nav: mk('nav'), main: mk('main'), clock: mk('div') }, store = {};
global.document = { createElement: mk, createElementNS: (ns, t) => mk(t), getElementById: id => els[id], addEventListener() {}, hidden: false, body: Object.assign(mk('body'), { dataset: { page: 'rider' } }) };
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
global.location = { hash: '#ride', search: '?rider=tester&stop=1' }; global.history = { replaceState() {} };
const B = 'http://127.0.0.1:' + (process.env.PORT || 8770), F = global.fetch; global.fetch = (u, o) => F(B + u, o);
global.setInterval = () => {};
eval(fs.readFileSync(__dirname + '/app.js', 'utf8') + '\nglobal.T = { post, poll, where: w => { myWhere = w; openTrip = null; mapOpen = false; return poll(); }, dev: d => { dDev = d; notThis = false; render(); }, go: t => { tab = t; render(); }, st: () => S, forget: () => { asked = {}; } };');
const text = e => typeof e === 'string' ? e : (e.textContent || '') + ' ' + e.kids.map(text).join(' ');
const find = (label) => { const out = []; (function w(e) { if (typeof e === 'string') return; if (e.tag === 'button' && text(e).includes(label)) out.push(e); e.kids.forEach(w); })(els.main); return out; };
const byK = k => { let out = null; (function w(e) { if (typeof e === 'string' || out) return; if (e.attrs['data-k'] === k) out = e; e.kids.forEach(w); })(els.main); return out; };
const clickK = async k => { const b = byK(k); if (!b) throw new Error('no button with key ' + k); b.ev.click(); await new Promise(r => setTimeout(r, 250)); await T.poll(); };
const hasNot = s => { if (text(els.main).includes(s)) throw new Error('should not show: ' + s); };
const click = async label => { const b = find(label)[0]; if (!b) throw new Error('no button: ' + label + '\n' + text(els.main).slice(0, 600)); b.ev.click(); await new Promise(r => setTimeout(r, 250)); await T.poll(); };
const sch = (id, i) => T.st().trips.find(t => t.id === id).stops[i].sched;   // timetable times come from the server (real stop times when data/live-stops.tsv exists)
const plus = (hm, m) => { const x = +hm.slice(0, 2) * 60 + +hm.slice(3) + m; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
const has = s => { if (!text(els.main).includes(s)) throw new Error('missing text: ' + s + '\n--- ' + text(els.main).replace(/\s+/g, ' ').slice(0, 1500)); };
(async () => {
  await T.post('/api/reset'); await T.post('/api/clock', { at: '14:00', speed: 0 });
  for (const t of ['board', 'driver', 'ride']) { T.go(t); if (text(els.main).length < (t === 'driver' ? 40 : 400)) throw new Error(t + ' empty'); }
  const su = sch(1797, 1);                      // the 14:05 Sharri bus at Suharekë
  await T.post('/api/clock', { at: plus(su, -40) }); await click('Sharri'); has('Stops'); hasNot('I am taking this bus from Suharekë'); if (byK('take1797')) throw new Error('take button 40 min early');   // (a) more than 30 min away: no button
  if (typeof await T.post('/api/intent', { rider: 'tester', trip: 1797, stop: 1 }) !== 'string') throw new Error('early intent accepted');   // (b) the server says no
  await T.post('/api/clock', { at: plus(su, -10) }); await click('I am taking this bus from Suharekë'); has('Are you taking this bus?'); await click('Cancel');
  if (T.st().me?.trip) throw new Error('Cancel recorded an intent');   // (c)
  await click('I am taking this bus from Suharekë'); await click('Yes, I am taking it'); has('You are taking this bus.');
  await clickK('boxx'); hasNot('You are taking this bus.'); if (T.st().me?.trip !== 1797) throw new Error('closing the box cancelled the intent');   // x hides, sends nothing has(`We will ask you at ${su}`);
  await T.post('/api/clock', { at: plus(su, 2) }); has(`Is the ${su} bus at Suharekë?`);
  await click('Not here yet'); has('late so far'); if (T.st().trips[4].status !== 'wait') throw new Error('status ' + T.st().trips[4].status);
  await T.post('/api/clock', { at: plus(su, 18) }); has('Did it come in the end?');
  for (const l of ['Came on time', 'Came late', 'Another bus came', 'Never came', 'I did not take it']) has(l); hasNot('Yes, I am on it'); hasNot('No, it never came');   // after the bus time: the four answers
  await click('Another bus came'); has('Which one?'); { const ref = T.st().trips.find(x => x.id === 1797).stops[1].schedMin, want = T.st().trips.filter(x => x.id !== 1797 && !x.hidden && Math.abs(x.stops[1].schedMin - ref) <= 60).map(x => x.stops[1].sched + ' ' + x.op),
    got = find('').map(text).map(x => x.replace(/\s+/g, ' ').trim()).filter((x, i, a) => /^\d\d:\d\d /.test(x) && a.indexOf(x) === i);   // the box and the strip both list them; only departures within 60 min of mine
    if (!want.length || want.length === T.st().trips.length - 1 || got.join('|') !== want.join('|')) throw new Error('other buses: ' + got + ' vs ' + want); has('A bus not on this list'); }
  await click('A bus not on this list'); { const a = T.st().trips[4].answers; if (a.other_bus !== 1 || T.st().trips[4].no) throw new Error('other bus not recorded ' + JSON.stringify(a)); }
  T.forget(); await T.poll(); await click('Came late'); has('About how late?'); await click('15 min'); has('Thank you'); { const a = T.st().trips[4].answers; if (a.late !== 1 || a.lateMin !== 15 || a.other_bus) throw new Error('late 15 not recorded ' + JSON.stringify(a)); }
  await T.post('/api/answer', { rider: 'r2', trip: 1797, stop: 1, kind: 'other_bus', other_trip: null }); T.go('board'); has('1 late (15 min) · 1 another bus'); T.go('ride');   // the staff board line
  T.forget(); await T.post('/api/answer', { rider: 'tester', trip: 1797, stop: 1, kind: 'never' }); T.forget(); await T.poll();
  await click('Never came'); has('Counted as "did not come"');
  await T.post('/api/crowd', { trip: 1797, stop: 1, n: 1, a: 'no' }); if (T.st().trips[4].status !== 'missing') throw new Error('status ' + T.st().trips[4].status);
  // bus device: nothing to tap; the screen goes from "at the station" to "on the road" by itself
  await T.post('/api/reset'); await T.post('/api/clock', { at: '13:40', speed: 0 }); T.go('driver'); has('Which company is this bus?');
  await T.post('/api/demo', { trip: 517, late: 9 }); await T.post('/api/demo', { trip: 1066, late: 0, stall: 1 });
  await click('Halimaj Reisen'); has('Start'); has('Start once. The page finds your departure by itself.');
  for (const op of T.st().operators) if (op !== 'Halimaj Reisen') hasNot(op);   // one operator's bus: no other operator, no trip list
  if ((text(els.main).match(/\b\d\d:\d\d\b/g) || []).length > 4) throw new Error('the driver page lists departures');
  T.dev('demo517'); has('Në stacion · Prizren'); has('nisja e radhës 13:45');
  if (['NIS', 'Start', 'PËRFUNDO'].some(l => find(l).length)) throw new Error('the device view has a start or end button');
  await T.post('/api/clock', { at: '14:10' }); has('Në rrugë · 9 min vonesë'); await click('Not this trip');
  if (find('·').filter(b => /\d\d:\d\d/.test(text(b))).length > 4) throw new Error('more than 4 departures offered'); has('None of these'); T.dev('demo517'); has('Ndalesa tjetër'); has('Lidhur automatikisht me nisjen 13:45 (u largua nga stacioni 13:54)');
  // the rider list: a "Live map" button only on a bus with a live position; it opens the details with the map open
  T.go('ride'); for (const w of ['prototype', 'Demo', 'View as']) hasNot(w);
  T.go('board'); if (byK('demo517') || find('Demo').length) throw new Error('a Demo button on the staff board');
  T.go('ride'); if (!/Live map/.test(text(byK('lm517') || '')) || !/Route and stops/.test(text(byK('lm1797') || ''))) throw new Error('Live map on the live bus, Route and stops on the others');
  await clickK('lm517'); has('Close the map');
  { const p = T.st().trips.find(x => x.id === 517).pos, g = (function w(e) { return typeof e === 'string' ? null : e.tag === 'a' && e.attrs.href?.startsWith('https://www.google.com/maps/dir/') ? e : e.kids.reduce((f, k) => f || w(k), null); })(els.main);
    if (!g || !g.attrs.href.includes(`origin=${p.lat},${p.lon}`)) throw new Error('Live map: no Google Maps link from the bus'); }
  T.go('driver');
  // "not running today" is one quiet link with a second tap, and can be undone
  await click('Nuk qarkullon sot?'); if (T.st().trips[3].off) throw new Error('off on the first tap');
  await click('Po, nuk qarkullon'); has('Shënuar'); await click('Zhbëj'); if (T.st().trips[3].off) throw new Error('undo did not clear');
  // a bus standing still on the road gets a badge on the board
  await T.post('/api/clock', { at: '14:16' }); T.go('board'); has('stopped'); has('Standing still for');
  T.go('ride'); await click('‹ Back'); await click('Halimaj'); await click('I am taking this bus from Suharekë'); await click('Yes, I am taking it'); has('On its way: at Suharekë about'); has('Nothing to answer');
  await click('‹ Back');
  // a bus that stays at the station: "Has not left" on the board, and the rider is still asked
  T.forget();   // this rider answered for the Sharri bus earlier in the run; a reset clears the server, not the page
  await T.post('/api/demo', { trip: 1797, late: 60 }); const su2 = sch(1797, 1); await T.post('/api/clock', { at: plus(sch(1797, 0), 30) });
  T.go('board'); has('Has not left'); T.go('ride'); hasNot('Riders reported on'); await click('Sharri'); has('Has not left Prizren yet'); hasNot('Riders reported on');
  await click('I am taking this bus from Suharekë'); await click('Yes, I am taking it'); await T.post('/api/clock', { at: plus(su2, 2) }); has(`Is the ${su2} bus at Suharekë?`); await click('‹ Back');
  T.go('board'); has('What gets written down today');
  // inbox: riders say the 14:05 Sharri (an open case) did not come, staff approve one recommendation, riders no longer see it
  await T.post('/api/reset'); await T.post('/api/clock', { at: plus(sch(1797, 0), 19), speed: 0 }); await T.post('/api/crowd', { trip: 1797, stop: 0, n: 2, a: 'no' });
  T.go('board'); has('Needs your OK'); has('Stop showing the 14:05 Sharri bus to riders on Sundays'); hasNot('Proposed edits'); hasNot('call the'); await clickK('okhide-1797'); has('hidden from riders');
  if (!T.st().trips[4].hidden) throw new Error('not hidden after approve');
  has('Done automatically today'); has('Message to the operator'); has('Sent by SMS or Viber.');
  T.go('ride'); await clickK('prev'); const r = text(els.main), h = r.indexOf('1 departure is not running today.');
  if (h < 0 || r.includes('Sharri') || r.includes('Not running on Sundays') || r.includes('Riders reported on')) throw new Error('Sharri still listed for riders\n' + r.replace(/\s+/g, ' ').slice(0, 1500));
  // rider list: sorted by the time at my stop; buses gone more than 30 minutes ago (no phone) sit under "Previous lines" (opened), before the upcoming ones and the taken-off ones
  const e = r.indexOf('Previous lines'), [a, b] = [2735, 18904].map(id => r.indexOf(sch(id, 1))), later = r.indexOf(sch(1133, 1));
  if (!(e >= 0 && e < Math.min(a, b) && Math.max(a, b) < later && later < h && (sch(2735, 1) < sch(18904, 1)) === (a < b))) throw new Error('rider list order\n' + r.replace(/\s+/g, ' ').slice(0, 1500));
  // road view: a map and the report buttons; a jam needs a second rider before it counts, then the board shows +10
  await T.post('/api/reset'); await T.post('/api/clock', { at: '14:00', speed: 0 }); T.go('road'); has('The road right now');
  if (!(function w(e) { return typeof e !== 'string' && (e.tag === 'svg' || e.kids.some(w)); })(els.main)) throw new Error('no map');
  hasNot('Report as a rider'); hasNot('What do you see?'); has('Reports from riders'); has('No reports in the last 30 minutes.');   // staff page: read-only
  // the rider reports from the trip details on rider.html: the four road kinds only
  T.go('ride'); await clickK('r517'); await click('Report something on the road');
  for (const k of ['Heavy traffic', 'Accident or road blocked', 'The bus took another road', 'The bus passed without stopping']) has(k); hasNot('My bus came');
  await clickK('rw2'); await click('Heavy traffic'); has('Thank you. Others nearby can confirm it.'); has('your report');
  T.go('road'); has('Reports from riders'); has('1 rider, waiting for a second');
  T.go('board'); if (text(els.main).includes('+10')) throw new Error('one report already counts');
  await T.post('/api/confirm', { rider: 'other', id: T.st().reports[0].id, still: true }); has('+10'); has('Road now: Shtime → Lipjan 10 min slower, reported by riders'); T.go('road'); has('confirmed by 2 riders');
  // rider waiting at Prishtina Mall: every time lies between Lipjan's and Prishtinë's
  T.go('ride'); await click('Prishtina Mall'); has('Sun, Dec 13');
  for (const x of T.st().trips) { const h = x.here; if (!h || !(x.stops[3].schedMin < h.schedMin && h.schedMin < x.stops[4].schedMin)) throw new Error('mall time ' + JSON.stringify(h)); has(h.sched); }
  // rider fallback: no device on the 13:00 Bres Turs, a rider on board shares; staff get one alert with one action
  await T.post('/api/reset'); await T.post('/api/clock', { at: '13:20', speed: 0 }); await T.post('/api/demo', { trip: 18904, riderGps: true });
  T.go('ride'); await click('Suharekë'); has('No signal from the bus. A rider on board is sharing location.');
  T.go('board'); has("rider's phone"); has('13:00 Bres Turs: no bus device on this bus, riders are the source today'); hasNot('No GPS from');   // no device: nothing to check
  await T.post('/api/device', { operator: 'Bres Turs' });   // the operator has a device, but it sends nothing: now there is something to check
  has('No GPS from the 13:00 Bres Turs bus, riders are on board'); has('The bus device has sent nothing yet.'); await click('Mark the device for a check'); has('On the list for a check');
  T.go('ride'); await click('Bres Turs'); await click('See it on the map'); has("Position from a rider's phone on board"); has('You');
  if (!(function w(e) { return typeof e !== 'string' && (e.tag === 'svg' || e.kids.some(w)); })(els.main)) throw new Error('no map in the rider view');
  const pos = T.st().trips.find(x => x.id === 18904).pos, gm = (function w(e) { return typeof e === 'string' ? null : e.tag === 'a' && e.attrs.href?.startsWith('https://www.google.com/maps/dir/') ? e : e.kids.reduce((f, k) => f || w(k), null); })(els.main);
  if (!pos || !gm || !gm.attrs.href.includes(`origin=${pos.lat},${pos.lon}`)) throw new Error('no Google Maps link from the bus position: ' + (gm && gm.attrs.href));   // the one external link, from the bus to my stop
  await click('Close the map'); has('Stops'); await click('‹ Back');
  // after "I am on it" on a bus with no device: the share card, and on 2735 (not checked for 367 days) the time question
  await click('Arbëria Turist'); await click('I am taking this bus from Suharekë'); await click('Yes, I am taking it'); await T.post('/api/clock', { at: plus(sch(2735, 1), 1) }); await click('I am on it');
  has("The bus's GPS is off"); has('Share your location until you get off, so others can see where the bus is.'); has('Only for this trip. It stops by itself at the last stop.');
  has('Did the bus leave at about 13:00?'); has('This time was last checked over a year ago.'); await clickK('tclater'); has('Thank you.');
  await click('Share until I get off'); has('Sharing your location for this trip');
  const [la, lo] = [42.3668, 20.8470]; const pr = await T.post('/api/ping', { rider: 'tester', trip: 2735, lat: la, lon: lo }); if (!pr?.ok) throw new Error('ping refused: ' + pr);   // a point 10% of the way from Suharekë to Shtime
  if (T.st().trips[1].source !== 'rider-gps') throw new Error('rider phone not used: ' + T.st().trips[1].source);
  await click('Stop sharing'); if (T.st().me.sharing.length) throw new Error('still sharing');
  T.go('board'); has('The next 3 riders on board will be asked too'); has('not checked for 367 days');
  // a time edit: three simulated Sundays and today's late device run on 517
  await T.post('/api/reset'); await T.post('/api/clock', { at: '13:40', speed: 0 }); await T.post('/api/demo', { trip: 517, late: 9 }); await T.post('/api/clock', { at: '14:05' });
  T.go('board'); has('Change 13:45 to 13:54 on Sundays (4 of 4 Sundays measured)'); await click('Approve: change to 13:54');
  if (T.st().trips[3].dep !== '13:54') throw new Error('time not changed');
  // the strip: only for a rider who confirmed a bus whose time has passed; outside the cards; "Yes" removes it and the bus is seen
  const inCard = k => { let r = null; (function w(e, c) { if (typeof e === 'string' || r !== null) return; if (e.attrs['data-k'] === k) r = c; e.kids.forEach(x => w(x, c || !!e.attrs['data-trip'])); })(els.main, false); return r; };
  await T.post('/api/reset'); T.forget(); const s5 = sch(1797, 1); await T.post('/api/clock', { at: plus(s5, 40), speed: 0 }); T.go('ride');
  if (byK('strip-on_time')) throw new Error('a strip for a rider who confirmed nothing');
  await T.post('/api/clock', { at: plus(s5, -10) }); await clickK('take1797'); await click('Yes, I am taking it'); await T.post('/api/clock', { at: plus(s5, 40) });
  if (!/did it come/i.test(text(els.main)) || inCard('strip-on_time') !== false) throw new Error('no strip outside the cards\n' + text(els.main).replace(/\s+/g, ' ').slice(0, 800));
  hasNot('(from the bus device)');   // no device on this bus: the question, not the note
  await clickK('strip-on_time'); has('Thanks. Counted as: it came.'); if (T.st().trips[4].status !== 'seen') throw new Error('strip yes not counted: ' + T.st().trips[4].status);
  if (byK('strip-on_time')) throw new Error('strip still asking after the answer');
  // a bus device passed my stop: no question, a quiet note
  await T.post('/api/reset'); T.forget(); await T.post('/api/clock', { at: '13:40', speed: 0 }); await T.post('/api/demo', { trip: 517, late: 9 });
  await T.post('/api/clock', { at: plus(sch(517, 1), -15) }); await clickK('take517'); await click('Yes, I am taking it'); await T.post('/api/clock', { at: '15:45' });
  if (byK('strip-on_time')) throw new Error('asked although the device passed the stop'); has(`Your ${sch(517, 1)} bus passed Suharekë at`); has('(from the bus device)');
  await T.post('/api/reset'); await T.post('/api/clock', { at: '14:00', speed: 0 });   // a phone on driver.html: a real fix for 517 makes it live
  const dv = await T.post('/api/device', { trip: 517 }); const g0 = T.st().geo.stops[1]; await T.post('/api/ping', { device: dv.device, lat: g0.lat + .01, lon: g0.lon + .01 });
  if (!T.st().trips.find(x => x.id === 517).pos?.live) throw new Error('a real fix did not give 517 a live position');
  // the full-screen "Map of all buses": me and the bus that reaches me next; none live: says so; closing unlocks the page
  const cls = c => { let r = null; (function w(e) { if (typeof e === 'string' || r) return; if ((e.attrs.class || '').split(' ').includes(c)) r = e; e.kids.forEach(w); })(els.main); return r; };
  const id = op => T.st().trips.find(x => x.op === op).id;
  await T.post('/api/reset'); await T.post('/api/clock', { at: '13:20', speed: 0 }); await T.where(2); T.go('ride');
  await clickK('allmap'); if (!cls('tc-full') || !text(cls('tc-mcard')).includes('No bus is sending its position right now.')) throw new Error('empty map card');
  if (document.body.style.overflow !== 'hidden') throw new Error('page not locked'); await clickK('mapclose');
  if (cls('tc-full') || document.body.style.overflow) throw new Error('map not closed');
  await T.post('/api/demo', { trip: id('Mir Tours'), late: 0 }); await T.post('/api/clock', { at: '13:40' }); await T.post('/api/demo', { trip: 517, late: 9 });
  await T.post('/api/clock', { at: plus(sch(id('Mir Tours'), 2), 8) });
  if (!(T.st().trips.find(x => x.id === id('Mir Tours')).p > T.st().cum[2]) || !(T.st().trips.find(x => x.id === 517).p < T.st().cum[2])) throw new Error('scene: Mir past Shtime, 517 before it');
  await clickK('allmap'); const card = text(cls('tc-mcard'));
  if (!card.includes('13:45 Halimaj Reisen') || !/km from you/.test(card) || !card.includes('Mir Tours')) throw new Error('closest bus: ' + card);
  await clickK('mapclose');
  await T.post('/api/reset'); console.log('ok: full-screen map shows me and the bus that reaches me next; answer strip for a confirmed past bus only; real fix from driver.html moves 517; rider is asked, late-so-far, asked again, counted; bus device: at the station then on the road with no tap, matched by itself; not-running needs two taps and undoes; stopped badge; held bus and the rider still asked; rider not asked when the device knows; approving a hide takes the bus off the rider list; rider list sorted, gone buses under "Previous lines"; no case note on rider screens; road map and reports, a confirmed jam shows on the board; waiting at Prishtina Mall; rider fallback labelled, a bus without a device only logged, gps_off alert and check when the operator device is silent, live map button, rider map, share card and sharing, stale-time question, time edit approved');
  process.exit(0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
