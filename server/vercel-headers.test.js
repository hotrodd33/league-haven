const test = require('node:test');
const assert = require('node:assert/strict');
const { sourceToRegExp, headersForPath, loadRules } = require('./vercel-headers');

test('sourceToRegExp matches the (.*) wildcard and nothing else', () => {
  const all = sourceToRegExp('/(.*)');
  assert.ok(all.test('/'));
  assert.ok(all.test('/api/teams'));

  const site = sourceToRegExp('/site/(.*)');
  assert.ok(site.test('/site/'));
  assert.ok(site.test('/site/team/7'));
  assert.ok(!site.test('/site'));
  assert.ok(!site.test('/sites/x'));
  assert.ok(!site.test('/x/site/y'));
});

test('a later matching rule overrides the same header', () => {
  const rules = [
    { source: '/(.*)', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'A', value: '1' }] },
    { source: '/site/(.*)', headers: [{ key: 'X-Frame-Options', value: 'ALLOWALL' }] },
  ];
  assert.deepEqual(headersForPath(rules, '/teams'), { 'X-Frame-Options': 'SAMEORIGIN', A: '1' });
  assert.deepEqual(headersForPath(rules, '/site/game/3'), { 'X-Frame-Options': 'ALLOWALL', A: '1' });
});

test('vercel.json keeps the zvbl.org frame-ancestors on /site', () => {
  const rules = loadRules();
  const portal = headersForPath(rules, '/');
  const site = headersForPath(rules, '/site/');
  assert.equal(portal['X-Frame-Options'], 'SAMEORIGIN');
  assert.match(portal['Content-Security-Policy'], /frame-src 'none'/);
  assert.equal(site['X-Frame-Options'], 'ALLOWALL');
  assert.match(site['Content-Security-Policy'], /frame-ancestors 'self' https:\/\/zvbl\.org https:\/\/www\.zvbl\.org/);
});
