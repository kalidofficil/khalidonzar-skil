// Sample entries for the photos and videos. An invented person and an invented month: no real names, brands or accounts.
// Each function runs in the page (see runtime() in fill.mjs). Colours: a = lavender, p = pink, b = blue, g = gold; "p=|text" = highlighter.
export const DATA = {
  home: (h, d) => {
    h.lines(h.box('This year I want to'), ['Slow down a little', 'p|Save for our summer trip', 'Read 24 books', 'Move my body every day', 'a=|Say no without guilt', 'Cook more at home', 'Call Mum on Sundays', 'Learn to paint', 'Be kind to myself']);
    const w = h.box('My word for'), a = h.pos(w.querySelector('.word a')); w.querySelector('.word a').style.visibility = 'hidden';
    h.text(0, a.y + 4, 'a|Bloom', { fs: 46, center: a.x + a.w / 2 }); h.lines(w, ['Grow at my own pace.', 'b|Rest is part of it.', 'Do less, but better.', 'Notice the good days.', 'p|Start before I feel ready.', 'Ask for help sooner.', 'Laugh every single day.']);
    const p = h.pos(w); h.sticker(289, p.x + p.w - 92, p.y + p.h - 92, 80, 8);
    const q = h.pos(h.box('This year I want to')); h.sticker(285, q.x + q.w - 84, q.y + q.h - 78, 72, -8);
    if (d.o === 'P') h.sticker(300, q.x + q.w - 150, q.y + 4, 132, 3);
  },
  goals: (h) => {
    const G = [['Save $3,000 for summer', 'June 1', .62, 257], ['Read 24 books', 'Dec 31', .4, 240], ['Run a 5K', 'May 15', .75, 282], ['Learn to paint', 'October', .3, 266], ['Finish my course', 'April 30', .85, 252], ['A calmer home', 'All year', .5, 264]];
    h.all('.gl .box').forEach((b, i) => { const [g, w, v, s] = G[i]; h.fields(b, [g, w]); const e = b.querySelector('.gbar'), p = h.pos(e); h.el(`left:${p.x}px;top:${p.y}px;width:${p.w * v}px;height:${p.h}px;border-radius:6px;background:${['#A996DC', '#F0A5BA', '#93B7E0', '#E4C07E', '#A996DC', '#F0A5BA'][i]}`);
      const q = h.pos(b); h.sticker(s, q.x + q.w - 100, q.y + q.h - 100, 86, i % 2 ? 6 : -6); h.text(q.x + 16, p.y + 56, `${['p', 'b', 'a', 'g', 'p', 'b'][i]}|${Math.round(v * 100)}% there!`, { fs: 25 }); });
  },
  vision: (h) => {
    const c = h.all('.vision .ph'), n = c.length; c.forEach((e) => { e.style.borderStyle = 'solid'; e.style.borderWidth = '1px'; });
    const photo = (i, k, at) => c[i] && h.photo(c[i], k, { at });
    const card = (i, bg, col, t, st, w = .62) => { if (!c[i]) return; const p = h.pos(c[i]), S = Math.min(p.w, p.h) * w; h.el(`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;border-radius:12px;background:${bg}`); h.sticker(st, p.x + (p.w - S) / 2, p.y + p.h * .07, S, 3); h.el(`left:${p.x}px;width:${p.w}px;top:${p.y + p.h * .07 + S}px;height:${p.h * .9 - S}px;display:flex;align-items:center;justify-content:center;text-align:center;font:400 27px/1.08 Hand;color:${col}`, t); };
    photo(0, 'travel'); card(1, 'linear-gradient(160deg,#E9E0FA,#D8CBF4)', '#5B459E', 'bloom<br>where I am', 'florals-01', .74); photo(2, 'flowers');
    card(3, 'linear-gradient(160deg,#FCE1E9,#F8C9D6)', '#A93F64', 'more<br>soft days', 'kawaii-02', .84); photo(4, 'morning', '45% 60%'); card(5, 'linear-gradient(160deg,#DDEBFA,#C3DAF2)', '#2F5F98', 'take more<br>photos', 'luxe-camera', .8);
    card(6, 'linear-gradient(160deg,#FBF0D6,#F3DFB4)', '#86601C', 'long, slow<br>breakfasts', 'luxe-tea-cup', .84); photo(7, 'camera', '80% 50%'); card(8, 'linear-gradient(160deg,#E9E0FA,#D8CBF4)', '#5B459E', 'move with<br>joy', 'luxe-roller-skate', .74);
    [[283, 0, .66, .04, 66, 8], [271, 2, .06, .72, 64, -8], [282, 4, .04, .05, 60, -8], [285, 7, .06, .72, 66, -8]].forEach(([k, i, x, y, w, r]) => { if (!c[i]) return; const p = h.pos(c[i]); h.sticker(k, p.x + p.w * x, p.y + p.h * y, w, r); });
  },
  pixels: (h) => {
    const C = h.T.dark ? ['#C9B9EC', '#F5C4D2', '#59639A', '#8E95B0', '#7F96BE', '#E3C68E'] : ['#8B78C4', '#F5C4D2', '#EFE9F9', '#C9CEDB', '#A7B4CC', '#D2AF74'];
    let last = 1; h.all('.px-r').forEach((r, i) => [...r.querySelectorAll('i')].forEach((e, m) => { if (e.classList.contains('x')) return; const k = Math.floor((Math.sin(i * 1.7 + m * 2.3) + Math.sin(i * .6 + m * 5.1) + 2 + h.rnd() * 1.6) * 1.1); const c = [2, 1, 1, 0, 0, 2, 3, 5, 4, 1][Math.min(9, Math.max(0, k + Math.floor(h.rnd() * 5) - 1))]; e.style.background = C[c]; e.style.borderColor = C[c]; }));
    h.all('.box .ln').forEach((e) => h.lines(e, ['p|June was my', 'p|happiest month!', '', 'Sunny walks', 'help the most.', '', 'a|More early', 'a|nights in winter.']));
    const p = h.pos(h.box('Colour key')); h.sticker(282, p.x + p.w / 2 - 40, p.y + p.h - 100, 80, 6); h.sticker(285, p.x + p.w / 2 - 36, p.y + p.h - 200, 72, -6);
  },
  m202703: (h, d) => {
    const cell = (n, arr, st) => { const c = h.day(n), p = h.pos(c); arr.forEach((s, i) => { const [k, t] = [s[0], s.slice(2)]; const y = p.y + 27 + i * 22, bg = h.T.dark ? h.HL[k] : { a: '#E3D8F8', p: '#FBD5E0', b: '#D3E4F7', g: '#F8E7C0' }[k]; h.el(`left:${p.x + 4}px;top:${y}px;width:${p.w - 8}px;height:20px;border-radius:6px;background:${bg}`); h.text(p.x + 9, y - 4.5, t, { fs: 16, max: p.w - 17 }); });
      if (st) h.sticker(st[0], p.x + p.w - st[1] - 1 + (st[2] || 0), p.y + p.h - st[1] - 1 + (st[3] || 0), st[1], st[4] || 0); };
    const tall = d.o === 'P', z = tall ? 56 : 48;
    cell(1, ['a new month!'], [283, z]); cell(3, ['b dentist 2pm'], [288, z]); cell(5, ['p movie night'], [286, z]); cell(7, ['g slow Sunday'], [237, z]);
    cell(9, ['a team meeting'], [256, z]); cell(10, ['p yoga 6pm'], [285, z - 6]); cell(12, ['b rent due'], [257, z]); cell(13, ['p Maya + lunch'], [238, z]);
    cell(16, ['a project plan', 'p yoga 6pm']); cell(17, ['b haircut 5pm'], [250, z]); cell(18, ['g library'], [240, z]); cell(20, ['p first day', 'p of spring!'], [272, tall ? 48 : 30]); cell(21, ['a weekly reset'], [264, z]);
    cell(22, ['b deadline!'], [254, z]); cell(24, ["p Mum's bday"], [280, z + 4]); cell(26, ['g payday'], [259, z]); cell(28, ['a family lunch'], [289, z]);
    cell(30, ['b plan April'], [249, z]); cell(31, ['g month review'], [282, z]);
    h.lines(h.box('Monthly focus'), ['a|Morning walks', 'Cook at home', 'p|Finish the project', 'Save $400', 'Phone away at 9']);
    h.lines(h.box('To do'), ['x Book the dentist', 'x Pay the rent', 'Buy a gift for Mum', 'Plant the tulips', 'Plan the April trip']);
    h.lines(h.box('Notes'), ['Call the vet on', 'Monday', 'b|Trip: Apr 8 – 11', 'Try the new café']);
  },
  m202612: (h, d) => {
    const cell = (n, arr, st) => { const c = h.day(n), p = h.pos(c); arr.forEach((s, i) => { const [k, t] = [s[0], s.slice(2)]; const y = p.y + 27 + i * 22; h.el(`left:${p.x + 4}px;top:${y}px;width:${p.w - 8}px;height:20px;border-radius:6px;background:${h.T.dark ? h.HL[k] : { a: '#E3D8F8', p: '#FBD5E0', b: '#D3E4F7', g: '#F8E7C0' }[k]}`); h.text(p.x + 9, y - 4.5, t, { fs: 16, max: p.w - 17 }); }); if (st) h.sticker(st, p.x + p.w - 50, p.y + p.h - 50, 48, 0); };
    cell(1, ['a new month!'], 270); cell(4, ['p gift ideas'], 263); cell(6, ['g slow Sunday'], 237); cell(9, ['b team dinner'], 239); cell(12, ['p bake cookies'], 290); cell(15, ['a rent due'], 257); cell(17, ['b dentist 2pm'], 288); cell(19, ['p tree day'], 279); cell(22, ['g wrap gifts'], 263); cell(24, ['p Mum + Dad'], 285); cell(26, ['a rest day'], 286); cell(28, ['b plan 2027'], 249); cell(30, ['a goals list'], 255); cell(31, ['g new year!'], 283);
    h.lines(h.box('Monthly focus'), ['a|Rest more', 'Finish the year well', 'p|Plan 2027', 'Phone away at 9']); h.lines(h.box('To do'), ['x Order the gifts', 'x Book the dentist', 'Send the cards', 'Back up photos', 'Set 6 goals']); h.lines(h.box('Notes'), ['Cookies: lemon', 'b|Trains: book early', 'New tea for Mum']);
  },
  'm202703-reset': (h) => {
    h.all('.stars svg').forEach((e, i) => { if (i < 4) e.style.fill = h.T.gold; }); const u = h.pos(h.pg.querySelector('.rate .u')); h.text(u.x + 6, u.y + u.h - 27, 'p|blooming', { fs: 22 });
    h.lines(h.box('Wins'), ['p|Sent the project on time', 'Walked 20 mornings', 'Saved $400', "Mum's birthday lunch"]); h.lines(h.box('Lessons'), ['Ask for help sooner', 'a|Rest before I am tired', 'Lists in the evening', 'beat lists at 7 am']); h.lines(h.box('Next month'), ['b|Enjoy the Lisbon trip', 'Move yoga to mornings', 'Read outside', 'Cook 4 new recipes']);
    h.all('.cl>div').forEach((e, i) => { if (i !== 4 && i !== 6) { const p = h.pos(e.querySelector('i')); h.tick(p.x, p.y - 3, 15); } });
    const p = h.pos(h.box('Wins')); h.sticker(282, p.x + p.w - 92, p.y + p.h - 92, 78, 6); const q = h.pos(h.box('Next month')); h.sticker(289, q.x + q.w - 92, q.y + q.h - 92, 78, -6);
  },
  'm202703-goals': (h) => {
    const G = [['Finish the project', ['x Write the outline', 'x Ask for feedback', 'x First draft', 'Final draft', 'Send it on the 22nd'], 251], ['Save $400', ['x No takeaway week', 'x Sell old books', 'Move $100 each week', 'Check subscriptions'], 257], ['Feel rested', ['x Bed by 10:30', 'x Phone away at 9', 'One slow Sunday', 'Walk at lunch'], 268]];
    [1, 2, 3].forEach((n, i) => { const b = h.box('Goal ' + n); h.fields(b, [['p|', 'b|', 'a|'][i] + G[i][0]], { fs: 21 }); h.lines(b, G[i][1]); const p = h.pos(b); h.sticker(G[i][2], p.x + p.w - 82, p.y + p.h - 82, 68, [6, -6, 6][i]); });
    h.lines(h.box('Key dates'), ['Mar 12: rent', "p|Mar 24: Mum's birthday", 'Mar 26: payday', 'b|Mar 28: family lunch', 'Mar 31: month review']);
    h.all('.feel span').forEach((e, i) => { if ([0, 2, 6].includes(i)) { e.style.background = ['#D9CCF5', '', '#CFE2F6', '', '', '', '#FBD0DC'][i]; e.style.color = '#26315A'; e.style.fontWeight = 600; } });
  },
  'm202703-habits': (h) => {
    const H = ['Drink 8 glasses', 'Morning walk', 'Read 20 pages', 'Yoga', 'In bed by 10:30', 'No phone after 9', 'Cook at home', 'Vitamins', 'Journal', 'Tidy for 10 min', 'Skincare', 'Stretch', 'No spend day', 'Call family'];
    const C = h.T.dark ? ['#C9B9EC', '#F5C4D2', '#A9CBF0', '#E3C68E'] : ['#A996DC', '#F2A9BE', '#93B7E0', '#E4C07E'], P = [.92, .8, .74, .45, .7, .62, .82, .95, .66, .72, .9, .55, .35, .3];
    h.all('.hr:not(.hh)').forEach((r, i) => { if (!H[i]) return; const s = r.querySelector('span'), p = h.pos(s); h.text(p.x + 3, p.y + p.h / 2 - 14, H[i], { max: p.w - 5, fs: 18 }); const v = h.pos(r.querySelector('svg')), n = 31, cw = v.w / n, rad = Math.min(7.5, cw / 2 - 1.5) + .4;
      for (let k = 0; k < n; k++) { const on = i === 3 ? k % 7 === 2 || k % 7 === 1 || k % 7 === 5 || h.rnd() < .08 : i === 13 ? k % 7 === 6 || h.rnd() < .12 : h.rnd() < P[i]; if (on) h.dot(v.x + k * cw + cw / 2, v.y + v.h / 2, rad, C[i % 4]); } });
    h.lines(h.box('Habit notes'), ['p|Best month so far! Walks are easier with music.', 'Next month: move yoga to the morning.']);
    const p = h.pos(h.box('Habit notes')); h.sticker(292, p.x + p.w - 178, p.y + 20, 158, -3);
  },
  'm202703-well': (h) => {
    const M = h.T.dark ? ['#C9B9EC', '#F5C4D2', '#A9CBF0', '#E3C68E'] : ['#A996DC', '#F2A9BE', '#93B7E0', '#E4C07E'];
    const N = { 1: 'fresh start', 3: 'dentist, all good', 5: 'movie night with popcorn', 7: 'slept in!', 10: 'yoga felt great', 13: 'p|lunch with Maya', 16: 'busy but happy', 18: 'quiet evening', 20: 'p|first day of spring', 21: 'full reset', 24: "p|Mum's birthday cake", 26: 'payday treat', 28: 'family lunch', 31: 'b|proud of this month' };
    h.all('.wr:not(.wh)').forEach((r, i) => { const m = h.pos(r.querySelector('.mo svg')); h.dot(m.x + 8, m.y + 8, 7.4, M[[1, 0, 2, 0, 1, 3, 1, 0, 2, 1][(i * 3 + (i >> 2)) % 10]]);
      const s = h.pos(r.querySelector('svg.sl')), hrs = [5, 4, 5, 3, 4, 6, 7, 5, 4, 5, 4, 3, 6, 7][i % 14]; for (let k = 0; k < hrs; k++) h.el(`left:${s.x + k * 17 + 1}px;top:${s.y + 1}px;width:14px;height:10px;border-radius:3px;background:${h.T.dark ? '#7E93C9' : '#B4D0EE'}`);
      const w = h.pos(r.querySelector('svg.wa')), g = [7, 6, 8, 5, 8, 6, 7, 8][i % 8]; for (let k = 0; k < g; k++) h.dot(w.x + k * 15 + 7.5, w.y + 6, 5.2, h.T.dark ? '#C9B9EC' : '#A996DC');
      const t = N[i + 1]; if (t) { const p = h.pos(r.querySelector('.ln1')); h.text(p.x + 4, p.y + p.h / 2 - 14, t, { fs: 17, max: p.w - 6 }); } });
  },
  'm202703-budget': (h) => {
    const S = ['$3,250', '$1,325', '$940', '$400', '$585']; h.all('.sums div').forEach((e, i) => { const p = h.pos(e); h.text(p.x + 10, p.y + 25, ['a|', 'p|', 'b|', 'g|', 'a|'][i] + S[i], { fs: 26 }); });
    h.table(h.box('Income'), [['Salary', 'Mar 26', '$2,900'], ['Weekend job', 'Mar 13', '$280'], ['Sold books', 'Mar 6', '$70']]);
    h.table(h.box('Bills'), [['x', 'Rent', '12', '$850'], ['x', 'Electricity', '15', '$95'], ['x', 'Internet', '18', '$45'], ['x', 'Phone', '20', '$35'], ['x', 'Insurance', '22', '$110'], ['', 'Car loan', '28', '$160'], ['', 'Gym', '30', '$30']]);
    h.table(h.box('Spending'), [['Groceries', '$420', '$385'], ['Eating out', '$120', '$140'], ['Transport', '$150', '$130'], ['Fun', '$100', '$85'], ['Clothes', '$80', '$60'], ['Gifts', '$60', '$55'], ['Home', '$100', '$85']]);
    const b = h.box('Savings'); if (b) h.table(b, [['Summer trip', '$200', '$1,860'], ['Rainy day', '$150', '$1,200'], ['New laptop', '$50', '$420']]);
    const p = h.pos(b || h.box('Spending')); h.sticker(257, p.x + p.w - 96, p.y + p.h - 92, 82, 6); h.sticker(296, p.x + 14, p.y + p.h - 56, 136, -4);
  },
  'm202703-mem': (h) => {
    const c = h.all('.ph'); ['flowers', 'morning', 'camera', 'travel', 'home', 'desk'].forEach((k, i) => { const p = h.pos(c[i]); c[i].style.borderStyle = 'none'; h.el(`left:${p.x + 6}px;top:${p.y + 4}px;width:${p.w - 12}px;height:${p.h - 10}px;background:#fff;border-radius:5px;box-shadow:0 3px 9px #26315a38;transform:rotate(${[-2, 1.4, 2, 1.6, -1.6, 2][i]}deg)`, `<div style="position:absolute;inset:9px 9px 46px;border-radius:3px;background:url(${h.photoUrl(k)}) 50%/cover"></div><div style="position:absolute;left:0;right:0;bottom:7px;text-align:center;font:400 22px/30px Hand;color:#2A3566">${['spring tulips!', 'slow Sunday', 'a film camera!', 'sunset walk', 'the new flat', 'my little desk'][i]}</div>`); });
    [[15, 0, -8], [14, 1, 6], [15, 2, 4], [14, 3, -5], [15, 4, 7], [14, 5, -6]].forEach(([n, i, r]) => { const p = h.pos(c[i]); h.sticker(n, p.x + p.w / 2 - 44, p.y - 8, 88, r); });
    h.lines(h.box('Highlights'), ["p|Mum's birthday lunch, we laughed so much", 'Finished the spring project on time', 'a|Walked 20 mornings out of 31', 'First tulips on the balcony']);
    const q = h.pos(h.box('Highlights')); h.sticker(285, q.x + q.w - 84, q.y + q.h - 84, 72, 6);
  },
  w21: (h, d) => {
    const f = h.box('This week'); h.rows('.nums>div', ['p|Finish the project plan', 'Yoga twice', "a|Buy Mum's gift"], f); h.rows('.hrow', ['Walk', 'Water', 'Read'], f, 3, { fs: 19 });
    h.all('.hrow', f).forEach((r, i) => h.all('.circ i', r).forEach((e, k) => { if ([[1, 1, 0, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1], [1, 0, 1, 1, 0, 1, 1]][i][k]) { const p = h.pos(e); h.dot(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, ['#A996DC', '#93B7E0', '#F2A9BE'][i]); } }));
    const D = [['x Team meeting 9:00', 'x Laundry', 'x Plan the week', 'Call the bank'], ['x Project plan', 'x Lunch with Maya', 'p=|Yoga 6 pm', 'Read 20 pages'], ['x Haircut 5 pm', 'x Reply to emails', 'b=|Water the plants', 'Early night'], ['x Library books', 'Groceries', 'g=|Pasta night', 'Budget check'], ['Send the draft', 'a=|Coffee with Lina', 'Pack a picnic', 'Movie night'], ['p=|First day of spring!', 'Picnic in the park', 'Plant the tulips', 'Bake a cake'], ['Weekly reset', 'Meal prep', 'Call Mum', 'a=|Slow evening']];
    h.all('.wd').forEach((w, i) => { h.lines(w, D[i]); const p = h.pos(w), s = [[251, 78], [237, 78], [250, 72], [240, 78], [238, 76], [272, 84], [264, 76]][i]; h.sticker(s[0], p.x + p.w - s[1] - 8, p.y + p.h - s[1] - (d.o === 'P' ? 8 : 10), s[1], i % 2 ? 6 : -6); });
  },
  w21r: (h) => {
    const M = [['Oats + berries', 'Lentil soup', 'Veggie pasta'], ['Toast + egg', 'Out with Maya', 'Tacos'], ['Smoothie', 'Leftovers', 'Salmon + rice'], ['Oats + apple', 'Wraps', 'Pasta night'], ['Yogurt bowl', 'Salad', 'Pizza!'], ['Pancakes', 'Picnic', 'Soup + bread'], ['Brunch', 'Snack plate', 'Roast veg']];
    h.all('.mr:not(.mh)').forEach((r, i) => [...r.querySelectorAll('i')].forEach((c, j) => { const p = h.pos(c); h.el(`left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;border-radius:8px;background:${h.T.dark ? ['#3B3F6E', '#51405E', '#354A6E'][j] : ['#F3ECFC', '#FDEBF1', '#E9F2FB'][j]}`); const t = h.text(0, p.y + p.h / 2 - 14, M[i][j], { fs: 18, max: p.w - 8 }); t.style.left = p.x + p.w / 2 - t.firstChild.getBoundingClientRect().width / 2 + 'px'; }));
    h.lines(h.box('Grocery list'), ['x Oats', 'x Eggs', 'x Berries', 'Lentils', 'Pasta', 'Tomatoes', 'Salmon', 'Rice', 'Tortillas', 'Yogurt', 'Bread', 'Tulips!', 'Dark chocolate', 'Lemons', 'Tea', 'Olive oil']);
    h.all('.cl>div').forEach((e, i) => { if ([0, 1, 2, 4, 5].includes(i)) { const p = h.pos(e.querySelector('i')); h.tick(p.x, p.y - 3, 15); } });
    h.rows('.cur>div', ['a|a cozy mystery', 'p|a baking show', 'b|jazz + rain'], undefined, 88, { fs: 18 });
    const p = h.pos(h.box('Grocery list')); h.sticker(260, p.x + p.w - 96, p.y + p.h - 100, 82, 6);
  },
  d20270316: (h, d) => {
    const S = { 7: 'g|Morning walk', 8: 'Breakfast + coffee', 9: 'a=|Team meeting', 10: 'Project plan', 11: 'Project plan', 12: 'p=|Lunch with Maya', 14: 'b=|Dentist', 15: 'Emails', 16: 'Groceries', 18: 'a=|Yoga class', 19: 'Cook dinner', 20: 'Read 20 pages', 22: 'b|Lights out' };
    h.all('.hr1').forEach((e, i) => { const s = S[6 + i]; if (!s) return; const p = h.pos(e.querySelector('span')); h.text(p.x + 10, p.y + p.h / 2 - 14, s, { fs: 22, max: p.w - 14 }); });
    h.rows('.nums>div', ['p|Finish the project plan', "Buy Mum's gift", 'a|Move for 30 minutes'], h.box('Top 3'), 28, { fs: 21 });
    h.lines(h.box('To do'), ['x Reply to the landlord', 'x Book train tickets', 'x Water the plants', 'Pick up the parcel', 'Order the cake', 'Fold the laundry', 'Text Lina back', 'Charge the camera']);
    h.all('.drops svg').forEach((e, i) => { if (i < 6) { e.style.fill = h.T.dark ? '#A9CBF0' : '#93B7E0'; e.style.color = h.T.dark ? '#A9CBF0' : '#5F8BBD'; } });
    const m = h.all('.moods span')[0], q = h.pos(m); h.el(`left:${q.x - 5}px;top:${q.y - 4}px;width:${q.w + 10}px;height:${q.w + 10}px;border-radius:50%;border:2.4px solid ${h.PEN.p};transform:rotate(-8deg)`);
    h.all('.hrow3>div').forEach((e, i) => { const p = h.pos(e), c = h.pos(e.querySelector('i')); h.dot(c.x + 6, c.y + 6, 6.2, ['#A996DC', '#F2A9BE', '#93B7E0'][i]); h.text(p.x + 22, p.y + p.h / 2 - 14, ['Vitamins', 'Journal', 'No phone after 9'][i], { fs: 19, max: p.w - 24 }); });
    h.lines(h.box('Notes'), ['Maya knows a good painter,', 'ask for the number.', 'b|Cake: lemon, 12 people', 'Bring the blue folder', 'tomorrow.', '', 'p|Idea: picnic on Saturday?']);
    h.lines(h.box('Grateful for'), ['p|Sun on my face at lunch', 'Maya making me laugh', 'Clean sheets']);
    const a = h.pos(h.box('Schedule')), y = (k) => h.pos(h.all('.hr1')[k - 6]).y;
    const w = d.o === 'P' ? 78 : 58; h.sticker(237, a.x + a.w - w - 10, y(8) - w / 2 + 4, w, 8); h.sticker(241, a.x + a.w - w - 10, y(20) - w / 2 + 6, w, -6);
    h.sticker(290, a.x + a.w - w - 8, y(16) - w / 2 + 8, w - 4, 6);
    const n = h.pos(h.box('To do')); h.sticker(248, n.x + n.w - 90, n.y + n.h - 86, 76, 8);
    const g = h.pos(h.box('Grateful')); h.sticker(285, g.x + g.w - 82, g.y + g.h - 74, 70, 6);
  },
  fin2: (h) => {
    const G = [['Summer trip', '$3,000', 12, 276], ['Rainy day', '$2,000', 12, 273], ['New laptop', '$900', 9, 251], ['Gifts', '$400', 15, 263]], C = ['#C9B9EC', '#B4D0EE', '#F5BFCF', '#EBD29C'];
    [1, 2, 3, 4].forEach((n, i) => { const b = h.box('Savings goal ' + n); h.fields(b, [G[i][0], G[i][1]], { fs: 22 }); h.all('.jar i', b).forEach((e, k) => { if (k < G[i][2]) { e.style.background = C[i]; e.style.borderColor = C[i]; e.style.color = '#26315A'; } }); const p = h.pos(b); h.sticker(G[i][3], p.x + p.w - 78, p.y + 26, 62, i % 2 ? 6 : -6); });
  },
  tra1: (h) => {
    h.fields(h.box('Trip'), ['b|Lisbon', 'April 8 – 11', 'Lina + Maya'], { fs: 22 });
    h.rows('.nums>div', ['Fly in, sunset walk', 'a|Tiles, trams + custard tarts', 'Day by the sea', 'Market, then fly home', 'Unpack + laundry'], h.box('Day by day'), 30, { fs: 21 });
    h.lines(h.box('Bookings'), ['x Flights', 'x Little hotel', 'x Airport bus', 'Boat tour', 'Dinner on Friday', 'Travel insurance']);
    h.table(h.box('Budget'), [['Flights', '$180'], ['Hotel', '$240'], ['Food', '$150'], ['Boat tour', '$35'], ['Fun', '$60']]);
    const p = h.pos(h.box('Day by day')), q = h.pos(h.box('Trip')); h.sticker(274, q.x + q.w - 96, q.y + 10, 80, 8); h.sticker(276, p.x + p.w - 100, p.y + p.h - 100, 84, -6); h.sticker(275, p.x + 24, p.y + p.h - 104, 80, 8);
  },
  rea1: (h) => { h.table(h.pg.querySelector('.tb'), [['x', 'Emma', 'Jane Austen', 'Jan 14', '*5'], ['x', 'Dracula', 'Bram Stoker', 'Jan 30', '*4'], ['x', 'Little Women', 'L. M. Alcott', 'Feb 12', '*5'], ['x', 'Persuasion', 'Jane Austen', 'Feb 25', '*5'], ['x', 'Jane Eyre', 'C. Brontë', 'Mar 9', '*4'], ['', 'Middlemarch', 'George Eliot', '', '']], { mid: false }); },
  mea1: (h) => {
    h.fields(h.box('Recipe'), ['p|Lemon cake', '12', '55 min'], { fs: 23 });
    h.lines(h.box('Ingredients'), ['x 250 g flour', 'x 200 g sugar', 'x 3 eggs', 'x 2 lemons', '120 g butter', '150 g yogurt', '2 tsp baking powder', 'A pinch of salt'], { fs: 21 });
    h.rows('.nums>div', ['Heat the oven to 175 °C', 'Beat butter + sugar', 'Add the eggs, one by one', 'Fold in flour + yogurt', 'Zest + juice of 2 lemons', 'a|Bake for 40 minutes', 'Cool, then glaze', 'p|Hide a slice for me!'], h.box('Method'), 30, { fs: 21 });
    const p = h.pos(h.box('Ingredients')); h.sticker(280, p.x + p.w / 2 - 60, p.y + p.h - 150, 120, -5);
  },
  hom1: (h) => { h.all('.cl>div').forEach((e, i) => { if (i % 4 !== 3) { const p = h.pos(e.querySelector('i')); h.tick(p.x, p.y - 3, 15); } }); const X = [['Water the plants', 'Wipe the table'], ['Change the sheets', 'Clean the mirror'], ['Descale the kettle', 'Wash the car'], ['Sort winter coats', 'Air the duvets']]; ['Daily', 'Weekly', 'Monthly', 'Seasonal'].forEach((t, i) => { const b = h.box(t); h.lines(b, X[i]); const p = h.pos(b); h.sticker([264, 265, 266, 289][i], p.x + p.w - 88, p.y + p.h - 90, 74, i % 2 ? 6 : -6); }); },
  wel2: (h) => { h.table(h.pg.querySelector('.tb'), [['Mar 1', 'Walk', '30', 'Fresh air!'], ['Mar 3', 'Yoga', '45', 'So relaxed'], ['Mar 5', 'Run', '25', 'p|New record'], ['Mar 8', 'Strength', '30', 'Tired but good'], ['Mar 10', 'Yoga', '45', 'Calm'], ['Mar 12', 'Swim', '40', 'b|Loved it'], ['Mar 14', 'Long walk', '60', 'Sunny'], ['Mar 16', 'Yoga', '45', 'Strong']], { fs: 20 }); },
};
