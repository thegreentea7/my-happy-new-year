'use strict';

const WorkshopNumbers = (() => {
  const integer = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0});
  const decimal = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2});
  const savedInteger = /^(0|[1-9][0-9]{0,63})$/;
  const suffixes = ['тыс.','млн','млрд','трлн','квадр.','квинт.'];
  const normalize = value => typeof value === 'string' ? BigInt(value) : value;

  function exact(value, fractional=false) {
    value = normalize(value);
    return fractional ? decimal.format(value) : integer.format(typeof value === 'number' ? Math.trunc(value) : value);
  }

  function compact(value, fractional=false, digits=2) {
    value = normalize(value);
    const negative = value < 0;
    const magnitude = negative ? -value : value;
    if (magnitude < 1000 || (typeof value === 'number' && !Number.isFinite(value))) {
      return exact(value, fractional);
    }
    const whole = typeof magnitude === 'bigint' ? magnitude : BigInt(Math.trunc(magnitude));
    let unit = 1000n;
    let group = 0;
    while (group + 1 < suffixes.length && whole >= unit * 1000n) {
      unit *= 1000n;
      group++;
    }
    // Truncate so an amount never appears to have reached the next threshold early.
    let suffix = suffixes[group];
    if (whole >= unit * 1000n) {
      const exponent = whole.toString().length - 1;
      unit = 10n ** BigInt(exponent);
      suffix = 'e' + exponent;
    }
    const fraction = (whole % unit * 10n ** BigInt(digits) / unit).toString().padStart(digits, '0').replace(/0+$/, '');
    return (negative ? '−' : '') + (whole / unit) + (fraction ? ',' + fraction : '') + '\u00a0' + suffix;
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

  return {compact,exact,label,show,readGiftTotal,saveGiftTotal};
})();
