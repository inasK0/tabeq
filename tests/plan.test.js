import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_PLAN, LIMITS, cleanPlan, estimate, readPlan, writePlan } from '../src/plan.js';
import { content } from '../src/content.js';

test('plans stay within the limits', () => {
  const plan = cleanPlan({ floors: 99, width: -4, depth: 'x', facade: 'gold' });
  assert.deepEqual(plan, { floors: LIMITS.floors[1], width: LIMITS.width[0], depth: LIMITS.depth[0], facade: 'glass', garden: false, finish: 'good' });
});

test('a shared link gives the same plan back', () => {
  assert.deepEqual(readPlan(writePlan(FIRST_PLAN)), FIRST_PLAN);
  assert.equal(readPlan('nonsense'), null);
  assert.equal(readPlan(null), null);
});

test('more floors never finish sooner', () => {
  let last = 0;
  for (let floors = LIMITS.floors[0]; floors <= LIMITS.floors[1]; floors++) {
    const { months } = estimate({ ...FIRST_PLAN, floors });
    assert.ok(months >= last);
    last = months;
  }
});

test('the schedule ends when its last phase ends', () => {
  const { months, phases } = estimate(FIRST_PLAN);
  assert.equal(months, Math.max(...phases.map((p) => p.start + p.length)));
});

test('both languages have the same text', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);
  assert.deepEqual(shape(content.ar), shape(content.en));
});

test('a better finish or a bigger home never costs less', () => {
  const price = (change) => estimate({ ...FIRST_PLAN, ...change }).low;
  assert.ok(price({ finish: 'standard' }) < price({ finish: 'good' }) && price({ finish: 'good' }) < price({ finish: 'premium' }));
  assert.ok(price({ floors: 1 }) < price({ floors: 2 }) && price({ width: 2 }) < price({ width: 3 }));
});
