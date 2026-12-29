// The numbers behind "What will it cost?". One bay is 5 by 5 metres of a home.
export const LIMITS = { floors: [1, 4], width: [2, 5], depth: [2, 4] };
export const FACADES = ['glass', 'stone', 'fins'];
export const FINISHES = ['standard', 'good', 'premium'];
export const FIRST_PLAN = { floors: 2, width: 3, depth: 2, facade: 'stone', garden: true, finish: 'good' };

// Invented prices for this concept, in US dollars per square metre.
const RATE = { standard: 450, good: 620, premium: 900 };
const FACADE_RATE = { glass: 90, stone: 60, fins: 75 };
const GARDEN_RATE = 85;
const BAY = 25;
export const HERO_PLAN = { floors: 9, width: 5, depth: 4, facade: 'fins', garden: true };

const clamp = (value, [low, high]) => Math.min(high, Math.max(low, Math.round(Number(value) || low)));

export function cleanPlan(plan) {
  return {
    floors: clamp(plan.floors, LIMITS.floors), width: clamp(plan.width, LIMITS.width), depth: clamp(plan.depth, LIMITS.depth),
    facade: FACADES.includes(plan.facade) ? plan.facade : 'glass', garden: Boolean(plan.garden),
    finish: FINISHES.includes(plan.finish) ? plan.finish : 'good',
  };
}

// Rough area, price range and schedule in months. Teams overlap, as on a real site.
export function estimate(plan) {
  const { floors, width, depth, facade, garden, finish } = cleanPlan(plan);
  const roof = width * depth * BAY;
  const area = floors * roof;
  const cost = area * (RATE[finish] + FACADE_RATE[facade]) + (garden ? roof * GARDEN_RATE : 0);
  const near = (value) => Math.round(value / 1000) * 1000;
  const design = 2;
  const ground = Math.round(1 + roof / 300);
  const frame = 1 + floors;
  const skin = 1 + Math.ceil(floors / 2);
  const inside = { standard: 2, good: 3, premium: 4 }[finish] + Math.floor(area / 400) + (garden ? 1 : 0);
  const phases = [
    { id: 'design', start: 0, length: design },
    { id: 'ground', start: design, length: ground },
    { id: 'frame', start: design + ground, length: frame },
    { id: 'skin', start: design + ground + frame - 1, length: skin },
  ];
  const closed = design + ground + frame - 1 + skin;
  phases.push({ id: 'finish', start: closed - 1, length: inside });
  return { area, low: near(cost * 0.9), high: near(cost * 1.1), months: closed - 1 + inside, phases };
}

export const writePlan = (plan) => {
  const p = cleanPlan(plan);
  return [p.floors, p.width, p.depth, p.facade, p.garden ? 'garden' : 'plain', p.finish].join('-');
};

export function readPlan(text) {
  const [floors, width, depth, facade, top, finish] = String(text ?? '').split('-');
  return FACADES.includes(facade) ? cleanPlan({ floors, width, depth, facade, garden: top === 'garden', finish }) : null;
}
