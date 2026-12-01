const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
// Uses the project's existing TypeScript compiler; no test dependencies or network calls.
const project = process.env.WITHDRAWAL_TEST_PROJECT || path.resolve(__dirname, '..');
const ts = require(require.resolve('typescript', { paths: [project] }));
const source = path.resolve(__dirname, '../app/withdrawal/withdrawal-client.ts');
const compiled = ts.transpileModule(readFileSync(source, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const loaded = new Module(source, module);
loaded._compile(compiled.outputText, source);
const { createWithdrawalClient, mapWithdrawalError, isWithdrawalEndpoint } = loaded.exports;
const endpoint = 'https://example.supabase.co/functions/v1/withdrawal-web-min';
const fields = { full_name: 'Test Person', email: 'test@example.invalid', contract: 'Test contract' };
const id = '00000000-0000-4000-8000-000000000001';
const received = '2026-11-27T10:15:30.000Z';
const reply = (status, body) => ({ status, json: async () => body });
const receipt = (declaration_id = id, duplicate = false) => ({ ok: true, declaration_id, received_at: received, duplicate });

test('Direct anonymous request has exactly the agreed fields; timestamp is taken from server', async () => {
  let request; let resets = 0;
  const client = createWithdrawalClient({ endpoint, uuid: () => id, resetToken: () => resets++,
    fetcher: async (url, init) => { request = { url, init }; return reply(200, receipt()); },
  });
  const result = await client.submit(fields, 'fresh-token', 'de-AT');
  assert.deepEqual(result, { kind: 'success', declaration_id: id, received_at: received, duplicate: false });
  assert.equal(request.url, endpoint);
  assert.equal(request.init.method, 'POST');
  assert.equal(request.init.credentials, 'omit');
  assert.equal(request.init.cache, 'no-store');
  assert.equal(request.init.referrerPolicy, 'no-referrer');
  assert.equal(request.init.redirect, 'error');
  assert.deepEqual(request.init.headers, { 'Content-Type': 'application/json' });
  assert.deepEqual(JSON.parse(request.init.body), { declaration_id: id, ...fields, language: 'de-AT', turnstile_token: 'fresh-token' });
  assert.equal(resets, 1);
});

test('Retries preserve declaration ID and language, require new caller token; changed declaration gets new ID', async () => {
  let count = 0; let resets = 0; const sent = [];
  const client = createWithdrawalClient({ endpoint, uuid: () => `00000000-0000-4000-8000-${String(++count).padStart(12, '0')}`,
    resetToken: () => resets++, fetcher: async (_url, init) => { sent.push(JSON.parse(init.body)); return reply(503, { code: 'withdrawal_web_busy' }); },
  });
  await client.submit(fields, 'first', 'de-AT');
  await client.submit({ ...fields, full_name: '  Test Person  ' }, 'second', 'en-US');
  await client.submit({ ...fields, contract: 'Different contract' }, 'third', 'en-US');
  assert.equal(sent[0].declaration_id, sent[1].declaration_id);
  assert.equal(sent[1].language, 'de-AT');
  assert.equal(sent[1].turnstile_token, 'second');
  assert.notEqual(sent[1].declaration_id, sent[2].declaration_id);
  assert.equal(sent[2].language, 'en-US');
  client.newDeclaration();
  await client.submit({ ...fields, contract: 'Different contract' }, 'fourth', 'en-US');
  assert.notEqual(sent[2].declaration_id, sent[3].declaration_id);
  assert.equal(resets, 4);
});

test('Lost response can be retried as a duplicate with the same ID', async () => {
  let attempts = 0; let generated = 0; let resets = 0;
  const client = createWithdrawalClient({ endpoint, uuid: () => { generated++; return id; }, resetToken: () => resets++,
    fetcher: async () => { if (++attempts === 1) throw Error('Simulated lost response'); return reply(200, receipt(id, true)); },
  });
  assert.equal((await client.submit(fields, 'one', 'en')).code, 'response_unconfirmed');
  const result = await client.submit(fields, 'two', 'en');
  assert.equal(result.duplicate, true);
  assert.equal(result.received_at, received);
  assert.equal(generated, 1);
  assert.equal(resets, 2);
});

test('Required fields and token are marked without a network request; token still resets', async () => {
  let resets = 0;
  const client = createWithdrawalClient({ endpoint, resetToken: () => resets++, fetcher: async () => { assert.fail('No request expected'); } });
  const result = await client.submit({ full_name: ' ', email: 'invalid', contract: '' }, '', 'de');
  assert.equal(result.code, 'check_fields');
  assert.deepEqual(Object.keys(result.fields).sort(), ['contract', 'email', 'full_name', 'turnstile_token']);
  assert.equal(resets, 1);
});

for (const [code, field] of Object.entries({ invalid_full_name: 'full_name', invalid_email: 'email', invalid_contract: 'contract', turnstile_missing: 'turnstile_token' })) {
  test(`400 ${code} identifies ${field}`, () => {
    assert.deepEqual(mapWithdrawalError(400, { error: code }), { kind: 'error', code, fields: { [field]: code } });
  });
}
for (const code of ['invalid_body', 'invalid_declaration_id']) {
  test(`400 ${code} is a form error`, () => assert.equal(mapWithdrawalError(400, { code }).code, 'invalid_body'));
}
test('Turnstile failure requires a new check; denied origin has its own message', () => {
  assert.equal(mapWithdrawalError(403, { error: { code: 'turnstile_failed' } }).fields.turnstile_token, 'turnstile_failed');
  assert.equal(mapWithdrawalError(403, { code: 'origin_not_allowed' }).code, 'origin_not_allowed');
});
for (const [status, code] of [[429, 'withdrawal_rate_limited'], ...['turnstile_unavailable', 'withdrawal_web_busy', 'temporarily_unavailable', 'not_configured'].map(code => [503, code])]) {
  test(`${status} ${code} uses retry/email fallback`, () => assert.equal(mapWithdrawalError(status, { code }).code, 'temporarily_unavailable'));
}

test('Invalid or unrelated success responses never show a receipt', async () => {
  let resets = 0;
  for (const body of [null, {}, { ...receipt(), ok: false }, receipt('different-id'), { ...receipt(), received_at: 'invalid' }, { ...receipt(), received_at: '2026-11-27T10:00:00' }]) {
    const client = createWithdrawalClient({ endpoint, uuid: () => id, resetToken: () => resets++, fetcher: async () => reply(200, body) });
    assert.equal((await client.submit(fields, 'new-token', 'de')).code, 'response_unconfirmed');
  }
  assert.equal(resets, 6);
});

test('Timeout aborts transport, resets token and preserves declaration for retry', async () => {
  let generated = 0; let resets = 0;
  const client = createWithdrawalClient({ endpoint, uuid: () => { generated++; return id; }, timeoutMs: 5, resetToken: () => resets++,
    fetcher: async (_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(Error('Timeout')))),
  });
  assert.equal((await client.submit(fields, 'one', 'en')).code, 'response_unconfirmed');
  assert.equal((await client.submit(fields, 'two', 'en')).code, 'response_unconfirmed');
  assert.equal(generated, 1);
  assert.equal(resets, 2);
});

test('Double click creates only one request and cannot reset its active challenge', async () => {
  let release; let calls = 0; let resets = 0;
  const client = createWithdrawalClient({ endpoint, uuid: () => id, resetToken: () => resets++,
    fetcher: async () => { calls++; return new Promise(resolve => { release = resolve; }); },
  });
  const first = client.submit(fields, 'one', 'de');
  assert.deepEqual(await client.submit(fields, 'one', 'de'), { kind: 'busy' });
  assert.equal(resets, 0);
  release(reply(200, receipt()));
  await first;
  assert.equal(calls, 1);
  assert.equal(resets, 1);
});

test('Only HTTPS endpoint without credentials or query data is accepted', async () => {
  assert.equal(isWithdrawalEndpoint(endpoint), true);
  for (const value of ['', '/api/withdrawal', 'http://example.com/functions/v1/withdrawal-web-min', `${endpoint}?key=x`, endpoint.replace('https://', 'https://user:password@')]) assert.equal(isWithdrawalEndpoint(value), false);
  let resets = 0;
  const client = createWithdrawalClient({ endpoint: '', resetToken: () => resets++, fetcher: async () => assert.fail('No network') });
  assert.equal((await client.submit(fields, 'token', 'de')).code, 'temporarily_unavailable');
  assert.equal(resets, 1);
});

test('A widget reset error cannot suppress a confirmed receipt', async () => {
  const client = createWithdrawalClient({ endpoint, uuid: () => id, resetToken: () => { throw Error('Widget removed'); }, fetcher: async () => reply(200, receipt()) });
  assert.equal((await client.submit(fields, 'token', 'de')).kind, 'success');
});
