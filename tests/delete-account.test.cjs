// Offline checks: real Clerk reverification rules, simulated provider calls, no account deletion or email.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const realReact = require('react');
const { createCheckAuthorization } = require(path.resolve(__dirname, '../node_modules/@clerk/shared/dist/authorization.js'));
const root = path.resolve(__dirname, '..');
const tick = () => new Promise(resolve => setImmediate(resolve));
const endpoint = 'https://notice.example.invalid/account-deletion-notice-min';
const token = 'local-simulated-session-token';

function compile(file) {
  return ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React, esModuleInterop: true },
  }).outputText;
}
function routeHarness(options = {}) {
  const events = [], requests = [], deletions = [], logs = [], timers = new Map();
  let id = 0;
  const clerk = {
    auth: async () => ({
      isAuthenticated: options.authenticated ?? true,
      userId: 'user-from-verified-session',
      has: createCheckAuthorization({ userId: 'user-from-verified-session', factorVerificationAge: options.ages === undefined ? [1, 1] : options.ages }),
      getToken: async () => { events.push('token'); return options.getToken ? options.getToken() : token; },
    }),
    clerkClient: async () => ({ users: { deleteUser: async userId => {
      events.push('delete'); deletions.push(userId);
      if (options.deletionFails) throw Error('Simulated Clerk failure');
    } } }),
    reverificationErrorResponse: level => Response.json({ clerk_error: { code: 'reverification-error', metadata: { reverification: level } } }, { status: 403 }),
  };
  const module = { exports: {} };
  vm.runInNewContext(compile('app/api/delete-account/route.ts'), {
    module, exports: module.exports,
    require: name => name === '@clerk/nextjs/server' ? clerk : name === 'next/server' ? { NextResponse: { json: (body, init) => Response.json(body, init) } } : assert.fail(name),
    process: { env: options.noEndpoint ? {} : { ACCOUNT_DELETION_NOTICE_ENDPOINT: endpoint } },
    console: { error: (...args) => logs.push(args), log: (...args) => logs.push(args), warn: (...args) => logs.push(args) },
    AbortController,
    setTimeout: (callback, delay) => { assert.equal(delay, 5000); timers.set(++id, callback); return id; },
    clearTimeout: handle => timers.delete(handle),
    fetch: async (url, init) => { events.push('notice'); requests.push({ url, init }); return options.fetch ? options.fetch(url, init) : { status: 200 }; },
  });
  const post = () => module.exports.POST(new Request('https://trignal.app/api/delete-account', { method: 'POST', body: JSON.stringify({ userId: 'forged-user-id', email: 'forged@example.invalid' }) }));
  return { post, events, requests, deletions, logs, timers, expire: () => { for (const callback of [...timers.values()]) callback(); } };
}
async function assertDeleted(h, response) {
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, status: 'account_deleted' });
  assert.deepEqual(h.deletions, ['user-from-verified-session']);
  assert.deepEqual(h.logs, []);
  assert.equal(h.timers.size, 0);
}

for (const [name, options, status] of [
  ['unauthenticated', { authenticated: false }, 401],
  ['stale authenticator', { ages: [1, 6] }, 403],
  ['stale first factor', { ages: [6, 1] }, 403],
  ['five-minute boundary', { ages: [1, 5] }, 403],
  ['no MFA but stale first factor', { ages: [6, -1] }, 403],
  ['no verification ages', { ages: null }, 403],
]) test(`No token, email request or deletion before checks pass: ${name}`, async () => {
  const h = routeHarness(options), response = await h.post();
  assert.equal(response.status, status);
  if (status === 403) assert.equal((await response.json()).clerk_error.metadata.reverification, 'strict_mfa');
  assert.deepEqual(h.events, []); assert.deepEqual(h.logs, []);
});

for (const ages of [[1, 1], [1, -1]]) test(`Fresh identity queues notice before own-account deletion (ages ${ages})`, async () => {
  const h = routeHarness({ ages }); await assertDeleted(h, await h.post());
  assert.deepEqual(h.events, ['token', 'notice', 'delete']);
  assert.equal(h.requests.length, 1);
  const { url, init } = h.requests[0];
  assert.equal(url, endpoint); assert.equal(init.method, 'POST'); assert.equal(init.body, '{}');
  assert.deepEqual(JSON.parse(JSON.stringify(init.headers)), { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
  assert.equal(init.redirect, 'error'); assert.equal(init.cache, 'no-store');
});

for (const status of [200, 201, 400, 401, 403, 429, 503]) test(`Notice HTTP ${status} does not alter deletion or expose the response`, async () => {
  const h = routeHarness({ fetch: async () => ({
    status,
    json: () => assert.fail('Response JSON must not be read'),
    text: () => assert.fail('Response body must not be read'),
  }) });
  await assertDeleted(h, await h.post());
});

for (const [name, options] of [
  ['missing endpoint', { noEndpoint: true }],
  ['missing token', { getToken: async () => null }],
  ['token failure', { getToken: async () => { throw Error(token); } }],
  ['network or invalid URL failure', { fetch: async () => { throw Error('Private response not for logs'); } }],
]) test(`Notice failure remains silent and deletion succeeds: ${name}`, async () => {
  const h = routeHarness(options); await assertDeleted(h, await h.post());
  if (name !== 'network or invalid URL failure') assert.equal(h.requests.length, 0);
});

test('A stalled HTTP request is aborted after five seconds; even an uncooperative fetch cannot block deletion', async () => {
  const h = routeHarness({ fetch: () => new Promise(() => {}) });
  const pending = h.post(); await tick();
  assert.equal(h.requests.length, 1); assert.equal(h.deletions.length, 0);
  h.expire(); await assertDeleted(h, await pending);
  assert.equal(h.requests[0].init.signal.aborted, true);
});
test('A stalled token has the same five-second budget and cannot send a late notice', async () => {
  let release;
  const h = routeHarness({ getToken: () => new Promise(resolve => { release = resolve; }) });
  const pending = h.post(); await tick(); h.expire();
  await assertDeleted(h, await pending);
  release(token); await tick();
  assert.equal(h.requests.length, 0); assert.equal(h.deletions.length, 1); assert.deepEqual(h.logs, []);
});
test('Actual Clerk deletion failure still returns the existing 502 response', async () => {
  const h = routeHarness({ deletionFails: true });
  const response = await h.post();
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'account_delete_failed' });
  assert.deepEqual(h.logs, [['Account deletion failed at Clerk']]);
});

function uiHarness(language, successful = true) {
  const slots = [], cache = new Map(); let cursor = 0, requests = 0;
  const React = { ...realReact,
    useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = value; }]; },
    useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
  };
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const module = { exports: {} }; cache.set(file, module);
    const requireLocal = name => {
      if (name === 'react') return React;
      if (name === 'next/link') return 'a';
      if (name === '@clerk/nextjs') return { Show: ({ when, children }) => when === 'signed-in' ? children : null, SignInButton: 'button', SignOutButton: 'button', UserButton: 'user-button', useReverification: fn => fn };
      if (name === '../content/account-deletion') return load('app/content/account-deletion.ts');
      assert.fail(name);
    };
    vm.runInNewContext(compile(file), { module, exports: module.exports, require: requireLocal, navigator: { language }, console: { error() {} }, fetch: async () => {
      requests++; return { json: async () => successful ? { ok: true, status: 'account_deleted' } : { error: 'account_delete_failed' } };
    } });
    return module.exports;
  }
  const Screen = load('app/delete-account/delete-account-client.tsx').DeleteAccountClient;
  return { render: () => { cursor = 0; return Screen(); }, requests: () => requests };
}
function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree || typeof tree !== 'object') return [];
  if (typeof tree.type === 'function') return nodes(tree.type(tree.props));
  return [tree, ...nodes(tree.props?.children)];
}
function text(tree) {
  if (Array.isArray(tree)) return tree.map(text).join('');
  if (tree == null || typeof tree === 'boolean') return '';
  if (typeof tree !== 'object') return String(tree);
  if (typeof tree.type === 'function') return text(tree.type(tree.props));
  return text(tree.props?.children);
}
for (const [language, expected] of [['de-AT', 'Du erhältst eine Bestätigung per E-Mail.'], ['en-GB', 'You will receive a confirmation email.']]) {
  test(`Email confirmation is shown only after successful deletion (${language})`, async () => {
    const h = uiHarness(language); let tree = h.render();
    assert.ok(!text(tree).includes(expected));
    nodes(tree).find(n => n.type === 'input').props.onChange({ target: { value: 'LÖSCHEN' } });
    tree = h.render(); const button = nodes(tree).find(n => n.props.className === 'delete-account-button');
    assert.equal(button.props.disabled, false);
    button.props.onClick(); await tick();
    assert.ok(text(h.render()).includes(expected)); assert.equal(h.requests(), 1);
  });
}
test('Failed deletion never claims that a confirmation email will follow', async () => {
  const h = uiHarness('de-AT', false); let tree = h.render();
  nodes(tree).find(n => n.type === 'input').props.onChange({ target: { value: 'LÖSCHEN' } });
  tree = h.render(); nodes(tree).find(n => n.props.className === 'delete-account-button').props.onClick();
  await tick();
  assert.ok(!text(h.render()).includes('Du erhältst eine Bestätigung per E-Mail.'));
});
