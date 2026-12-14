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
  return { ...load('app/content/model-withdrawal-form.tsx'), TermsContent: load('app/content/terms.tsx').TermsContent, Imprint: load('app/imprint/page.tsx').default };
}
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));

for (const environment of ['development', 'production']) {
  test('Bilingual model form links to the visible terms appendix in ' + environment, () => {
    const content = loadContent(environment);
    assert.equal(content.modelWithdrawalForm.available, true);
    for (const language of ['de', 'en']) {
      const entry = render(content.ModelWithdrawalFormLink, { language });
      assert.ok(entry.includes('href="https://trignal.app/terms#anhang-muster-widerrufsformular"'));
      assert.ok(entry.includes(language === 'de' ? 'Muster-Widerrufsformular' : 'Model withdrawal form'));
    }
    const terms = render(content.TermsContent);
    const appendix = render(content.ModelWithdrawalAppendix);
    assert.equal(terms.split('id="anhang-muster-widerrufsformular"').length, 2);
    assert.ok(terms.includes(appendix));
    assert.equal((appendix.match(/<p>/g) ?? []).length, 18);
    for (const phrase of ['Anhang: Muster-Widerrufsformular', 'Appendix: Model withdrawal form',
      'Hiermit widerrufe(n)', 'I/We (*) hereby give notice', 'Trignal-Tarif (Standard/Pro)', 'Trignal plan (Standard/Pro)',
      'Unterschrift (nur bei Mitteilung auf Papier)', 'Signature of consumer(s)', 'Unzutreffendes streichen', 'Delete as appropriate']) {
      assert.ok(appendix.includes(phrase), phrase);
    }
    assert.equal(appendix.split('Dr.-Karl-Renner-Straße 2 Stg. 9/3, 3363 Hausmening').length, 3);
    assert.doesNotMatch(terms, /noch nicht verfügbar|not yet available|aria-disabled/);
    const imprint = render(content.Imprint);
    assert.ok(imprint.includes('Dr.-Karl-Renner-Straße 2 Stg. 9/3'));
    assert.ok(imprint.includes('href="tel:+436704016289">+43 670 4016289'));
  });
}
