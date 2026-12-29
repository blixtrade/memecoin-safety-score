import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
export const USAGE = 'Usage: memecoin-safety-score <mint> [--json] [--min-score <0-99>]';

/** Validate a --min-score value; returns undefined when the flag is absent. */
export function parseMinScore(value) {
  if (value === undefined) return undefined;
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < 0 || n > 99) throw new Error('--min-score must be a number between 0 and 99');
  return n;
}

/** The scored safety check, with the reasons behind the score. */
export const safety = (mint, o = {}) => call('/v1/memecoin/token/' + addr(mint, 'mint') + '/safety', o);

export function view(d) {
  const confidence = d.confidence ? '   (' + d.confidence + ' confidence)' : '';
  const out = [
    (d.symbol ? '$' + d.symbol + '  ' : '') + d.mint,
    'Score:   ' + d.score + ' / 99' + confidence,
    'Verdict: ' + (d.verdict || '-'),
    '',
  ];
  for (const r of d.reasons || []) out.push((r.good ? '  [ok] ' : '  [!!] ') + r.fact);
  if ((d.blind || []).length) out.push('', 'Could not check: ' + d.blind.join('; '));
  return out.join('\n');
}

export async function run(args) {
  if (!args._[0]) throw new Error(USAGE);
  const data = await safety(args._[0]);
  return { data, text: view(data) };
}
