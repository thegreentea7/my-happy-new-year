'use strict';

const WorkshopNumbers = (() => {
  const integer = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0});
  const decimal = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2});
  const savedInteger = /^(0|[1-9][0-9]{0,63})$/;
  const suffixes = ['млн','млрд','трлн','квадр.','квинт.','секст.','септ.','окт.','нонилл.'];
  const prefixes = ['','ун','дуо','тре','кваттуор','квин','секс','септен','окто','новем'];
  const decades = ['дециллион','вигинтиллион','тригинтиллион','квадрагинтиллион','квинквагинтиллион',
    'сексагинтиллион','септуагинтиллион','октогинтиллион','нонагинтиллион'];
  for (const decade of decades) {
    for (const prefix of prefixes) suffixes.push(prefix + decade);
  }
  const normalize = value => typeof value === 'string' ? BigInt(value) : value;

  function exact(value, fractional=false) {
    value = normalize(value);
    return fractional ? decimal.format(value) : integer.format(typeof value === 'number' ? Math.trunc(value) : value);
  }

  function compactParts(value, fractional=false) {
    value = normalize(value);
    if (typeof value === 'number' && !Number.isFinite(value)) return ['Infinity', ''];
    const negative = value < 0;
    const magnitude = negative ? -value : value;
    if (magnitude < 1_000_000) return [exact(value, fractional), ''];
    const whole = typeof magnitude === 'bigint' ? magnitude : BigInt(Math.trunc(magnitude));
    let group = Math.floor((whole.toString().length - 1) / 3) - 2;
    if (group >= suffixes.length) return ['Infinity', ''];
    let unit = 1000n ** BigInt(group + 2);
    // At 999.5 a rounded mantissa reaches 1000, so display the next unit.
    if (whole >= 1000n * unit - unit / 2n) {
      unit *= 1000n;
      group++;
    }
    if (group >= suffixes.length) return ['Infinity', ''];
    const rounded = (whole * 1000n + unit / 2n) / unit;
    const fraction = (rounded % 1000n).toString().padStart(3, '0').replace(/0+$/, '');
    const digits = (negative ? '−' : '') + (rounded / 1000n) + (fraction ? ',' + fraction : '');
    return [digits, suffixes[group]];
  }

  function compact(value, fractional=false) {
    const [digits, suffix] = compactParts(value, fractional);
    return suffix ? digits + '\u00a0' + suffix : digits;
  }

  function readGiftTotal(value) {
    if (typeof value === 'string' && savedInteger.test(value)) return BigInt(value);
    if (Number.isSafeInteger(value) && value >= 0) return BigInt(value);
    return null;
  }

  function saveGiftTotal(value) {
    return typeof value !== 'bigint' ? value : value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : String(value);
  }

  function label(value, fractional=false) {
    const short = compact(value, fractional);
    const full = exact(value, fractional);
    return short === full ? short : '<span title="' + full + '">' + short + '</span>';
  }

  function show(node, text, title) {
    if (node.textContent !== text) node.textContent = text;
    if (node.title !== title) node.title = title;
  }

  return {compact,compactParts,exact,label,show,readGiftTotal,saveGiftTotal};
})();
