// Weak spots: every decision in the hand history lands on the chart's grid (hand × dealer card), red where you went off
// the chart, with the weakest spots priced by expected cost and a link to those hands in the history.
const { check, done } = require('../_util');
const { table } = require('./_table');

const hand = (n, x, tc = 0) => ({ n, t: 1.7e9 + n, m: 0, tc, b: 10, w: 0, y: -10, h: [['10♠ 6♥', 'Lose', 'lose']], d: ['10♣ 7♦', 17, 0], x });

(async () => {
  // newest first, as S.hlog keeps them
  const hlog = [
    hand(8, [['10,6 (16) vs 10', 'S', 'H', 0, 0.01]]),         // off the chart, played
    hand(7, [['K,6 (16) vs 10', 'H', 'H', 'S']]),              // first try off the chart, then corrected
    hand(6, [['9,7 (16) vs 10', 'H', 'H', 0]]),                // by the chart
    hand(5, [['A,7 (soft 18) vs 9', 'S', 'H', 0, 0.82]]),      // off the chart
    hand(4, [['8,8 (pair) vs A', 'P', 'P', 0], ['8,3 (11) vs A', 'D', 'D', 0]]),
    hand(3, [['5,3 (8) vs 6', 'H', 'H', 0]]),
    hand(2, [['10,2,5 (17) vs 7', 'S', 'S', 0]]),
    hand(1, [['A,5,5 (soft 21) vs 7', 'S', 'S', 0]]),          // no decision to speak of: left out
  ];
  const t = table({ hlog, rounds: 8 });
  const { q, all } = t;
  await t.sleep(60);
  const box = () => q('#wkbox'), cell = id => q(`#wkbox .wk [data-c="${id}"]`);
  check('the header counts the decisions and the mistakes', /8 decisions in 8 hands: 3 off the chart \(62% by the chart\)/.test(box().textContent), box().querySelector('.wks') && box().querySelector('.wks').textContent);
  check('one cell for each hand and dealer card that was played', all('#wkbox .wk td button').length === 6, all('#wkbox .wk td button').map(b => b.dataset.c));
  check('16 vs 10: two of three off the chart (the corrected first try counts), red with the number', cell('H16-8') && cell('H16-8').classList.contains('bad') && cell('H16-8').textContent === '2' && /2 of 3 off the chart/.test(cell('H16-8').getAttribute('aria-label')));
  check('soft 18 vs 9 sits in the A,7 row', cell('S18-7') && cell('S18-7').textContent === '1');
  check('plays by the chart are green and carry no number', ['P8-9', 'H11-9', 'H8-4', 'H17-5'].every(id => cell(id) && cell(id).classList.contains('ok') && cell(id).textContent === ''));
  check('a three-card 17 counts as 17 or more, 8 as 8 or less', !!cell('H17-5') && !!cell('H8-4'));
  const tops = all('#wkbox .wkt');
  check('weakest spots: the expensive mistake first, then the frequent cheap one', tops.length === 2 && /^Soft 18 \(A,7\) vs 9/.test(tops[0].textContent) && /^Hard 16 vs 10/.test(tops[1].textContent), tops.map(b => b.textContent));
  check('each one says what you played and what the chart says, with its price', /You played Stand; the chart says Hit · about 8\.\d% of the bet each time/.test(tops[0].textContent) && /You played Stand ×2; the chart says Hit ×3/.test(tops[1].textContent), tops.map(b => b.textContent));

  cell('H16-8').click();
  let det = q('#wkbox tr.wkr');
  check('a cell opens its detail right under its row', det && det.previousElementSibling.contains(cell('H16-8')) && /Hard 16 vs 10: 3 decisions, 2 off the chart \(67%\)/.test(det.textContent), det && det.textContent);
  check('…marked as open', cell('H16-8').classList.contains('on') && cell('H16-8').getAttribute('aria-expanded') === 'true');
  cell('H16-8').click();
  check('the same cell closes it again', !q('#wkbox tr.wkr'));
  q('#wkbox .wkt').click();
  det = q('#wkbox tr.wkr');
  check('a weak spot in the list opens its cell', det && /Soft 18 \(A,7\) vs 9: 1 decision, 1 off the chart/.test(det.textContent));
  cell('H16-8').click();
  q('#wkbox [data-h]').click();
  await t.sleep(10);
  const chip = q('#hFil [data-f=cell]');
  check('"Show these hands" opens the history on that cell', !q('#histPg').hidden && chip && chip.getAttribute('aria-pressed') === 'true' && /Hard 16 vs 10\s*3/.test(chip.textContent) && all('#hList .he').length === 3, chip && chip.textContent);
  q('#hFil [data-f=all]').click();
  check('the other filters still work next to it', all('#hList .he').length === 8 && !!q('#hFil [data-f=cell]'));
  q('#histClose').click(); q('#btnHist').click();
  check('the history button opens it without the cell filter', !q('#hFil [data-f=cell]') && all('#hList .he').length === 8);
  q('#histClose').click();

  // the last 100 hands or all of them
  const many = [];
  for (let i = 150; i > 50; i--) many.push(hand(i, [['10,7 (17) vs 7', 'S', 'S', 0]]));
  for (let i = 50; i > 0; i--) many.push(hand(i, [['10,6 (16) vs 10', 'S', 'H', 0]]));
  const u = table({ hlog: many, rounds: 150 });
  await u.sleep(60);
  const ub = () => u.q('#wkbox');
  check('with more than 100 hands it looks at the last 100 first', u.q('#wkbox [data-n="100"]').getAttribute('aria-pressed') === 'true' && /100 decisions in the last 100 hands: 0 off the chart/.test(ub().textContent) && /No mistakes in these hands/.test(ub().textContent));
  u.q('#wkbox [data-n="0"]').click();
  check('"All" takes in the whole history', /150 decisions in 150 hands: 50 off the chart/.test(ub().textContent) && u.q('#wkbox .wk [data-c="H16-8"]').textContent === '50');
  const few = table({});
  await few.sleep(60);
  check('no hands yet: a word on what will show here, no filter', /No decisions yet/.test(few.q('#wkbox').textContent) && !few.q('#wkbox [data-n]'));

  // real play: every decision of the table lands on the grid
  const p = table({ hlog: [] });
  await p.start();
  for (let i = 0; i < 6; i++) {
    await p.toBet(); p.bet(10); p.q('#deal').click();
    await p.playOut(en => en.find(b => b.dataset.a === 'S') || en[0]);
    p.q('#nextR') && p.q('#nextR').click();
  }
  await p.sleep(20);
  const L = p.S().hlog, nx = L.reduce((a, r) => a + r.x.length, 0), m = /(\d+) decisions? in (\d+) hands?/.exec(p.q('#wkbox').textContent);
  check('after real hands the grid counts every decision in the history', L.length >= 6 && (nx === 0 ? /No decisions yet/.test(p.q('#wkbox').textContent) : m && +m[1] === nx && +m[2] === L.length), { hands: L.length, decisions: nx, text: m && m[0] });
  check('no script errors', t.errors.length + u.errors.length + few.errors.length + p.errors.length === 0, t.errors.concat(u.errors, few.errors, p.errors));
  done();
})();
