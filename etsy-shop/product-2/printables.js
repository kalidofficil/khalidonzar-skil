/*
 * printables.js — the 4 bonus printables at the end of START-HERE.pdf (pages 3 to 6).
 * White pages with soft accents, so they print well on a home printer.
 * Used by make_start_here.js; it passes in the shared header and footer.
 */
'use strict';

const CSS = `
.pr { background: #fff; padding: 0.5in 0.6in 0.5in; }
.pr .top { margin-bottom: 12px; }
.pr h1 { font-size: 30px; }
.pr .lead { font-size: 13px; margin-top: 4px; max-width: none; }
.line { border-bottom: 1.5px solid #E6D3D6; height: 26px; }
.field { display: flex; align-items: flex-end; gap: 8px; font-size: 12.5px; font-weight: 600; color: #7E3550; }
.field .line { flex: 1; height: 22px; }
.fields { display: grid; gap: 10px 18px; margin-top: 14px; }
.box { border: 1.5px solid #EAD9DC; border-radius: 16px; padding: 12px 14px; }
.box h3 { font-size: 14px; color: #7E3550; margin-bottom: 6px; }
/* no-spend */
.ns-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; margin-top: 16px; }
.ns-day { aspect-ratio: 1; border-radius: 50%; border: 2px dashed #E3B9C5; display: grid; place-items: center; font-family: Fraunces, serif; font-size: 17px; color: #B07C8C; }
.ns-day.w { border-color: #9FD3C2; color: #3E8C78; }
.legend { display: flex; gap: 18px; font-size: 11.5px; color: #6B5763; margin-top: 10px; }
.legend i { display: inline-block; width: 13px; height: 13px; border-radius: 50%; vertical-align: -2px; margin-right: 6px; }
/* bills */
table.bills { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 11px; margin-top: 12px; }
table.bills th { background: #F8DCDC; color: #7E3550; font-weight: 700; padding: 6px 2px; font-size: 10.5px; }
table.bills th:first-child { border-radius: 10px 0 0 0; text-align: left; padding-left: 10px; }
table.bills th:last-child { border-radius: 0 10px 0 0; }
table.bills td { border-bottom: 1px solid #F0E3E5; height: 31px; padding: 0; text-align: center; vertical-align: middle; color: #2E1F2A; font-weight: 400; white-space: normal; }
table.bills td:first-child { text-align: left; padding-left: 10px; }
table.bills td.sm { border-left: 1px solid #F6ECEE; }
.ck { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #D9B4C0; border-radius: 4px; }
/* paycheck plan */
.pp-top { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-top: 14px; }
.big { border-radius: 16px; padding: 12px 14px; }
.big .lab { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
.big .line { border-color: rgba(0,0,0,.12); height: 30px; }
.pp-cols { display: grid; grid-template-columns: 1.25fr 1fr; gap: 14px; margin-top: 14px; }
.rows .r { display: grid; grid-template-columns: 18px 1fr 70px; gap: 8px; align-items: end; height: 27px; border-bottom: 1px solid #F0E3E5; font-size: 11px; color: #B07C8C; }
.rows .r.h { font-weight: 700; color: #7E3550; border-bottom: 1.5px solid #EAD9DC; height: 22px; }
.sum { display: grid; grid-template-columns: 1fr 90px; align-items: end; height: 30px; border-bottom: 1px solid #F0E3E5; font-size: 12.5px; }
.sum.total { font-weight: 700; color: #076A5A; border-bottom: 2px solid #9FD3C2; }
/* jars */
.jars { display: grid; grid-template-columns: 1fr 1fr; gap: 26px 22px; margin-top: 18px; }
.jar { display: grid; grid-template-columns: 112px 1fr; gap: 12px; align-items: center; }
.jar svg { display: block; }
.jar .field { margin-bottom: 14px; font-size: 11.5px; }
.tip-p { margin-top: 12px; font-size: 11.5px; color: #6B5763; background: #FDF6F4; border-radius: 12px; padding: 9px 12px; }
`;

// A jar with `n` bands to colour in, bottom to top.
function jarSvg(n, tint) {
  const W = 112, H = 150, top = 30, bottom = 142, left = 12, right = 100;
  const step = (bottom - top) / n;
  let bands = '';
  for (let i = 0; i < n; i++) {
    const y = bottom - (i + 1) * step;
    bands += `<line x1="${left + 2}" y1="${y.toFixed(1)}" x2="${right - 2}" y2="${y.toFixed(1)}" stroke="${tint}" stroke-width="1" stroke-dasharray="3 3"/>`;
  }
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect x="30" y="6" width="52" height="14" rx="4" fill="#fff" stroke="#C99AAA" stroke-width="2"/>
    <path d="M34 20 h44 v6 c14 4 22 10 22 22 v84 c0 8 -5 12 -12 12 H24 c-7 0 -12 -4 -12 -12 V48 c0 -12 8 -18 22 -22 z" fill="#fff" stroke="#C99AAA" stroke-width="2"/>
    ${bands}
  </svg>`;
}

function pages(top, foot) {
  const days = Array.from({ length: 31 }, (_, i) => `<div class="ns-day${(i + 1) % 7 === 0 || (i + 1) % 7 === 6 ? ' w' : ''}">${i + 1}</div>`).join('');
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const billRows = Array.from({ length: 22 }, () =>
    `<tr><td></td><td class="sm"></td><td class="sm"></td>${months.map(() => '<td class="sm"><span class="ck"></span></td>').join('')}</tr>`).join('');
  const billRow = (n) => Array.from({ length: n }, () => '<div class="r"><span class="ck"></span><span></span><span></span></div>').join('');
  const jar = (tint) => `<div class="jar">${jarSvg(10, tint)}<div>
      <div class="field">Saving for<span class="line"></span></div>
      <div class="field">Goal<span class="line"></span></div>
      <div class="field">Each part =<span class="line"></span></div>
      <div class="field">Ready by<span class="line"></span></div></div></div>`;

  return `
<section class="page pr">
  ${top('Bonus printable')}
  <h1>No-spend <em>days</em></h1>
  <p class="lead">Colour a circle on every day you spend nothing extra (bills don't count). No streak to keep: every circle is a win on its own.</p>
  <div class="fields" style="grid-template-columns: 1fr 1fr">
    <div class="field">Month<span class="line"></span></div>
    <div class="field">My goal: __ no-spend days<span class="line"></span></div>
  </div>
  <div class="ns-grid">${days}</div>
  <div class="legend"><span><i style="background:#F8DCDC"></i>weekday</span><span><i style="background:#DDF1EA"></i>weekend (the hard ones)</span></div>
  <div class="fields" style="grid-template-columns: 1fr 1fr; margin-top: 16px">
    <div class="box"><h3>When I reach my goal, I get…</h3><div class="line"></div><div class="line"></div></div>
    <div class="box"><h3>What I did instead of spending</h3><div class="line"></div><div class="line"></div></div>
  </div>
  <div class="box" style="margin-top: 12px"><h3>Money I kept this month</h3><div class="line"></div></div>
  ${foot(3)}
</section>

<section class="page pr">
  ${top('Bonus printable')}
  <h1>Bill <em>checklist</em></h1>
  <p class="lead">Write each bill once. Tick the box when it is paid. One page covers your whole year.</p>
  <table class="bills">
    <tr><th style="width:30%">Bill</th><th style="width:7%">Due</th><th style="width:9%">Amount</th>${months.map((m) => `<th>${m}</th>`).join('')}</tr>
    ${billRows}
  </table>
  <p class="tip-p">Tip: write the due day big. Bills on autopay? Tick them anyway when you see them leave your account. It feels good.</p>
  ${foot(4)}
</section>

<section class="page pr">
  ${top('Bonus printable')}
  <h1>Paycheck <em>plan</em></h1>
  <p class="lead">One page per paycheck. Plan it on payday, then leave it on the fridge.</p>
  <div class="fields" style="grid-template-columns: 1fr 1fr">
    <div class="field">Payday<span class="line"></span></div>
    <div class="field">Covers until<span class="line"></span></div>
  </div>
  <div class="pp-top">
    <div class="big" style="background:#DDF1EA;color:#076A5A"><div class="lab">Money in</div><div class="line"></div></div>
    <div class="big" style="background:#FBF0D6;color:#9A5B00"><div class="lab">Bills &amp; debt</div><div class="line"></div></div>
    <div class="big" style="background:#ECE6F6;color:#6B55A6"><div class="lab">Left to spend</div><div class="line"></div></div>
  </div>
  <div class="pp-cols">
    <div class="box"><h3>Bills and debt this paycheck</h3>
      <div class="rows"><div class="r h"><span></span><span>What</span><span>Amount</span></div>${billRow(17)}</div></div>
    <div>
      <div class="box"><h3>The math</h3>
        <div class="sum"><span>Paycheck</span><span class="line"></span></div>
        <div class="sum"><span>+ Other money in</span><span class="line"></span></div>
        <div class="sum"><span>− Bills &amp; debt</span><span class="line"></span></div>
        <div class="sum"><span>− Savings jars</span><span class="line"></span></div>
        <div class="sum total"><span>= Left to spend</span><span class="line"></span></div>
        <div class="sum"><span>÷ Days until payday</span><span class="line"></span></div>
        <div class="sum total"><span>= Safe per day</span><span class="line"></span></div>
      </div>
      <div class="box" style="margin-top:12px"><h3>One small win this paycheck</h3><div class="line"></div><div class="line"></div></div>
      <div class="box" style="margin-top:12px"><h3>Coming up next paycheck</h3><div class="line"></div><div class="line"></div><div class="line"></div></div>
    </div>
  </div>
  ${foot(5)}
</section>

<section class="page pr">
  ${top('Bonus printable')}
  <h1>Savings <em>jars</em></h1>
  <p class="lead">Split each goal into 10 parts. Every time you save one part, colour a band. Watch the jar fill up.</p>
  <div class="jars">
    ${jar('#E3B9C5')}${jar('#9FD3C2')}${jar('#EBCB8B')}${jar('#C3B5E6')}${jar('#9CCFE8')}${jar('#E3B9C5')}
  </div>
  <p class="tip-p">Example: a $600 holiday goal is 10 parts of $60. Put $30 aside from each paycheck and you colour a band every two paydays.</p>
  ${foot(6)}
</section>`;
}

module.exports = { CSS, pages };
