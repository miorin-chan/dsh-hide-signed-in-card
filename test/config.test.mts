import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Config } from '../index.js'

test('showInAccount is opt-in and updates without restarting the plugin', () => {
  for (const input of [undefined, {}, { showInAccount: false }, { showInAccount: true }]) {
    const result = Config['~standard'].validate(input)
    assert.equal(result.issues, undefined)
    assert.equal(result.value.showInAccount.get(), input?.showInAccount ?? false)
  }
})

test('invalid preferences cannot enable the account-page actions', () => {
  for (const showInAccount of ['false', 'true', 1, {}]) {
    const result = Config['~standard'].validate({ showInAccount })
    assert.equal(result.value, undefined)
    assert.ok(result.issues.some(issue => issue.path?.includes('showInAccount')))
  }
})
