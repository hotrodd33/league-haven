// Applies the `headers` rules from vercel.json when the app runs off Vercel
// (Docker, a VPS). Vercel's edge applies them itself, so vercel.json stays the
// one place the CSP and other security headers are defined.
const fs = require('fs');
const path = require('path');

// Turns a vercel.json `source` such as "/site/(.*)" into an anchored RegExp.
// Only the "(.*)" wildcard is supported, which is all vercel.json uses.
function sourceToRegExp(source) {
  const parts = source.split('(.*)').map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp('^' + parts.join('.*') + '$');
}

// Headers for a path, in vercel.json order: a later matching rule overrides
// an earlier one with the same header name, as on Vercel.
function headersForPath(rules, urlPath) {
  const out = {};
  for (const rule of rules) {
    if (!sourceToRegExp(rule.source).test(urlPath)) continue;
    for (const { key, value } of rule.headers) out[key] = value;
  }
  return out;
}

function loadRules(file = path.join(__dirname, '..', 'vercel.json')) {
  return JSON.parse(fs.readFileSync(file, 'utf8')).headers || [];
}

function vercelHeaders(rules = loadRules()) {
  return (req, res, next) => {
    const headers = headersForPath(rules, req.path);
    for (const key of Object.keys(headers)) res.setHeader(key, headers[key]);
    next();
  };
}

module.exports = { sourceToRegExp, headersForPath, loadRules, vercelHeaders };
