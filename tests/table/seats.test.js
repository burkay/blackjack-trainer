// Seats by the number of players: :root[data-seats] says how many sit at the table (you + others); the stylesheet hides the
// empty seats, spreads the rest and zooms the cards (alone: --zfit, measured in a real browser; jsdom has no layout).
// Players who join or leave in the middle of a hand do so from the next hand, so the layout never jumps during a hand.
const { check, done } = require('../_util');
const { table } = require('./_table');

(async () => {
  const t = table({ bots: 0 });
  const { q, all, sleep } = t, html = t.w.document.documentElement;
  await t.start(); await t.toBet();
  check('alone: one seat, the other two empty', html.dataset.seats === '1' && all('.seat.empty').length === 2);
  q('#b-2').click(); await sleep(5);
  check('two players join between hands at once: three seats', html.dataset.seats === '3' && all('.seat.empty').length === 0);
  q('#b-1').click(); await sleep(5);
  check('one other player: two seats, Player 1 on seat 2', html.dataset.seats === '2' && q('.seat.s0').classList.contains('empty') && !q('.seat.s2').classList.contains('empty'));
  t.bet(10); q('#deal').click();
  for (let i = 0; i < 2000 && !q('#a-S:not([disabled])') && !t.ask().startsWith('This hand'); i++) await sleep(1);
  q('#b-0').click(); await sleep(5);
  check('leaving in the middle of a hand: the table keeps its seats until the hand is over', html.dataset.seats === '2');
  await t.playOut(en => en.find(b => b.dataset.a === 'S') || en[0]);
  q('#nextR') && q('#nextR').click();
  await t.toBet();
  check('…and is alone from the next hand', html.dataset.seats === '1');
  const css = t.w.document.querySelector('style').textContent;
  check('the stylesheet hides empty seats when fewer than three play', css.includes(':root:is([data-seats="1"],[data-seats="2"]) .seat.empty{display:none}'));
  check('alone the dealer\'s cards and yours take the measured zoom', css.includes(':root[data-seats="1"]{--zd:var(--zfit,1);--zm:var(--zfit,1)}') && css.includes('#dealerCards{--cw:calc(var(--cwb)*var(--zd))}'));
  check('no zoom is set without a real layout to measure', !html.style.getPropertyValue('--zfit'));
  check('no script errors', t.errors.length === 0, t.errors);
  done();
})();
