import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { FLOORS, PROJECT_IDS, content } from './content.js';
import { FACADES, FINISHES, FIRST_PLAN, HERO_PLAN, LIMITS, estimate, readPlan, writePlan } from './plan.js';
import { Model } from './Model.jsx';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
const recall = (key) => { try { return localStorage.getItem(`tabeq-${key}`); } catch { return null; } };
const remember = (key, value) => { try { localStorage.setItem(`tabeq-${key}`, value); } catch { /* Kept until the page closes. */ } };
const picture = (id, when) => `./projects/${id}-${when}.webp`;

function useWide(query) {
  const [wide, setWide] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const change = () => setWide(list.matches);
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, [query]);
  return wide;
}

function Icon({ d }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
const SUN = 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M1 12h2M21 12h2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M19.8 4.2l-1.4 1.4M5.6 18.4l-1.4 1.4';
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z';

function Logo({ name }) {
  return <a className="logo" href="#home" onClick={(e) => { e.preventDefault(); go('home'); }}><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M0 0h24v24H0z" fill="#ffd21f" /><path d="M5 6h14v3H5zM5 10.5h14v3H5zM5 15h14v3H5z" fill="#17191a" /></svg>{name}</a>;
}

function Header({ t, night, onNight, onLang, onSearch, onMenu }) {
  return (
    <header className="top">
      <Logo name={t.name} />
      <button type="button" className="find" onClick={onSearch} aria-label={t.search}><Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21" /><span>{t.search}</span><kbd>Ctrl K</kbd></button>
      <button type="button" onClick={onLang} lang={t.other === 'English' ? 'en' : 'ar'}>{t.other}</button>
      <button type="button" className="square" onClick={onNight} aria-label={night ? t.toDay : t.toNight}><Icon d={night ? SUN : MOON} /></button>
      <button type="button" className="square burger" onClick={onMenu} aria-label={t.menu}><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
    </header>
  );
}

// The page is a building, so its menu is a lift.
function Lift({ t, floor }) {
  const label = (i) => (i === 0 ? t.ground : i);
  return (
    <>
      <nav className="lift" aria-label={t.menu} style={{ '--at': floor }}>
        <ol>
          {FLOORS.map((id, i) => (
            <li key={id}><a href={`#${id}`} aria-current={i === floor ? 'true' : undefined} onClick={(e) => { e.preventDefault(); go(id); }}><b>{label(i)}</b><span>{t.nav[id]}</span></a></li>
          )).reverse()}
        </ol>
      </nav>
      <div className="panel">
        <button type="button" aria-label={t.down} disabled={floor === 0} onClick={() => go(FLOORS[floor - 1])}><Icon d="M6 9l6 6 6-6" /></button>
        <p aria-live="polite"><b key={floor}>{label(floor)}</b>{t.nav[FLOORS[floor]]}</p>
        <button type="button" aria-label={t.up} disabled={floor === FLOORS.length - 1} onClick={() => go(FLOORS[floor + 1])}><Icon d="M6 15l6-6 6 6" /></button>
      </div>
    </>
  );
}

// Scroll position to building progress, so each stage meets its own text.
// The first screen shows a building under way, then clears back to the plot.
const STAGES = [[0, 0.44], [0.17, 0.05], [0.38, 0.17], [0.6, 0.58], [0.8, 0.84], [0.93, 1], [1, 1]];
function along(at) {
  const i = Math.max(1, STAGES.findIndex(([x]) => x >= at));
  const [[a, from], [b, to]] = [STAGES[i - 1], STAGES[i]];
  return from + ((at - a) / (b - a)) * (to - from);
}

function Build({ t, rtl, night, wide }) {
  const section = useRef(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = section.current.getBoundingClientRect();
      setAt(Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  const { steps } = t.build;
  const step = Math.min(steps.length - 1, Math.floor(at * steps.length * 0.999));
  const built = along(at);
  const dusk = Math.max(night, Math.min(1, Math.max(0, (at - 0.82) / 0.1)));
  return (
    <section id="home" className="build" ref={section} style={{ '--dusk': dusk }}>
      <div className="scene">
        <Model plan={HERO_PLAN} built={built} night={dusk} label={t.build.model}
          view={{ turn: 0.6 + at * 1.5, side: wide ? (rtl ? 0.235 : -0.235) : 0, lift: wide ? 0 : 0.17, fit: wide ? 0.54 : 0.95 }} />
        <div className="steps">
          {steps.map(([title, text], i) => {
            const Tag = i === 0 ? 'h1' : 'h2';
            return (
              <div key={title} className={i === step ? 'step now' : 'step'}>
                <Tag>{title}</Tag>
                <p>{text}</p>
                {(i === 0 || i === steps.length - 1) && <button type="button" className="main" tabIndex={i === step ? 0 : -1} onClick={() => go('design')}>{t.build.cta}</button>}
              </div>
            );
          })}
        </div>
        <div className="gauge" aria-hidden="true"><span>{t.build.start}</span><i><b style={{ transform: `scaleX(${at})` }} /></i></div>
      </div>
    </section>
  );
}

function About({ t, night }) {
  return (
    <section id="about" className="about">
      <img src={picture('library', night ? 'night' : 'day')} alt={t.projects.items.library[0]} loading="lazy" />
      <div>
        <h2>{t.about.title}</h2>
        <p className="big">{t.about.text}</p>
      </div>
      <ul>{t.about.points.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul>
    </section>
  );
}

function Services({ t }) {
  return (
    <section id="services" className="services">
      <h2>{t.services.title}</h2>
      <div>
        {t.services.list.map(([name, short, more], i) => (
          <details key={name} name="services" open={i === 0}>
            <summary><strong>{name}</strong><span>{short}</span><Icon d="M12 5v14M5 12h14" /></summary>
            <p>{more}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// One picture by day and one by night, with a line to drag between them.
function DayNight({ t, id, rtl, start }) {
  const [hour, setHour] = useState(start);
  useEffect(() => setHour(start), [start, id]);
  const cut = rtl ? `inset(0 ${hour}% 0 0)` : `inset(0 0 0 ${hour}%)`;
  return (
    <div className="hours" style={{ '--hour': `${hour}%` }}>
      <img src={picture(id, 'day')} alt={`${t.projects.items[id][0]}, ${t.projects.day}`} loading="lazy" />
      <img src={picture(id, 'night')} alt={`${t.projects.items[id][0]}, ${t.projects.night}`} loading="lazy" style={{ clipPath: cut }} />
      <i aria-hidden="true"><Icon d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></i>
      <input type="range" min="0" max="100" value={hour} aria-label={t.projects.slider} onChange={(e) => setHour(Number(e.target.value))} />
    </div>
  );
}

function Facts({ t, id }) {
  const [, type, size, storeys, story] = t.projects.items[id];
  return (
    <div className="facts">
      <p>{story}</p>
      <dl>{[type, size, storeys].map((v, i) => <div key={t.projects.facts[i]}><dt>{t.projects.facts[i]}</dt><dd>{v}</dd></div>)}</dl>
    </div>
  );
}

function Projects({ t, rtl, wide, night, chosen, onChoose }) {
  const start = night ? 12 : 58;
  return (
    <section id="projects" className="projects">
      <div className="head"><h2>{t.projects.title}</h2><p>{t.projects.text}</p></div>
      {wide ? (
        <div className="viewer">
          <DayNight t={t} id={chosen} rtl={rtl} start={start} />
          <ul>
            {PROJECT_IDS.map((id) => <li key={id}><button type="button" aria-pressed={id === chosen} onClick={() => onChoose(id)}>{t.projects.items[id][0]}</button></li>)}
          </ul>
          <Facts t={t} id={chosen} />
        </div>
      ) : (
        <div className="cards">
          {PROJECT_IDS.map((id) => (
            <article key={id} id={`project-${id}`}><DayNight t={t} id={id} rtl={rtl} start={start} /><h3>{t.projects.items[id][0]}</h3><Facts t={t} id={id} /></article>
          ))}
        </div>
      )}
    </section>
  );
}

function Choice({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div>{options.map(([key, name]) => <button key={String(key)} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>{name}</button>)}</div>
    </fieldset>
  );
}

function Design({ t, night, plan, setPlan, onSend }) {
  const d = t.design;
  const [built, setBuilt] = useState(1);
  const [note, setNote] = useState('');
  const timer = useRef(0);
  const set = (key) => (value) => { setNote(''); setPlan({ ...plan, [key]: value }); };
  const { area, low, high, months, phases } = estimate(plan);
  const number = (v) => v.toLocaleString('en-US');

  useEffect(() => () => cancelAnimationFrame(timer.current), []);
  function replay() {
    if (calm()) return;
    cancelAnimationFrame(timer.current);
    const began = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - began) / 6500);
      setBuilt(p);
      if (p < 1) timer.current = requestAnimationFrame(step);
    };
    timer.current = requestAnimationFrame(step);
  }
  function surprise() {
    const pick = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));
    setPlan({ floors: pick(LIMITS.floors), width: pick(LIMITS.width), depth: pick(LIMITS.depth), facade: FACADES[pick([0, 2])], garden: Math.random() > 0.4, finish: FINISHES[pick([0, 2])] });
    setNote('');
    replay();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}?plan=${writePlan(plan)}#design`);
      setNote(d.copied);
    } catch {
      setNote(d.failed);
    }
  }
  return (
    <section id="design" className="design">
      <div className="stage"><Model plan={plan} built={built} night={night} turnable label={d.model} view={{ turn: 0.72, fit: 0.92, lift: 0 }} fast={built < 1} /></div>
      <div className="desk">
        <h2>{d.title}</h2>
        <p>{d.text}</p>
        {['floors', 'width', 'depth'].map((key) => (
          <label key={key} className="slide"><span>{d[key]}</span><output>{plan[key]}{key !== 'floors' && ` × 5 ${d.m}`}</output>
            <input type="range" min={LIMITS[key][0]} max={LIMITS[key][1]} value={plan[key]} onChange={(e) => set(key)(Number(e.target.value))} />
          </label>
        ))}
        <Choice label={d.facade} options={FACADES.map((f) => [f, d.facades[f]])} value={plan.facade} onChange={set('facade')} />
        <Choice label={d.finish} options={FINISHES.map((f) => [f, d.finishes[f]])} value={plan.finish} onChange={set('finish')} />
        <Choice label={d.garden} options={[[true, d.gardenOn], [false, d.gardenOff]]} value={plan.garden} onChange={set('garden')} />
        <div className="row"><button type="button" onClick={surprise}>{d.surprise}</button><button type="button" onClick={replay}>{d.replay}</button></div>
      </div>
      <div className="result">
        <dl>
          {[[`$${number(low)} – $${number(high)}`, ''], [number(area), d.m2], [months, d.months]].map(([v, unit], i) => <div key={d.out[i]}><dt>{d.out[i]}</dt><dd><bdi>{v}</bdi> <small>{unit}</small></dd></div>)}
        </dl>
        <div className="plan" role="img" aria-label={`${d.schedule}: ${phases.map((p) => `${d.phases[p.id]} ${p.length}`).join(', ')} ${d.months}`}>
          {phases.map((p) => (
            <div key={p.id}><span>{d.phases[p.id]}</span><i><b style={{ insetInlineStart: `${(p.start / months) * 100}%`, width: `${(p.length / months) * 100}%` }}>{p.length}</b></i></div>
          ))}
        </div>
        <div className="row"><button type="button" className="main" onClick={onSend}>{d.send}</button><button type="button" onClick={copy}>{d.copy}</button><span role="status">{note}</span></div>
        <small>{d.note}</small>
      </div>
    </section>
  );
}

function Teams({ t }) {
  return (
    <section id="teams" className="teams">
      <h2>{t.teams.title}</h2>
      <ol>{[...t.teams.list].map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>
    </section>
  );
}

function News({ t, night, onRead }) {
  return (
    <section id="news" className="news">
      <h2>{t.news.title}</h2>
      <div>
        {t.news.items.map(([id, title, text], i) => (
          <article key={id}><img src={picture(id, night ? 'night' : 'day')} alt="" loading="lazy" /><h3><button type="button" onClick={() => onRead(i)}>{title}</button></h3><p>{text}</p></article>
        ))}
      </div>
    </section>
  );
}

function Careers({ t, onApply }) {
  return (
    <section id="careers" className="careers">
      <div><h2>{t.careers.title}</h2><p className="big">{t.careers.text}</p></div>
      <ul>{t.careers.jobs.map(([role, team, text]) => <li key={role}><h3>{role}</h3><span>{team}</span><p>{text}</p><button type="button" onClick={() => onApply(role)} aria-label={`${t.careers.apply}: ${role}`}>{t.careers.apply}</button></li>)}</ul>
    </section>
  );
}

function Questions({ t }) {
  return (
    <section id="questions" className="questions">
      <h2>{t.questions.title}</h2>
      <div>{t.questions.list.map(([q, a]) => <details key={q}><summary><strong>{q}</strong><Icon d="M12 5v14M5 12h14" /></summary><p>{a}</p></details>)}</div>
    </section>
  );
}

function Contact({ t, draft, setDraft, plan }) {
  const c = t.contact;
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (key) => (e) => { setDone(false); setDraft({ ...draft, [key]: e.target.value }); };
  function submit(event) {
    event.preventDefault();
    const found = {};
    if (draft.name.trim().length < 2) found.name = c.errors.name;
    if (!/^\S+@\S+\.\S{2,}$/.test(draft.email)) found.email = c.errors.email;
    if (draft.message.trim().length < 5 && !draft.plan) found.message = c.errors.message;
    setErrors(found);
    setDone(!Object.keys(found).length);
    const [first] = Object.keys(found);
    if (first) event.target.elements[first].focus();
  }
  const field = (key, Tag, rest) => (
    <label>{c[key]}<Tag name={key} value={draft[key]} onChange={set(key)} aria-invalid={Boolean(errors[key])} aria-describedby={`${key}-error`} {...rest} /><span id={`${key}-error`} className="error">{errors[key]}</span></label>
  );
  return (
    <section id="contact" className="contact">
      <h2>{c.title}</h2>
      <form onSubmit={submit} noValidate>
        {field('name', 'input', { autoComplete: 'name' })}
        {field('email', 'input', { type: 'email', autoComplete: 'email', dir: 'ltr' })}
        <Choice label={c.topic} options={c.topics.map((x, i) => [i, x])} value={draft.topic} onChange={(topic) => { setDone(false); setDraft({ ...draft, topic }); }} />
        {field('message', 'textarea', { rows: 4 })}
        {draft.plan && <p className="attached"><strong>{c.attached}</strong> {plan.floors} {t.design.floors}, {t.design.facades[plan.facade]}, {estimate(plan).area.toLocaleString('en-US')} {t.design.m2}, <bdi>${estimate(plan).low.toLocaleString('en-US')} – ${estimate(plan).high.toLocaleString('en-US')}</bdi><button type="button" onClick={() => setDraft({ ...draft, plan: false })}>{c.remove}</button></p>}
        <button type="submit" className="main">{c.send}</button>
        <p role="status">{done && c.done}</p>
      </form>
    </section>
  );
}

function Dialog({ open, onClose, label, className, children }) {
  const box = useRef(null);
  useEffect(() => {
    if (open && !box.current.open) box.current.showModal();
    if (!open && box.current.open) box.current.close();
  }, [open]);
  return <dialog ref={box} className={className} aria-label={label} onClose={onClose} onClick={(e) => e.target === box.current && onClose()}>{open && children}</dialog>;
}

function Finder({ t, onPick }) {
  const [text, setText] = useState('');
  const all = useMemo(() => [
    ...FLOORS.map((id) => [t.nav[id], t.menu, () => go(id)]),
    ...PROJECT_IDS.map((id) => [t.projects.items[id][0], t.nav.projects, () => { go('projects'); return id; }]),
    ...t.services.list.map(([name]) => [name, t.nav.services, () => go('services')]),
    ...t.careers.jobs.map(([name]) => [name, t.nav.careers, () => go('careers')]),
  ], [t]);
  const found = all.filter(([name, kind]) => `${name} ${kind}`.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 9);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (found[0]) onPick(found[0][2]); }}>
      <input type="search" autoFocus value={text} placeholder={t.searchHint} aria-label={t.searchHint} onChange={(e) => setText(e.target.value)} />
      <ul>{found.map(([name, kind, act]) => <li key={kind + name}><button type="button" onClick={() => onPick(act)}><strong>{name}</strong><span>{kind}</span></button></li>)}</ul>
      {!found.length && <p>{t.nothing}</p>}
    </form>
  );
}

export function App() {
  const [lang, setLang] = useState(() => (recall('lang') === 'ar' ? 'ar' : 'en'));
  const [night, setNight] = useState(() => recall('night') === 'yes');
  const [floor, setFloor] = useState(0);
  const [plan, setPlan] = useState(() => readPlan(new URLSearchParams(location.search).get('plan')) ?? FIRST_PLAN);
  const [chosen, setChosen] = useState('tower');
  const [draft, setDraft] = useState({ name: '', email: '', topic: 0, message: '', plan: false });
  const [open, setOpen] = useState(null); // 'search', 'menu' or the number of a news story
  const wide = useWide('(min-width: 900px)');
  const t = content[lang];
  const rtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.title = `${t.name}, ${t.nav.about}`;
    remember('lang', lang);
  }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('night', night); remember('night', night ? 'yes' : 'no'); }, [night]);
  useEffect(() => {
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen('search'); } };
    addEventListener('keydown', key);
    const eyes = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setFloor(FLOORS.indexOf(e.target.id))), { rootMargin: '-45% 0px -54% 0px' });
    FLOORS.forEach((id) => eyes.observe(document.getElementById(id)));
    return () => { removeEventListener('keydown', key); eyes.disconnect(); };
  }, []);

  // Night spreads from the button, where the browser supports it.
  function changeNight(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty('--x', `${box.left + box.width / 2}px`);
    root.style.setProperty('--y', `${box.top + box.height / 2}px`);
    const flip = () => { flushSync(() => setNight(!night)); root.classList.toggle('night', !night); };
    if (document.startViewTransition && !calm()) document.startViewTransition(flip);
    else flip();
  }
  function pick(act) {
    setOpen(null);
    const id = act();
    if (id) setChosen(id);
  }
  function apply(role) {
    setDraft({ ...draft, topic: 2, message: `${role}\n` });
    go('contact');
  }

  const story = typeof open === 'number' ? t.news.items[open] : null;
  return (
    <>
      <a className="skip" href="#about">{t.skip}</a>
      <Header t={t} night={night} onNight={changeNight} onLang={() => setLang(rtl ? 'en' : 'ar')} onSearch={() => setOpen('search')} onMenu={() => setOpen('menu')} />
      <Lift t={t} floor={floor} />
      <main>
        <Build t={t} rtl={rtl} night={night ? 1 : 0} wide={wide} />
        <About t={t} night={night} />
        <Services t={t} />
        <Projects t={t} rtl={rtl} wide={wide} night={night} chosen={chosen} onChoose={setChosen} />
        <Design t={t} night={night ? 1 : 0} plan={plan} setPlan={setPlan} onSend={() => { setDraft({ ...draft, topic: 0, plan: true }); go('contact'); }} />
        <Teams t={t} />
        <News t={t} night={night} onRead={setOpen} />
        <Careers t={t} onApply={apply} />
        <Questions t={t} />
        <Contact t={t} draft={draft} setDraft={setDraft} plan={plan} />
      </main>
      <footer><p>{t.foot}</p><button type="button" onClick={() => go('home')}>{t.top}</button></footer>
      <Dialog open={open === 'search'} onClose={() => setOpen(null)} label={t.search} className="finder"><Finder t={t} onPick={pick} /></Dialog>
      <Dialog open={open === 'menu'} onClose={() => setOpen(null)} label={t.menu} className="menu">
        <button type="button" className="square" aria-label={t.close} onClick={() => setOpen(null)}><Icon d="M6 6l12 12M18 6L6 18" /></button>
        <ol>{FLOORS.map((id, i) => <li key={id}><button type="button" aria-current={i === floor ? 'true' : undefined} onClick={() => { setOpen(null); go(id); }}><b>{i || t.ground}</b>{t.nav[id]}</button></li>).reverse()}</ol>
      </Dialog>
      <Dialog open={story !== null} onClose={() => setOpen(null)} label={story?.[1]} className="story">
        {story && <><img src={picture(story[0], night ? 'night' : 'day')} alt="" /><div><h2>{story[1]}</h2><p>{story[3]}</p><button type="button" onClick={() => setOpen(null)}>{t.close}</button></div></>}
      </Dialog>
    </>
  );
}
