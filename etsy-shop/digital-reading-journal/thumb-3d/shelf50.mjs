// The filled shelf: 50 public-domain classics and their spine colours. Used by the thumbnail and the videos.
// Short names, the way a reader writes them on a spine.
export const T = ['Pride and Prejudice', 'Jane Eyre', 'Little Women', 'Emma', 'Dracula', 'The Secret Garden', 'Persuasion', 'Frankenstein', 'Anne of Green Gables', 'Heidi', 'Peter Pan', 'Middlemarch', 'Treasure Island',
  'Wuthering Heights', 'Black Beauty', 'Sherlock Holmes', 'The Odyssey', 'North and South', 'Moby Dick', 'Little Princess', 'Kidnapped', 'Walden', 'Cranford', 'Ivanhoe', 'Daisy Miller',
  'Great Expectations', 'Northanger Abbey', 'The Moonstone', 'Villette', 'Alice in Wonderland', 'Dorian Gray', 'Mansfield Park', 'The Time Machine', 'Agnes Grey', 'Oliver Twist', 'Pinocchio', 'Ulysses', 'The Jungle Book',
  'Sense & Sensibility', 'Candide', 'Don Quixote', 'Shirley', 'Les Miserables', 'The Iliad', 'Silas Marner', 'War and Peace', 'Bleak House', 'White Fang', 'My Antonia', 'Evelina'];
export const C = ['#B8336F', '#F08FB2', '#5E8A6E', '#F2B45A', '#7A1E4E', '#F7BFD0', '#8FBF9F', '#D9577F', '#4A1838', '#F6D6A0'];
export const DARK = new Set(['#B8336F', '#5E8A6E', '#7A1E4E', '#D9577F', '#4A1838']);
export const seq = [0, 5, 2, 8, 1, 3, 4, 6, 7, 9, 0, 2, 5, 8, 1, 6, 0, 3, 4, 5, 7, 2, 9, 8, 1, 4, 3, 0, 6, 5, 7, 8, 1, 2, 9, 0, 4, 5, 3, 7, 6, 8, 1, 0, 2, 5, 4, 3, 7, 1];
/** JS that fills the shelf inside the page. colours: {spine number: hex} overrides. */
export const shelfFill = (colours = {}) => `document.querySelectorAll('#shelf1 a.sp').forEach((s, k) => { const n = +s.getAttribute('href').slice(3); const T = ${JSON.stringify(T)}, C = ${JSON.stringify(C)}, S = ${JSON.stringify(seq)}, D = ${JSON.stringify([...DARK])};
  const c = (${JSON.stringify(colours)})[n] ?? C[S[n - 1]]; s.style.background = c; s.style.borderColor = 'rgba(60,15,40,.28)';
  const h = Object.assign(document.createElement('span'), { className: 'hw', textContent: T[n - 1] }); h.style.color = D.includes(c) ? '#FFF1F6' : '#3A1530'; h.style.lineHeight='1.35'; h.style.fontSize='23px'; h.style.paddingInlineEnd='9px'; h.style.marginTop='0'; s.insertBefore(h, s.querySelector('span')); });`;
