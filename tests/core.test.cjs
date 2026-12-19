const { test } = require('node:test');
const assert = require('node:assert/strict');
const N = require('../dist/planner-core.js');
const brief = patch => ({ ...N.defaults, ...patch });
const close = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
test('default brief offers three distinct feasible alternatives', () => {
  assert.deepEqual(N.validate(brief()), []);
  const result = N.plans(brief());
  assert.deepEqual(result.errors, []);
  assert.equal(result.options.length, 3);
  assert.equal(new Set(result.options.map(p => JSON.stringify(p.rooms))).size, 3);
});
test('geometry, counts, minimum zones, circulation, selected needs and costs remain coherent', () => {
  let seed = 92817, count = 0, rejected = 0;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let sample = 0; sample < 1200; sample++) {
    const b = brief({
      width: 24 + Math.floor(rand() * 61), depth: 30 + Math.floor(rand() * 91),
      bedrooms: 1 + Math.floor(rand() * 4), bathrooms: 1 + Math.floor(rand() * 3),
      parking: rand() > .5, pooja: rand() > .5, utility: rand() > .5, accessible: rand() > .5,
      stairs: rand() > .5, courtyard: rand() > .7,
      road: ['North', 'East', 'South', 'West'][Math.floor(rand() * 4)],
      vastu: ['off', 'balanced', 'priority'][Math.floor(rand() * 3)]
    });
    const result = N.plans(b);
    if (!result.options.length) { rejected++; assert(result.errors.length); continue; }
    for (const p of result.options) {
      count++;
      assert.equal(p.rooms.filter(r => r.type === 'bedroom').length, b.bedrooms);
      assert.equal(p.rooms.filter(r => r.type === 'bath').length, b.bathrooms);
      for (const key of ['pooja', 'utility', 'stairs']) assert.equal(p.rooms.some(r => r.type === key), b[key]);
      assert.equal(p.rooms.some(r => r.type === 'court'), b.courtyard || p.id === 'court');
      assert.equal(new Set(p.rooms.map(r => r.id)).size, p.rooms.length);
      close(p.rooms.reduce((sum, r) => sum + r.w * r.d, 0), p.footprint);
      close(p.coveredArea + p.courtArea, p.footprint);
      assert(p.coveredArea > 0);
      assert(p.circulation - .75 >= (b.accessible ? 4 : 3.5));
      assert(p.frontUsed >= b.front);
      if (b.parking) assert(p.frontUsed >= 16);
      for (const r of p.rooms) {
        assert(r.x >= -1e-6 && r.y >= -1e-6);
        assert(r.x + r.w <= p.W + 1e-6 && r.y + r.d <= p.D + 1e-6);
        if (r.minW) assert(r.w >= r.minW - 1e-6 && r.d >= r.minD - 1e-6);
        for (const q of p.rooms) if (r !== q) assert(r.x + r.w <= q.x + 1e-6 || q.x + q.w <= r.x + 1e-6 || r.y + r.d <= q.y + 1e-6 || q.y + q.d <= r.y + 1e-6);
      }
      close(p.estimate.lines.reduce((sum, line) => sum + line.amount, 0), p.estimate.total);
      assert(p.estimate.lines.every(line => Number.isFinite(line.amount) && line.amount >= 0));
      assert(p.estimate.low < p.estimate.total && p.estimate.total < p.estimate.high);
    }
  }
  assert(count > 1500 && rejected > 0);
  console.log(`${count} generated alternatives verified; ${rejected} infeasible briefs correctly refused.`);
});
test('impossible briefs do not silently drop requested rooms or shrink setbacks', () => {
  const b = brief({ width: 20, depth: 25, bedrooms: 4, parking: true, stairs: true });
  const copy = structuredClone(b), result = N.plans(b);
  assert.equal(result.options.length, 0);
  assert.match(result.errors[0], /Do not reduce/);
  assert.deepEqual(b, copy);
  assert.equal(N.plans(brief({ left: 25, right: 25 })).options.length, 0);
});
test('four bedrooms and all selected needs are supported on a sufficiently large site', () => {
  const result = N.plans(brief({ width: 60, depth: 90, bedrooms: 4, bathrooms: 3, parking: true, pooja: true, utility: true, stairs: true, courtyard: true, accessible: true }));
  assert.equal(result.options.length, 3);
  assert(result.options.every(p => p.rooms.some(r => r.id === 'bed4')));
});
test('40 by 60 family brief retains bathroom access when service zones are paired', () => {
  const b = brief({ width: 40, depth: 60, bedrooms: 3, parking: true, stairs: true });
  const options = N.plans(b).options;
  assert(options.length > 0);
  for (const p of options) {
    const lobby = p.rooms.find(r => r.id === 'bath-lobby');
    if (lobby) for (const id of ['bath1', 'bath2']) {
      const bath = p.rooms.find(r => r.id === id);
      close(bath.y, lobby.y + lobby.d);
      assert.equal(bath.entry, 'front');
    }
  }
});
test('north and road direction have a real cardinal mapping', () => {
  const model = { W: 40, D: 60 }, corner = { x: 0, y: 0, w: 10, d: 10 };
  assert(N.worldPosition(corner, model, 'South').e < 0 && N.worldPosition(corner, model, 'South').n < 0);
  assert(N.worldPosition(corner, model, 'North').e > 0 && N.worldPosition(corner, model, 'North').n > 0);
  assert(N.worldPosition(corner, model, 'East').e > 0 && N.worldPosition(corner, model, 'East').n < 0);
  assert(N.worldPosition(corner, model, 'West').e < 0 && N.worldPosition(corner, model, 'West').n > 0);
  assert.equal(N.compass('East').right, 'N');
  const signatures = ['North', 'East', 'South', 'West'].map(road => JSON.stringify(N.plans(brief({ road })).options.map(p => p.rooms)));
  assert(new Set(signatures).size > 1, 'direction should change preferred zone placement');
});
test('Vaastu checks are limited, optional and recomputed rather than imported', () => {
  const off = N.plans(brief({ vastu: 'off' })).options[0];
  assert.deepEqual(off.vastu, { enabled: false, checks: [], matched: 0, total: 0 });
  const withoutPooja = N.plans(brief({ pooja: false })).options[0];
  assert.equal(withoutPooja.vastu.total, 2);
  const options = N.plans(brief({ vastu: 'priority' })).options;
  for (let i = 1; i < options.length; i++) assert(options[i - 1].vastu.matched >= options[i].vastu.matched);
});
test('estimates respond to quality, style, interiors, tax, rate and budget', () => {
  const b = brief(), model = N.plans(b).options[0], e = N.estimate(b, model);
  assert(N.estimate(brief({ quality: 'premium' }), model).total > e.total);
  assert(N.estimate(brief({ style: 'contemporary' }), model).total < e.total);
  assert(N.estimate(brief({ interiors: false }), model).total < e.total);
  close(N.estimate(brief({ tax: 18 }), model).total, e.total * 1.18);
  assert(N.estimate(brief({ baseRate: 3500 }), model).total > e.total);
  assert.equal(N.estimate(brief({ budget: 5 }), model).budgetStatus, 'over');
  assert.equal(N.estimate(brief({ budget: 1000 }), model).budgetStatus, 'within');
  assert.equal(N.estimate(brief({ budget: e.total / 100000 }), model).budgetStatus, 'close');
  assert(e.exclusions.some(x => /GST/.test(x)));
  close(e.lines.filter(l => l.category === 'construction').reduce((s, l) => s + l.amount, 0), e.construction);
});
test('parser supports Indian budget units and metre dimensions with explicit ambiguity warnings', () => {
  const p = N.parseBrief('40 by 60 ft, 3 BHK, east facing, Kochi, budget 60 lakh, pooja, parking');
  assert.equal(p.patch.width, 40); assert.equal(p.patch.depth, 60);
  assert.equal(p.patch.city, 'Kochi'); assert.equal(p.patch.budget, 60);
  assert.equal(p.patch.bedrooms, 3); assert.equal(p.patch.road, 'East');
  assert.equal(p.patch.parking, true); assert.equal(p.patch.pooja, true);
  close(N.parseBrief('9 m x 15 m, ₹1.2 crore').patch.width, 9 / .3048);
  assert.equal(N.parseBrief('9 m x 15 m, ₹1.2 crore').patch.budget, 120);
  assert.equal(N.parseBrief('30 ft x 15 m').patch.width, undefined);
  assert.equal(N.parseBrief('30 x 50 yards').patch.width, undefined);
  assert.equal(N.parseBrief('30 x 50, 5 BHK').patch.bedrooms, undefined);
  assert.equal(N.parseBrief('north-east facing').patch.road, undefined);
  assert.equal(N.parseBrief('no west facing rooms, east facing entrance').patch.road, undefined);
  assert.equal(N.parseBrief('no parking').patch.parking, undefined);
});
test('strict validation rejects malicious, missing, fractional and nonfinite inputs', () => {
  assert(N.validate(null).length);
  for (const patch of [{ width: NaN }, { width: Infinity }, { baseRate: -1 }, { budget: '50' }, { bedrooms: 1.5 }, { bathrooms: 0 }, { road: 'North-East' }, { style: '__proto__' }, { parking: 'yes' }, { notes: 'a'.repeat(2001) }, { name: '' }, { city: 'Atlantis' }]) {
    assert(N.validate(brief(patch)).length, JSON.stringify(patch));
    assert.equal(N.plans(brief(patch)).options.length, 0);
  }
});
test('portable project roundtrip validates, strips extras and never trusts computed data', () => {
  const p = N.project(brief({ notes: '<img src=x onerror=alert(1)>' }), 'court', ['title', 'fake', 'survey', 'title']);
  const raw = { ...p, estimate: { total: 1 }, brief: { ...p.brief, unknownField: true }, completed: ['title', 'survey'] };
  const imported = N.importProject(JSON.stringify(raw));
  assert.notEqual(imported.id, p.id);
  assert.deepEqual(imported.completed, ['title', 'survey']);
  assert.equal(imported.optionId, 'court');
  assert.equal(imported.estimate, undefined);
  assert.equal(imported.brief.unknownField, undefined);
  assert.equal(imported.brief.notes, p.brief.notes);
  for (const data of ['null', '{}', '{"version":1}', 'not JSON', 'a'.repeat(100001), JSON.stringify({ ...p, completed: [null] }), JSON.stringify({ ...p, brief: { ...p.brief, width: -3 } })]) assert.throws(() => N.importProject(data));
});
test('metre display and Indian money formatting remain consistent', () => {
  assert.equal(N.measure(30, 'm'), 9.14);
  assert.equal(N.measure(30, 'ft'), 30);
  assert.equal(N.money(3500000, true), '₹35.0L');
  assert.match(N.money(3500000), /35,00,000/);
});
