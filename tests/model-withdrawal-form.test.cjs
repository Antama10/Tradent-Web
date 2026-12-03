const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');

function loadContent(environment) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const filename = path.join(root, file);
    const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const module = { exports: {} }; cache.set(file, module);
    function localRequire(name) {
      if (!name.startsWith('.')) return require(name);
      const base = path.posix.join(path.posix.dirname(file), name);
      return load(base + (fs.existsSync(path.join(root, base + '.tsx')) ? '.tsx' : '.ts'));
    }
    vm.runInNewContext(code, { module, exports: module.exports, require: localRequire, process: { env: { NODE_ENV: environment } } });
    return module.exports;
  }
  return { ...load('app/content/model-withdrawal-form.tsx'), TermsContent: load('app/content/terms.tsx').TermsContent };
}
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));

for (const language of ['de', 'en']) {
  test(`Production website has no unfinished model-form link or appendix (${language})`, () => {
    const content = loadContent('production');
    assert.equal(render(content.ModelWithdrawalFormLink, { language }), '');
    assert.equal(render(content.ModelWithdrawalAppendix), '');
    const terms = render(content.TermsContent);
    assert.ok(!terms.includes('noch nicht verfügbar') && !terms.includes('not yet available'));
    assert.ok(!terms.includes(content.modelWithdrawalForm.sectionId));
  });
  test(`Local preview provides the reserved appendix and an inactive entry (${language})`, () => {
    const content = loadContent('development');
    const entry = render(content.ModelWithdrawalFormLink, { language });
    assert.ok(entry.includes('aria-disabled="true"'));
    assert.ok(!entry.includes('href='));
    assert.ok(entry.includes(language === 'de' ? 'noch nicht verfügbar' : 'not yet available'));
    const terms = render(content.TermsContent);
    assert.ok(terms.includes(`id="${content.modelWithdrawalForm.sectionId}"`));
  });
  test(`Published appendix link uses the shared terms section without a pending notice (${language})`, () => {
    const content = loadContent('production');
    content.modelWithdrawalForm.available = true;
    const entry = render(content.ModelWithdrawalFormLink, { language });
    assert.ok(entry.includes('href="https://trignal.app/terms#anhang-muster-widerrufsformular"'));
    assert.ok(!entry.includes('noch nicht verfügbar') && !entry.includes('not yet available'));
  });
}
