const test = require('node:test');
const assert = require('node:assert/strict');
const { buildConnectionString } = require('./db');

const sslmode = url => new URL(buildConnectionString(url)).searchParams.get('sslmode');

test('remote databases such as Neon keep verify-full', () => {
  assert.equal(sslmode('postgresql://u:p@ep-x-pooler.us-east-2.aws.neon.tech/db?sslmode=require'), 'verify-full');
  assert.equal(sslmode('postgresql://u:p@db.example.com/db'), 'verify-full');
});

test('a database on the same host or Docker network has TLS off', () => {
  assert.equal(sslmode('postgresql://u:p@localhost:5432/db'), 'disable');
  assert.equal(sslmode('postgresql://u:p@postgres:5432/db'), 'disable');
  assert.equal(sslmode('postgresql://u:p@leaguehaven-db/db?sslmode=require'), 'disable');
});

test('an explicit sslmode=disable is respected', () => {
  assert.equal(sslmode('postgresql://u:p@10.0.0.5:5432/db?sslmode=disable'), 'disable');
});

test('an empty URL passes through', () => {
  assert.equal(buildConnectionString(undefined), undefined);
});
