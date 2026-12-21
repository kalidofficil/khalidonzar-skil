// Put the title and author on each AI art tile -> finished 2:3 cover (480x720) for make_shots.py.
// usage: node title_covers.js <art dir with NN.png> <out dir>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const FONTS = path.join(__dirname, '..', '..', 'book-tracker', 'fonts');
const b64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, f)).toString('base64')}) format('woff2')`;

const BOOKS = [
  ['A Study in Scarlet', 'Arthur Conan Doyle'], ['The Sign of Four', 'Arthur Conan Doyle'],
  ['Treasure Island', 'Robert Louis Stevenson'], ['The Wonderful Wizard of Oz', 'L. Frank Baum'],
  ['Peter Pan', 'J. M. Barrie'], ['A Christmas Carol', 'Charles Dickens'], ['Pride and Prejudice', 'Jane Austen'],
  ['Jane Eyre', 'Charlotte Brontë'], ['Frankenstein', 'Mary Shelley'], ['Emma', 'Jane Austen'],
  ['The Adventures of Sherlock Holmes', 'Arthur Conan Doyle'], ['Dracula', 'Bram Stoker'], ['Persuasion', 'Jane Austen'],
  ['Moby-Dick', 'Herman Melville'], ['The Count of Monte Cristo', 'Alexandre Dumas'], ['Wuthering Heights', 'Emily Brontë'],
  ['North and South', 'Elizabeth Gaskell'], ['Sense and Sensibility', 'Jane Austen'],
  ['The Picture of Dorian Gray', 'Oscar Wilde'], ['Little Women', 'Louisa May Alcott'], ['Northanger Abbey', 'Jane Austen'],
  ['Great Expectations', 'Charles Dickens'], ['Anna Karenina', 'Leo Tolstoy'], ['Mansfield Park', 'Jane Austen'],
  ['The Secret Garden', 'Frances Hodgson Burnett'], ["Alice's Adventures in Wonderland", 'Lewis Carroll'],
  ['Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson'], ['Middlemarch', 'George Eliot'], ['Les Misérables', 'Victor Hugo'],
  ['The Woman in White', 'Wilkie Collins'], ['The Time Machine', 'H. G. Wells'], ['Anne of Green Gables', 'L. M. Montgomery'],
  ['Anne of Avonlea', 'L. M. Montgomery'], ['Anne of the Island', 'L. M. Montgomery'],
  ['The Hound of the Baskervilles', 'Arthur Conan Doyle'], ['Little Men', 'Louisa May Alcott'],
  ['The Phantom of the Opera', 'Gaston Leroux'], ['The Age of Innocence', 'Edith Wharton'],
  ['A Room with a View', 'E. M. Forster'], ['The Scarlet Pimpernel', 'Baroness Orczy'],
  ['The Three Musketeers', 'Alexandre Dumas'], ['Villette', 'Charlotte Brontë'],
  ['Pride and Prejudice', 'Jane Austen', 'Illustrated Edition'], ['The Wind in the Willows', 'Kenneth Grahame'],
  ['Emma', 'Jane Austen', 'Clothbound'], ['Persuasion', 'Jane Austen', "Collector's Edition"],
];
// alternate layouts so the shelf doesn't look stamped out
const LAYOUTS = ['top', 'bottom', 'band'];

(async () => {
  const [src, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 720 }, deviceScaleFactor: 1 });
  for (let i = 0; i < BOOKS.length; i++) {
    let f = path.join(src, String(i).padStart(2, '0') + '.png');
    if (!fs.existsSync(f)) f = f.replace(/\.png$/, '.jpg');
    if (!fs.existsSync(f)) { console.log('missing', f); continue; }
    const [title, author, ed] = BOOKS[i];
    const lay = LAYOUTS[i % 3];
    const art = 'data:image/' + (f.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64');
    const size = title.length > 26 ? 44 : title.length > 16 ? 52 : 62;
    const html = `<html><head><style>
@font-face{font-family:Corm;font-weight:600;src:${b64('cormorant-garamond-latin-600-normal.woff2')}}
@font-face{font-family:Corm;font-weight:700;src:${b64('cormorant-garamond-latin-700-normal.woff2')}}
@font-face{font-family:Corm;font-weight:500;font-style:italic;src:${b64('cormorant-garamond-latin-500-italic.woff2')}}
*{margin:0;box-sizing:border-box}
body{width:480px;height:720px;position:relative;overflow:hidden;font-family:Corm,serif;background:url(${art}) center/cover}
.sh{position:absolute;left:0;right:0;height:300px}
.top .sh{top:0;background:linear-gradient(rgba(17,22,42,.82),rgba(17,22,42,0))}
.bottom .sh{bottom:0;background:linear-gradient(rgba(17,22,42,0),rgba(17,22,42,.85))}
.t{position:absolute;left:34px;right:34px;text-align:center;color:#F7F1E8;text-shadow:0 2px 10px rgba(0,0,0,.45)}
.top .t{top:40px}.bottom .t{bottom:40px}
.band .t{top:50%;transform:translateY(-50%);background:rgba(247,241,232,.92);color:#1D2440;text-shadow:none;
  padding:26px 22px;border:2px solid #C9B8F0;outline:1px solid rgba(247,241,232,.92);outline-offset:6px}
h1{font-weight:700;font-size:${size}px;line-height:1.02;letter-spacing:.5px}
.a{font-style:italic;font-weight:500;font-size:26px;margin-top:12px;opacity:.95}
.e{font-weight:600;font-size:15px;letter-spacing:3px;text-transform:uppercase;margin-top:8px;color:#F2B8C6}
.band .e{color:#7A5C8E}
.orn{font-size:18px;color:#F2B8C6;letter-spacing:8px;margin:8px 0 2px}.band .orn{color:#A792DA}
.spine{position:absolute;left:0;top:0;bottom:0;width:14px;background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(255,255,255,.08),rgba(0,0,0,0))}
</style></head><body class="${lay}"><div class="sh"></div><div class="spine"></div>
<div class="t"><h1>${title}</h1><div class="orn">✦ ✦ ✦</div><div class="a">${author}</div>${ed ? `<div class="e">${ed}</div>` : ''}</div>
</body></html>`;
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, String(i).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 90 });
  }
  await browser.close();
  console.log('done');
})();
