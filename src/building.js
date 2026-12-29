// The live 3D building. One number, `built`, runs from 0 (an empty plot) to 1 (finished).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const BAY = 3;
const STOREY = 1.8;
const clamp = (v) => Math.min(1, Math.max(0, v));
const between = (v, a, b) => clamp((v - a) / (b - a));
const ease = (t) => 1 - (1 - t) ** 3;
const mix = (a, b, t) => a + (b - a) * t;

function random(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const maker = new THREE.PMREMGenerator(renderer);
  scene.environment = maker.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 900);

  const sun = new THREE.DirectionalLight('#fff1d8', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  const sky = new THREE.HemisphereLight('#dbe9f5', '#9a9890', 0.9);
  const door = new THREE.PointLight('#ffb765', 0, 40, 1.4);
  scene.add(sun, sun.target, sky, door);

  const shade = new THREE.Mesh(new THREE.CircleGeometry(160, 48), new THREE.ShadowMaterial({ opacity: 0.24 }));
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(shade);

  const paint = (color, rest = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...rest });
  const look = {
    concrete: paint('#a9a8a2'), white: paint('#dedbd3', { roughness: 0.7 }), stone: paint('#cdb792', { roughness: 0.9 }), dark: paint('#2a2d30', { metalness: 0.5, roughness: 0.4 }),
    glass: paint('#9fc1cc', { transparent: true, opacity: 0.42, metalness: 0.75, roughness: 0.06, depthWrite: false }),
    yellow: paint('#ffd21f', { roughness: 0.5 }), leaf: paint('#5f7f3f', { roughness: 0.9, flatShading: true }), bark: paint('#6b523c'),
    room: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide }),
    line: new THREE.LineBasicMaterial({ color: '#2c5cff', transparent: true }),
  };

  const cube = new THREE.BoxGeometry(1, 1, 1);
  const flat = new THREE.PlaneGeometry(1, 1);
  const crown = new THREE.IcosahedronGeometry(1, 1);
  const holder = new THREE.Object3D();
  let world = null;
  let parts = [];
  let plan = null;
  let size = { w: 1, d: 1, h: 1 };
  const state = { built: 0, night: 0, turn: 0.72, drag: 0, side: 0, lift: 0, fit: 1 };
  const goal = { ...state };
  let frame = 0;
  let shown = true;

  // Many copies of one shape. `place` says where copy i is when `built` is p.
  function many(shape, material, count, place, shadow = true) {
    const mesh = new THREE.InstancedMesh(shape, material, Math.max(1, count));
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    mesh.frustumCulled = false;
    world.add(mesh);
    parts.push((p) => {
      for (let i = 0; i < count; i++) {
        holder.rotation.set(0, 0, 0);
        place(i, p, holder);
        // Copies that have not arrived yet are hidden, or they would show as specks.
        if (holder.scale.x < 0.004 || holder.scale.y < 0.004) holder.scale.setScalar(0);
        holder.updateMatrix();
        mesh.setMatrixAt(i, holder.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
    return mesh;
  }

  function setPlan(next) {
    if (world) {
      scene.remove(world);
      world.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.isLineSegments) o.geometry.dispose(); });
    }
    plan = next;
    parts = [];
    world = new THREE.Group();
    scene.add(world);
    const { floors: n, width: bx, depth: bz, facade, garden } = plan;
    const w = bx * BAY;
    const d = bz * BAY;
    const h = n * STOREY;
    size = { w, d, h };
    const rng = random(n * 97 + bx * 31 + bz * 7 + 5);
    const floorAt = (i) => 0.17 + (0.4 * i) / n;
    const skinAt = (i) => 0.46 + (0.33 * i) / n;

    // The survey grid.
    const points = [];
    for (let i = -1; i <= bx + 1; i++) points.push(i * BAY - w / 2, 0.03, -d / 2 - 5, i * BAY - w / 2, 0.03, d / 2 + 5);
    for (let i = -1; i <= bz + 1; i++) points.push(-w / 2 - 5, 0.03, i * BAY - d / 2, w / 2 + 5, 0.03, i * BAY - d / 2);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [(x * w) / 2, (z * d) / 2]);
    corners.forEach(([x, z], i) => {
      const [x2, z2] = corners[(i + 1) % 4];
      points.push(x, 0.03, z, x, h, z, x, h, z, x2, h, z2);
    });
    const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)), look.line);
    world.add(grid);
    parts.push((p) => { look.line.opacity = 0.75 * (1 - between(p, 0.5, 0.72)); });

    many(cube, look.yellow, 4, (i, p, o) => {
      const gone = between(p, 0.72, 0.8);
      o.position.set(corners[i][0] * 1.16, 0.45 * (1 - gone), corners[i][1] * 1.2);
      o.scale.set(0.14, 0.9 * (1 - gone) + 0.001, 0.14);
    });
    many(cube, look.concrete, 2, (i, p, o) => {
      const t = ease(between(p, 0.06 + i * 0.05, 0.17 + i * 0.03));
      o.position.set(0, i ? 0.12 * t - 0.2 : -0.09, 0);
      o.scale.set(w + (i ? 1 : 9) * t, 0.2, (d + (i ? 1 : 8)) * Math.max(0.001, t));
    });

    // Frame: slabs come down from the crane, columns grow to meet them.
    many(cube, look.white, n + 1, (i, p, o) => {
      const t = ease(between(p, floorAt(i), floorAt(i) + 0.07));
      o.position.set(0, i * STOREY + 0.1 + (1 - t) * 7, 0);
      const grow = t > 0 ? 1 : 0.0001;
      o.scale.set((w + 0.5) * grow, 0.17, (d + 0.5) * grow);
    });
    const columns = (bx + 1) * (bz + 1);
    many(cube, look.concrete, columns * n, (i, p, o) => {
      const f = Math.floor(i / columns);
      const c = i % columns;
      const t = ease(between(p, floorAt(f) + 0.02, floorAt(f) + 0.02 + 0.4 / n + 0.03));
      o.position.set((c % (bx + 1)) * BAY - w / 2, f * STOREY + 0.1 + (STOREY * t) / 2, Math.floor(c / (bx + 1)) * BAY - d / 2);
      o.scale.set(0.22, Math.max(0.0001, STOREY * t), 0.22);
    });
    many(cube, look.concrete, 1, (i, p, o) => {
      const t = between(p, 0.14, 0.56);
      o.position.set(0, ((h + 1.2) * t) / 2, 0);
      o.scale.set(BAY * 0.95, Math.max(0.001, (h + 1.2) * t), BAY * 0.95);
    });

    // Facade: one panel for each bay on each side.
    const sides = [];
    for (let f = 0; f < n; f++) {
      for (let i = 0; i < bx; i++) for (const s of [-1, 1]) sides.push({ f, x: (i + 0.5) * BAY - w / 2, z: (s * d) / 2, a: s > 0 ? 0 : Math.PI, k: i / bx });
      for (let i = 0; i < bz; i++) for (const s of [-1, 1]) sides.push({ f, x: (s * w) / 2, z: (i + 0.5) * BAY - d / 2, a: (s * Math.PI) / 2, k: i / bz });
    }
    sides.forEach((s) => { s.wait = s.k * 0.05 + rng() * 0.025; s.lit = rng() < 0.7; });
    const arrive = (s, p) => ease(between(p, skinAt(s.f) + s.wait, skinAt(s.f) + s.wait + 0.06));
    const on = (s, o, out, along = 0) => {
      o.rotation.y = s.a;
      o.position.set(s.x + Math.sin(s.a) * out + Math.cos(s.a) * along, s.f * STOREY + 0.18 + STOREY / 2, s.z + Math.cos(s.a) * out - Math.sin(s.a) * along);
    };
    many(cube, look.glass, sides.length, (i, p, o) => {
      const t = arrive(sides[i], p);
      on(sides[i], o, 0.06 + (1 - t) * 3);
      o.scale.set(BAY * 0.97 * Math.max(0.0001, t), (STOREY - 0.2) * Math.max(0.0001, t), 0.05);
    }, false).renderOrder = 2;
    const rooms = many(flat, look.room, sides.length, (i, p, o) => {
      const t = arrive(sides[i], p) > 0.98 && sides[i].lit && sides[i].f / n < between(p, 0.84, 0.97) * 1.2 ? 1 : 0.0001;
      on(sides[i], o, -0.5);
      o.scale.set(BAY * 0.9 * t, (STOREY - 0.3) * t, 1);
    }, false);
    const warm = ['#ffd089', '#ffbd68', '#ffe2b4', '#ffc578'].map((c) => new THREE.Color(c));
    sides.forEach((_, i) => rooms.setColorAt(i, warm[Math.floor(rng() * 4)]));

    if (facade === 'fins') {
      const each = 5;
      many(cube, look.white, sides.length * each, (i, p, o) => {
        const s = sides[Math.floor(i / each)];
        const j = i % each;
        const t = ease(between(p, skinAt(s.f) + s.wait + 0.05 + j * 0.004, skinAt(s.f) + s.wait + 0.1 + j * 0.004));
        on(s, o, 0.34, ((j + 0.5) / each - 0.5) * BAY);
        o.rotation.y = s.a + mix(0, 0.35 + 0.55 * Math.sin(s.f * 0.7 + (s.k * bx + j / each) * 0.9), t);
        o.scale.set(0.05, Math.max(0.0001, (STOREY - 0.16) * t), 0.4);
      });
    } else if (facade === 'stone') {
      many(cube, look.stone, sides.length * 3, (i, p, o) => {
        const s = sides[Math.floor(i / 3)];
        const j = i % 3;
        const t = Math.max(0.0001, arrive(s, p));
        on(s, o, 0.12, j === 0 ? -BAY * 0.38 : j === 1 ? BAY * 0.38 : 0);
        if (j === 2) o.position.y = s.f * STOREY + 0.18 + 0.24;
        o.scale.set((j === 2 ? BAY : BAY * 0.25) * t, (j === 2 ? 0.5 : STOREY) * t, 0.3);
      });
    } else {
      many(cube, look.dark, sides.length, (i, p, o) => {
        const s = sides[i];
        on(s, o, 0.1, BAY / 2);
        o.scale.set(0.07, Math.max(0.0001, STOREY * arrive(s, p)), 0.16);
      });
    }

    // Trees on the ground, and on the roof if there is a garden.
    const trees = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.35;
      trees.push([Math.cos(a) * (w / 2 + 4.4 + rng() * 2.4), 0, Math.sin(a) * (d / 2 + 4.4 + rng() * 2.4), 1 + rng() * 0.6]);
    }
    if (garden) for (let i = 0; i < bx * 2; i++) trees.push([(rng() - 0.5) * (w - 1.6), h + 0.2, (rng() < 0.5 ? -1 : 1) * (d / 2 - 0.9 - rng()), 0.36 + rng() * 0.26]);
    const treeAt = (i, p) => ease(between(p, 0.8 + i * 0.004, 0.9 + i * 0.004));
    many(cube, look.bark, trees.length, (i, p, o) => {
      const [x, y, z, s] = trees[i];
      const t = Math.max(0.0001, treeAt(i, p));
      o.position.set(x, y + s * t * 0.7, z);
      o.scale.set(0.16 * s, 1.4 * s * t, 0.16 * s);
    });
    many(crown, look.leaf, trees.length * 3, (i, p, o) => {
      const [x, y, z, s] = trees[Math.floor(i / 3)];
      const t = Math.max(0.0001, treeAt(Math.floor(i / 3), p));
      const j = i % 3;
      o.position.set(x + [0, 0.5, -0.45][j] * s, y + (1.9 + [0.5, 0, 0.1][j]) * s * t, z + [0, 0.3, -0.35][j] * s);
      o.rotation.set(i, i * 2, 0);
      o.scale.setScalar([1, 0.72, 0.68][j] * s * t);
    });

    // The crane climbs with the building, then leaves.
    const reach = Math.max(w, d) * 0.8 + 4;
    many(cube, look.yellow, 5, (i, p, o) => {
      const here = Math.min(ease(between(p, 0.1, 0.17)), 1 - ease(between(p, 0.76, 0.84)));
      const top = (6 + between(p, 0.17, 0.58) * h) * Math.max(0.0001, here);
      const swing = p * 22;
      const load = (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(p * 60))) * reach;
      const bx0 = -w / 2 - 2.6;
      const bz0 = -d / 2 - 1.2;
      const t = Math.max(0.0001, here);
      o.rotation.y = i === 0 ? 0 : swing;
      const out = (r) => [bx0 + Math.cos(swing) * r, bz0 - Math.sin(swing) * r];
      if (i === 0) { o.position.set(bx0, top / 2, bz0); o.scale.set(0.42, top, 0.42); return; }
      if (i === 1) { const [x, z] = out(reach * 0.36); o.position.set(x, top, z); o.scale.set(reach * 1.28 * t, 0.3, 0.3); return; }
      if (i === 2) { const [x, z] = out(-reach * 0.24); o.position.set(x, top - 0.5, z); o.scale.set(1.4 * t, 1, 0.9); return; }
      const [x, z] = out(load);
      if (i === 3) { o.position.set(x, top - 1.6, z); o.scale.set(0.05, 3.2 * t, 0.05); return; }
      o.position.set(x, top - 3.3, z);
      o.scale.set(1.2 * t, 0.22, 0.7);
    });

    const big = Math.max(w, d, h) * 1.3 + 8;
    Object.assign(sun.shadow.camera, { left: -big, right: big, top: big, bottom: -big, near: 1, far: 260 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.position.set(-34, 46, 38);
    door.position.set(0, 2.2, d / 2 + 3);
    wake();
  }

  function draw() {
    const { night, built } = state;
    parts.forEach((move) => move(built));
    look.room.opacity = night;
    look.glass.opacity = mix(0.42, 0.24, night);
    sun.intensity = mix(2.7, 0.4, night);
    sun.color.set('#fff1d8').lerp(new THREE.Color('#8fa8ff'), night);
    sky.intensity = mix(0.75, 0.3, night);
    scene.environmentIntensity = mix(0.42, 0.14, night);
    door.intensity = night * between(built, 0.85, 1) * 260;
    shade.material.opacity = mix(0.24, 0.4, night);
    const { w, d, h } = size;
    const tall = h + 5;
    const wide = Math.hypot(w, d) + 7;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const free = state.fit;
    const far = Math.max(tall / (2 * half * 0.76), wide / (2 * half * camera.aspect * free)) * 1.02;
    const a = state.turn + state.drag;
    camera.position.set(Math.sin(a) * far, h * 0.42 + far * 0.24, Math.cos(a) * far);
    camera.lookAt(0, h * 0.44, 0);
    const { width: cw, height: ch } = renderer.domElement;
    camera.setViewOffset(cw, ch, state.side * cw, state.lift * ch, cw, ch);
    renderer.render(scene, camera);
  }

  function tick() {
    frame = 0;
    let moving = false;
    for (const key of Object.keys(goal)) {
      const gap = goal[key] - state[key];
      if (Math.abs(gap) > 0.0005) { state[key] += gap * (key === 'night' ? 0.07 : 0.13); moving = true; } else state[key] = goal[key];
    }
    if (plan) draw();
    if (moving) wake();
  }
  function wake() { if (!frame && shown) frame = requestAnimationFrame(tick); }

  function resize() {
    const { clientWidth: cw, clientHeight: ch } = canvas;
    if (!cw || !ch) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, cw < 700 ? 1.6 : 1.8));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    wake();
  }
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const eyes = new IntersectionObserver(([e]) => { shown = e.isIntersecting; wake(); });
  eyes.observe(canvas);
  resize();

  return {
    setPlan,
    set(values, now = false) { Object.assign(goal, values); if (now) Object.assign(state, values); wake(); },
    get drag() { return goal.drag; },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      eyes.disconnect();
      Object.values(look).forEach((m) => m.dispose());
      maker.dispose();
      renderer.dispose();
    },
  };
}
