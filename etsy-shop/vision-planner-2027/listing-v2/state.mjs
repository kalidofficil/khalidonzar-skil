// The plan shown on every screen of the listing: the real app, filled in like a user would by mid May.
// Runs in the page. `pics` are the user's own pictures (data URIs), the rest are the app's sample photos.
export const DATE = '2027-05-20';
export function plan({ pics, theme, opts }) {
  const S = window.__qw.state(); let n = 0; const id = () => 'q' + (++n).toString(36);
  const g = (title, by, img, unit, target, value, days, why, ms) => ({ id: id(), title, by, img, unit, target, value, days, why, ms: ms.map(([t, m, st]) => ({ id: id(), t, m, steps: st.map(([s, min, at]) => ({ id: id(), t: s, min, done: !!at, at: at || null })) })) });
  Object.assign(S, { v: 1, theme, weekStart: 1, sample: false, word: 'gently, then boldly' });
  S.board = [pics.travel, pics.morning, pics.books, pics.camera, pics.home, pics.flowers]; S.boardCap = ['sunset trips', 'slow days', '24 books', 'learn photography', 'a cosy home', 'flowers'];
  S.goals = [
    g('Launch my side project', 9, pics.desk, 'steps', 12, 8, [0, 1, 0, 1, 0, 1, 0], 'So I can build something that is mine.', [
      ['Pick one idea and write it down', 2, [['List 5 ideas I keep coming back to', 20, '2027-01-12'], ['Choose one and write one sentence about it', 15, '2027-01-14'], ['Tell one friend about it', 10, '2027-01-19']]],
      ['A simple first version', 5, [['Sketch the first page on paper', 30, '2027-04-08'], ['List the 3 things it must do', 15, '2027-05-12'], ['Build version 1, ugly is fine', 60]]],
      ['First 10 people try it', 7, [['Write a short message to share it', 20], ['Ask 10 people to try it', 30], ['Write down what they said', 20]]],
      ['Make it official', 9, [['Pick a name and a colour', 30], ['Set a launch date', 10]]]]),
    g('Read 24 books', 12, pics.books, 'books', 24, 11, [1, 1, 1, 1, 1, 1, 1], 'Less scrolling, more stories.', [
      ['6 books finished', 3, [['Read 10 pages after dinner', 20, '2027-01-11'], ['Pick the next book before this one ends', 10, '2027-02-20']]],
      ['12 books finished', 6, [['Read 20 pages before bed', 25, opts.ticked >= 1 ? '2027-05-20' : null], ['Try one audiobook on a walk', 30]]],
      ['18 books finished', 9, [['Read one classic I always skipped', 30]]],
      ['24 books finished', 12, [['Write my top 3 of the year', 20]]]]),
    g('Learn photography', 10, pics.camera, 'photos I love', 30, 17, [1, 0, 1, 0, 1, 1, 0], 'To see the beauty in ordinary days.', [
      ['Know my camera', 3, [['Read the camera basics for 20 minutes', 20, '2027-01-13'], ['Take 10 photos on a slow walk', 30, '2027-01-16'], ['Try one photo in soft morning light', 25, '2027-03-06']]],
      ['A small photo series', 6, [['Take 5 photos in golden light', 40, opts.ticked >= 2 ? '2027-05-20' : null], ['Pick my 3 favourites', 15]]],
      ['Print my 12 favourites', 10, [['Choose 12 photos for the wall', 20]]]]),
    g('Save for a sunset beach trip', 8, pics.travel, '$ saved', 1800, 1250, [0, 0, 0, 0, 1, 1, 0], 'A week of sun, sea and slow dinners.', [
      ['Trip fund opened', 1, [['Open a separate savings pot', 15, '2027-01-09'], ['Set an automatic $150 each month', 10, '2027-01-09']]],
      ['Half way there', 4, [['Sell 3 things I no longer use', 40, '2027-04-10']]],
      ['Flights and stay booked', 6, [['Compare 3 flight dates', 30, opts.ticked >= 3 ? '2027-05-20' : null], ['Book the stay', 20]]]]),
    g('Grow a little flower garden', 5, pics.flowers, 'pots', 10, 7, [1, 0, 0, 0, 0, 0, 0], 'Slow Sundays with dirt on my hands.', [
      ['First pot planted', 2, [['Buy 3 pots, soil and bulbs', 20, '2027-01-17'], ['Plant the first pot', 45, '2027-02-14']]],
      ['A full windowsill', 5, [['Plant 5 more pots', 60, '2027-04-25'], ['Water them every Sunday', 10, '2027-05-02'], ['Pick the first bouquet', 15]]]])
  ];
  if (opts.eight) S.goals.push(
    g('Run my first 5K', 9, 'run', 'runs', 40, 18, [0, 1, 0, 1, 0, 0, 1], 'To feel strong and clear-headed.', [['Run 10 minutes without stopping', 4, [['Walk and run for 20 minutes', 20, '2027-03-02']]]]),
    g('Bake bread every month', 12, 'bake', 'loaves', 12, 5, [0, 0, 0, 0, 0, 0, 1], 'The house smells like home.', [['First good loaf', 3, [['Feed the starter', 10, '2027-02-21']]]]),
    g('More quiet evenings', 11, 'calm', 'evenings', 50, 21, [0, 0, 1, 0, 1, 0, 0], 'Phone away, candle on.', [['Ten quiet evenings', 5, [['Put the phone in the kitchen', 5, '2027-05-04']]]]));
  S.log = {}; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let d = new Date('2027-01-01T12:00'); d < new Date((opts.until || '2027-05-20') + 'T12:00'); d.setDate(d.getDate() + 1)) { const k = d.toISOString().slice(0, 10), m = d.getMonth(); if (rnd() < [.62, .68, .76, .82, .9, .9, .85, .8, .88, .9, .9, .9][m] || (k >= '2027-04-20' && k <= '2027-05-07')) S.log[k] = { show: true, note: '' }; }
  if (opts.note !== false) S.log['2027-05-20'] = { show: !!opts.show, dump: opts.dump ?? 'call Mum about Sunday\nnew film for the camera\nbook club snacks', note: opts.line ?? 'Golden light on the walk home.', mood: 3 };
  S.reviews = { 3: { win: 'Read 3 books and planted 5 new pots.', worked: 'Ten quiet minutes before bed.', drop: 'Planning too much on Mondays.', next: 'Build version 1 of my project.' }, 4: { win: 'Read 3 books. The trip fund passed $1,200.', worked: 'Ten quiet minutes before bed.', drop: 'Planning too much on Mondays.', next: 'Book the stay for our beach trip.' } };
  window.__qw.paint();
}
