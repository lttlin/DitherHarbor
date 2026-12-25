import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('browser smoke test isolates credentials, profile and environment', () => {
  // Inspect the launcher without importing or executing the browser test.
  const source = readFileSync(new URL('./browser/check.mjs', import.meta.url), 'utf8')
  const launch = source.slice(source.indexOf('spawn(executable,'), source.indexOf('const closed'))
  for (const flag of ['--use-mock-keychain', '--password-store=basic', '--disable-sync']) {
    assert.ok(launch.includes(`'${flag}'`), flag)
  }
  assert.match(launch, /'--user-data-dir='\s*\+\s*temp/)
  assert.match(launch, /env:\s*\{\s*HOME: temp, TMPDIR: temp\s*\}/)
  assert.doesNotMatch(launch, /process\.env/)
})
