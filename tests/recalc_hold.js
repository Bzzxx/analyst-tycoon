// Recalculates the numbers of case 5 ("Casino GGR dropped") from its inputs.
// Run: node tests/recalc_hold.js  — prints the table; exit 1 if it doesn't match the numbers shown in the case.
const GGR0 = 1.0;        // $M, average of 4 previous weeks
const HOLD0 = 0.041;     // usual hold
const PLAYERS = -0.01;   // active players −1%
const BETS = +0.02;      // bets per player +2%
const JACKPOT = 0.25;    // $M, one-off jackpot win

const T0 = GGR0 / HOLD0;                          // turnover (bets), $M
const T1 = T0 * (1 + PLAYERS) * (1 + BETS);       // this week's turnover
const GGR1 = T1 * HOLD0 - JACKPOT;                // this week's GGR
const hold1 = GGR1 / T1;
const holdNoJ = (GGR1 + JACKPOT) / T1;
const dGGR = GGR1 - GGR0, dPct = dGGR / GGR0;

const rows = [
  ['T0 = GGR0 / hold0, $M', T0.toFixed(2), '24.39'],
  ['T1 = T0 × 0.99 × 1.02, $M', T1.toFixed(2), '24.63'],
  ['GGR = T1 × 0.041 − 0.25, $M', GGR1.toFixed(3), '0.760'],
  ['hold, %', (hold1 * 100).toFixed(2), '3.08'],
  ['hold without jackpot, %', (holdNoJ * 100).toFixed(2), '4.10'],
  ['ΔGGR, $k', Math.round(dGGR * 1000).toString(), '-240'],
  ['ΔGGR, %', Math.round(dPct * 100).toString(), '-24'],
];
let ok = true;
for (const [name, got, want] of rows) { const m = got === want; ok = ok && m; console.log((m ? 'OK  ' : 'DIFF') + ' ' + name.padEnd(30) + got.padStart(8) + '  expected ' + want); }
console.log('Shown in the case: GGR ~$' + GGR1.toFixed(2) + 'M, hold ' + (HOLD0 * 100).toFixed(1) + '% → ' + (hold1 * 100).toFixed(1) + '%, ≈ −$' + Math.round(-dGGR * 1000) + 'k (' + Math.round(dPct * 100) + '%), jackpot $' + JACKPOT * 1000 + 'k');
console.log(ok ? 'MATCH' : 'MISMATCH');
process.exit(ok ? 0 : 1);
