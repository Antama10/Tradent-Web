/* eslint-disable @typescript-eslint/no-require-imports -- Offline Node test, no Clerk credentials. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
globalThis.AsyncLocalStorage ??= require("node:async_hooks").AsyncLocalStorage;
const { unstable_doesMiddlewareMatch } = require("next/experimental/testing/server");

const source = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
test("Next scopes Clerk to account deletion, its API and the frontend proxy", () => {
  const { outputText } = ts.transpileModule(source("proxy.ts"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const result = {};
  vm.runInNewContext(outputText, {
    exports: result,
    require: (name) => {
      assert.equal(name, "@clerk/nextjs/server");
      return { clerkMiddleware: (options) => options };
    },
  });
  assert.equal(result.default.frontendApiProxy.enabled, true);
  const config = structuredClone(result.config);
  for (const url of ["/delete-account", "/delete-account?redirect=test", "/api/delete-account", "/__clerk/v1/client", "/__clerk/npm/pkg/index.js"]) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), true, url);
  }
  for (const url of ["/", "/pricing", "/privacy", "/terms", "/imprint", "/withdrawal?lang=en", "/api/other", "/api/delete-account-other", "/delete-accounting", "/__clerk-other", "/_next/static/app.js"]) {
    assert.equal(unstable_doesMiddlewareMatch({ config, url }), false, url);
  }
});

test("Public route modules do not import Clerk or prefetch account deletion", () => {
  const layout = source("app/layout.tsx");
  assert.match(layout, /<a href="\/delete-account">/);
  assert.match(source("app/delete-account/layout.tsx"), /<ClerkProvider>\{children\}<\/ClerkProvider>/);
  for (const file of fs.readdirSync(path.join(__dirname, "..", "app"), { recursive: true })) {
    const name = file.replaceAll("\\", "/");
    if (!/\.tsx?$/.test(name) || /^(api\/)?delete-account\//.test(name)) continue;
    const content = source("app/" + name);
    assert.doesNotMatch(content, /@clerk\/|protect\.clerk\.com|clerk\.trignal\.app|<Link\b[^>]*\/delete-account/, name);
  }
});
