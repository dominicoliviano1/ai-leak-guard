// Secret/PII detectors. Shared by the content script and test.js (node).
(() => {
  const luhn = (s) => {
    const d = s.replace(/\D/g, '');
    if (d.length < 13 || d.length > 19) return false;
    let sum = 0;
    for (let i = 0; i < d.length; i++) {
      let n = +d[d.length - 1 - i];
      if (i % 2) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
    }
    return sum % 10 === 0;
  };

  // Order matters: specific patterns run first so e.g. an Anthropic key isn't reported as an OpenAI key.
  const PATTERNS = [
    ['Private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g],
    ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
    ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})/g],
    ['Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}/g],
    ['OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/g],
    ['Stripe key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/g],
    ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/g],
    ['Google API key', /\bAIza[0-9A-Za-z_-]{35}/g],
    ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g],
    ['Database URL with password', /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@/]+:[^\s@/]+@\S+/g],
    ['Password / secret', /(?<![A-Za-z])(?:password|passwd|pwd|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*["']?[^\s"',;]{6,}/gi],
    ['US SSN', /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g],
    ['Credit card', /\b(?:\d[ -]?){12,18}\d\b/g, luhn],
  ];

  // Custom pattern {name, pattern, regex} -> RegExp. Throws on invalid input; used by the popup to validate.
  function compile({ pattern, regex }) {
    if (!pattern) throw new Error('Pattern is empty');
    const re = new RegExp(regex ? pattern : pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    if (re.test('')) throw new Error('Pattern matches empty text');
    re.lastIndex = 0;
    return re;
  }

  // Returns { findings: [{type, count}], redacted }. Custom patterns run first: they're the most specific.
  function scan(text, custom = []) {
    const own = [];
    for (const c of custom) {
      try { own.push([c.name, compile(c)]); } catch { /* bad stored pattern: skip it, keep the built-ins working */ }
    }
    const counts = {};
    let redacted = text;
    for (const [type, re, check] of [...own, ...PATTERNS]) {
      redacted = redacted.replace(re, (m) => {
        if (check && !check(m)) return m;
        counts[type] = (counts[type] || 0) + 1;
        return `[REDACTED ${type}]`;
      });
    }
    return { findings: Object.entries(counts).map(([type, count]) => ({ type, count })), redacted };
  }

  globalThis.LeakGuard = { scan, compile };
  if (typeof module !== 'undefined') module.exports = { scan, compile };
})();
