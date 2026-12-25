import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import i18n from '../i18n.js'
const { messages, detectLanguage, readLanguage, saveLanguage, languageKey } = i18n

test('browser preference order, language fallback, regional variants and unsupported locales', () => {
  assert.equal(detectLanguage(['de-DE', 'ja-JP', 'zh'], 'ko'), 'ja')
  assert.equal(detectLanguage(['en-GB', 'es-AR']), 'en')
  assert.equal(detectLanguage(['ko_KR']), 'ko')
  assert.equal(detectLanguage(['es-419']), 'es')
  assert.equal(detectLanguage(['fr'], 'es-MX'), 'es')
  assert.equal(detectLanguage(undefined, 'ja'), 'ja')
  assert.equal(detectLanguage(['fr-FR', 'it-IT']), 'en')
  assert.equal(detectLanguage([]), 'en')
})

test('explicit Chinese script overrides region, including Hong Kong, Macau and Taiwan', () => {
  for (const tag of ['zh-TW', 'ZH-hk', 'zh_MO', 'zh-Hant-CN', 'zh-Hant', 'zh-TW-u-nu-hanidec']) {
    assert.equal(detectLanguage([tag]), 'zh-Hant', tag)
  }
  for (const tag of ['zh', 'zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-HK', 'zh-Hans-TW', 'zh-Hans-MO']) {
    assert.equal(detectLanguage([tag]), 'zh-Hans', tag)
  }
})

test('six dictionaries cover markup, dynamic messages and matching placeholders', () => {
  const langs = ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es']
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const select = html.match(/<select id="lang"[^>]*>([\s\S]*?)<\/select>/)[1]
  assert.deepEqual(Array.from(select.matchAll(/<option value="([^"]+)"/g), (m) => m[1]), ['auto', ...langs])
  assert.deepEqual(Object.keys(messages), langs)
  for (const [, key] of html.matchAll(/data-(?:label|text)="(\w+)"/g)) {
    assert.ok(messages.en[key], key)
  }
  function params(s) {
    return (s.match(/\{\w+\}/g) || []).sort()
  }
  for (const [lang, dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(messages.en).sort())
    for (const [key, text] of Object.entries(dict)) {
      assert.ok(text.trim(), lang + ' ' + key)
      assert.deepEqual(params(text), params(messages.en[key]), lang + ' ' + key)
    }
  }
})

test('language choice uses only the project key, ignores invalid values and tolerates blocked storage', (t) => {
  const storage = new Map([['language', 'ja'], [languageKey, 'constructor']])
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  })
  assert.match(languageKey, /ditherharbor/i)
  assert.equal(readLanguage(), 'auto')
  saveLanguage('ko')
  assert.equal(readLanguage(), 'ko')
  saveLanguage('auto')
  assert.equal(readLanguage(), 'auto')
  assert.deepEqual([...storage], [['language', 'ja']])
  Object.defineProperty(globalThis, 'localStorage', {
    get() { throw new Error('access denied') },
  })
  assert.equal(readLanguage(), 'auto')
  assert.doesNotThrow(() => saveLanguage('es'))
  assert.doesNotThrow(() => saveLanguage('auto'))
})
