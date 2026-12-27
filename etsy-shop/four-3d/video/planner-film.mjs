// The two screen films of the ADHD Digital Planner: 'links' (every tap opens the right page) and 'write' (the day page fills with handwriting).
// planner() runs inside the page, on the real pages of the planner; the player (taps, timing) is window.film.
export function planner({ film, dir, ids }) {
  const F = window.film, { $$, ev, go, tween, mid, res } = F;
  const over = document.createElement('img'); over.style.cssText = 'position:fixed;left:0;top:0;width:1366px;height:1024px;display:none;z-index:50'; document.body.append(over);
  const show = (id) => () => { over.style.display = 'none'; $$('section').forEach((e) => e.classList.toggle('cur', e.id === id)); };
  const pic = (n) => async () => { over.src = `${dir}${n}.png`; await over.decode(); over.style.display = ''; };
  const page = () => document.querySelector('section.cur'), seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const links = () => [...page().querySelectorAll('a')].filter(seen), named = (t) => () => links().find((e) => e.textContent.trim().toLowerCase().startsWith(t.toLowerCase())), to = (href) => () => links().find((e) => e.getAttribute('href') === href);
  const day = document.querySelector(ids.day), sheet = day.closest('section');
  const box = (label) => [...day.querySelectorAll('.box')].find((x) => (x.querySelector('.bl')?.textContent || '').trim().toLowerCase() === label.toLowerCase());
  // writing: each line opens from left to right, one after the other
  const hand = (e) => [...e.querySelectorAll('.hw, i svg, .drops i[style]')].filter((x) => !x.matches('svg') || x.querySelector('path[stroke-width="3.2"]')).map((x) => { if (x.matches('.drops i')) x._bg = x.style.background; return x; });
  const hide = (list) => list.forEach((e) => { if (e._bg) e.style.background = ''; else e.style.clipPath = 'inset(-6px 100% -8px -4px)'; });
  const wipe = (list, u) => list.forEach((e, i) => { const v = Math.max(0, Math.min(1, u * list.length - i)); if (e._bg) { e.style.background = v > .5 ? e._bg : ''; return; } e.style.clipPath = v >= 1 ? 'none' : `inset(-6px ${100 - v * 104}% -8px -4px)`; });
  const write = (a, b, get) => tween(a, b, (u) => { wipe(get(), u); return u.toFixed(3); });
  ev(-1, show(ids.dayS));
  if (film === 'links') {
    go(1.35, 1.75, mid(named('Year')), show('year'));
    go(2.8, 3.2, mid(to(ids.day)), show(ids.dayS));
    go(4.45, 4.8, mid(named('MAR')), show(ids.monthS));
    go(5.65, 6.0, mid(named('Week 12')), show(ids.weekS));
    go(6.95, 7.3, mid(named('Toolkit')), show('toolkit'));
    go(7.75, 8.05, mid(named('Habit tracker')), show('habits'));
    [[8.65, 'energy'], [9.1, 'meals'], [9.55, 'projects']].forEach(([t, id]) => ev(t, show(id)));
    ['rose', 'blush', 'berry', 'plum', 'plumnight'].forEach((c, i) => ev(10.0 + i * .45, pic(`G-${c}-week`)));
    ev(13.3, show(ids.dayS));
  } else {
    const one = hand(box('The one thing')), top = hand(box('Top 3')), basics = hand(box('Basics')), dump = hand(box('Brain dump')), known = new Set([...one, ...top, ...basics, ...dump]), rest = hand(sheet).filter((e) => !known.has(e)), all = hand(sheet);
    ev(0, () => { const r = box('Brain dump').getBoundingClientRect(); res.marks.dump = [r.x, r.y, r.width, r.height]; });
    tween(1.1, 1.45, (u) => { all.forEach((e) => { e.style.opacity = 1 - u; }); return u.toFixed(2); });
    ev(1.5, () => { hide(all); all.forEach((e) => { e.style.opacity = ''; }); });
    write(2.0, 3.0, () => one); write(3.4, 4.5, () => top); write(4.5, 5.0, () => basics);
    dump.forEach((e, i) => write(6.35 + i * .3, 6.7 + i * .3, () => [e])); write(7.35, 8.25, () => rest);
    go(8.4, 8.75, mid(named('Toolkit')), show('toolkit'));
    const menu = () => hand(document.getElementById('dopamine').closest('section'));
    go(9.05, 9.35, mid(named('Dopamine menu')), () => { show('dopamine')(); hide(menu()); }); write(9.45, 10.5, menu);
    ev(11.2, pic('G-plumnight-day')); ev(13.4, show(ids.dayS));
  }
}
