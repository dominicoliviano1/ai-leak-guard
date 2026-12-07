// Run: node test.js
const assert = require('assert');
const { scan } = require('./detectors.js');

const types = (t) => scan(t).findings.map((f) => f.type);

assert.deepStrictEqual(types('AKIAIOSFODNN7EXAMPLE'), ['AWS access key']);
assert.deepStrictEqual(types('key sk-ant-api03-abcdefghijklmnopqrstuvwxyz'), ['Anthropic API key']);
assert.deepStrictEqual(types('sk-proj-abcdefghijklmnopqrstuvwxyz123'), ['OpenAI API key']);
assert.deepStrictEqual(types('ghp_' + 'a'.repeat(36)), ['GitHub token']);
assert.deepStrictEqual(types('-----BEGIN RSA PRIVATE KEY-----\nMIIE\n-----END RSA PRIVATE KEY-----'), ['Private key']);
assert.deepStrictEqual(types('postgres://admin:hunter22@db.example.com:5432/app'), ['Database URL with password']);
assert.deepStrictEqual(types('DB_PASSWORD=hunter22secret'), ['Password / secret']);
assert.deepStrictEqual(types('ssn 123-45-6789'), ['US SSN']);
assert.deepStrictEqual(types('card 4111 1111 1111 1111'), ['Credit card']);

// No false positives on ordinary text / numbers that fail Luhn.
assert.deepStrictEqual(types('Order 1234 5678 9012 3456 shipped. Call 555-1234.'), []);
assert.deepStrictEqual(types('How do I reset my password in Django?'), []);

// Redaction removes the secret.
const r = scan('aws AKIAIOSFODNN7EXAMPLE end');
assert.strictEqual(r.redacted, 'aws [REDACTED AWS access key] end');

// Custom patterns: plain text is literal + case-insensitive, regex works, bad entries are skipped.
const { compile } = require('./detectors.js');
const custom = [
  { name: 'Codename', pattern: 'Project Falcon (v2)', regex: false },
  { name: 'Customer ID', pattern: 'CUST-\\d{6}', regex: true },
  { name: 'Broken', pattern: '([', regex: true },
];
const c = scan('see project falcon (v2) for cust-123456', custom);
assert.deepStrictEqual(c.findings.map((f) => f.type), ['Codename', 'Customer ID']);
assert.strictEqual(c.redacted, 'see [REDACTED Codename] for [REDACTED Customer ID]');
assert.throws(() => compile({ pattern: '([', regex: true }));
assert.throws(() => compile({ pattern: 'a*', regex: true }), /empty/);
assert.throws(() => compile({ pattern: '', regex: false }));

console.log('all tests passed');
