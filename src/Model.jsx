import { useEffect, useRef, useState } from 'react';
import { createStage } from './building.js';

// The 3D canvas. `view` moves the building aside so text has room.
export function Model({ plan, built, night, view, label, turnable = false, fast = false }) {
  const canvas = useRef(null);
  const stage = useRef(null);
  const [broken, setBroken] = useState(false);
  const values = { built, night, ...view };

  useEffect(() => {
    try {
      stage.current = createStage(canvas.current);
      stage.current.set(values, true);
    } catch {
      setBroken(true); // No WebGL: the page still works, with a picture.
      return undefined;
    }
    return () => { stage.current.dispose(); stage.current = null; };
  }, []);
  const { floors, width, depth, facade, garden } = plan;
  useEffect(() => { stage.current?.setPlan(plan); }, [floors, width, depth, facade, garden]);
  useEffect(() => { stage.current?.set(values, fast); });

  function drag(event) {
    if (!turnable) return;
    const start = event.clientX;
    const from = stage.current?.drag ?? 0;
    const move = (e) => stage.current?.set({ drag: from - (e.clientX - start) * 0.009 });
    const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
  }
  function turn(event) {
    const way = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (turnable && way) { event.preventDefault(); stage.current?.set({ drag: stage.current.drag + way * 0.3 }); }
  }
  if (broken) return <img className="model" src="./projects/tower-day.webp" alt={label} />;
  return <canvas ref={canvas} className="model" role="img" aria-label={label} tabIndex={turnable ? 0 : undefined}
    onPointerDown={drag} onKeyDown={turn} style={turnable ? { touchAction: 'pan-y', cursor: 'grab' } : undefined} />;
}
