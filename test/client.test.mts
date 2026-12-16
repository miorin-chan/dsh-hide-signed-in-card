import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as React from 'react'
import * as runtime from 'react/jsx-runtime'
import { act, create } from 'react-test-renderer'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let registration
globalThis.window = { __ModuleLoader__: { load(entry) { registration = entry } } }
try {
  await import('../client.js')
} finally {
  delete globalThis.window
}

const id = 'dsh-hide-signed-in-card'
const pkg = `@miorin/${id}`
const config = 'plugins.bundle.config'
const actions = 'settings.action'
const launcher = 'settings.launcher'
const shell = 'sidebar.settings'
const h = React.createElement
const icon = () => h('svg', { 'aria-hidden': true })
const primitives = {
  IconDownloadOutlineRegular: icon, IconRightUpOutlineRegular: icon, IconSettingsOutlineRegular: icon,
  IconPaperPlaneOutlineMedium: icon, IconRefreshOutlineRegular: icon, IconUserOutlineMedium: icon,
  Button({ icon, children, ...props }) { return h('button', props, icon, children) },
  Tooltip({ label, children }) { return h('span', { title: label }, children) },
  StateDot({ state }) { return h('span', { 'data-state': state }) },
  Switch({ label, checked, onChange, disabled }) {
    return h('button', { role: 'switch', 'aria-label': label, 'aria-checked': checked, disabled, onClick: () => onChange(!checked) })
  },
  Modal({ open, title, description, tone, children, footer }) {
    return open ? h('div', { role: 'dialog', title, description, tone }, children, footer) : null
  },
}

assert.equal(registration.id, pkg)
const plugin = registration.factory(name => {
  if (name === 'react') return React
  if (name === 'react/jsx-runtime') return runtime
  if (name === 'react-dom') return { createPortal: (child, target) => h('portal', { target }, child) }
  if (name === '@deepseek-ai/dsh-client-ui-primitives') return primitives
  throw new Error(`Unexpected module request: ${name}`)
})

function source(initial) {
  const listeners = new Set()
  let value = initial
  return {
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    getSnapshot: () => value,
    publish(next) { value = next; for (const listener of listeners) listener() },
    assertUnused() { assert.equal(listeners.size, 0) },
  }
}

// The fixture represents the host boundary, not the menu implementation.
function NativeLauncher({ useAccount, ...props }) {
  return h('native-launcher', { ...props, status: useAccount(s => s.status) })
}

function activate(t, options = {}) {
  const effects = []
  const entries = new Map()
  const trees = []
  const calls = []
  const account = source({ status: options.status })
  const update = source({ failed: false, opening: false })
  const form = source({
    status: 'ready', writable: options.writable ?? true, value: { showInAccount: options.enabled ?? false },
  })
  form.set = async (field, next) => {
    calls.push([field, next])
    if (options.reject) return false
    form.publish({ ...form.getSnapshot(), value: { [field]: next } })
    return true
  }
  const native = {
    component: NativeLauncher, module: '@deepseek-ai/dsh-client-ui-settings-account', locale: 'settings.account',
    options: {},
    inject: () => ({
      hooks: { account }, start: () => calls.push('start'), signOut: () => calls.push('nativeSignOut'),
      contactUs: () => assert.fail('must not send account or device data'),
    }),
  }
  const general = {
    module: '@deepseek-ai/dsh-client-ui-settings-general', options: {},
    inject: () => ({ hooks: { desktopUpdate: update }, openDesktopUpdate: () => calls.push('openUpdate') }),
  }
  const ledger = new Map([[launcher, source(options.noLauncher ? [] : [native])], [shell, source([general])]])
  const slots = {
    entries: name => ledger.get(name)?.getSnapshot() ?? [],
    entriesOfSlot: name => slots.entries(name).slice(0, 1),
    subscribe: (name, fn) => ledger.get(name).subscribe(fn),
    inject(name, mount) {
      const dispose = mount()
      effects.push(dispose)
      return dispose
    },
    register({ name, id: entryId, key, inject, locale, priority }, component) {
      if (name === config) assert.equal(key, pkg)
      if (name === actions || name === 'shell.overlay') assert.equal(entryId, id)
      if (name === launcher) assert.equal(priority, -1)
      assert.ok(!entries.has(name))
      const entry = { component, inject, locale }
      entries.set(name, entry)
      return () => { entries.delete(name) }
    },
  }
  let labels
  const bind = ns => (key, params) => {
    if (ns === id) return labels.zh[key]
    return params?.percent !== undefined ? key + ':' + params.percent : key
  }
  plugin.apply({
    effect(install) { effects.push(install()) },
    on(event, notify) {
      assert.equal(event, 'account-ui/change')
      return account.subscribe(notify)
    },
    locale: {
      getLocale: () => ({ active: 'zh' }),
      bind,
      register(ns, translations) {
        assert.equal(ns, id)
        assert.deepEqual(Object.keys(translations).sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
        for (const table of Object.values(translations)) assert.deepEqual(Object.keys(table), Object.keys(translations.en))
        labels = translations
        return () => { labels = undefined }
      },
    },
    configForms: { get(key) { assert.equal(key, id); return form } },
    accountUi: {
      getSnapshot: () => ({ view: account.getSnapshot(), failed: account.getSnapshot().failed }),
      clientMetadata: locale => ({ locale }),
    },
    remote: { account: {
      async hasRunningAccountTasks() {
        calls.push('check')
        if (options.checkFails) throw new Error('unavailable')
        return { ok: true, value: options.running ?? false }
      },
      async signOut(metadata) {
        calls.push(['signOut', metadata])
        return { ok: !options.failFirst || calls.filter(Array.isArray).length > 1 }
      },
    } },
    slots,
  })
  let item = options.status === 'credential-stored' ? 'account' : null
  const dialog = {
    querySelector(selector) {
      assert.match(selector, /data-slot="settings.section".*data-slot-item.*dsh-client-ui-settings-account/)
      return item
    },
  }
  const observers = new Set()
  globalThis.MutationObserver = class {
    constructor(callback) { this.callback = callback }
    observe(element) { assert.equal(element, dialog); observers.add(this.callback) }
    disconnect() { observers.delete(this.callback) }
  }
  const setSection = target => { item = target; for (const fn of observers) fn() }
  const render = (name, props = {}) => {
    const { component, inject, locale } = entries.get(name)
    const injected = inject?.() ?? {}
    const bound = { ...injected }
    for (const [key, store] of Object.entries(injected.hooks ?? {})) {
      bound['use' + key[0].toUpperCase() + key.slice(1)] = select =>
        select(React.useSyncExternalStore(store.subscribe, store.getSnapshot))
    }
    let tree
    act(() => {
      tree = create(h(component, { ...bound, view: 'page', t: bind(locale), useRemoteAccess: () => true, ...props }), {
        createNodeMock(element) {
          if (element.props.className === 'dsh-hsic-launcher') return props.target ?? 'detail'
          if (element.type === 'span' && element.props.hidden) return {
            closest(selector) { assert.equal(selector, '[data-shortcut-modal="settings"]'); return dialog },
          }
          return null
        },
      })
    })
    trees.push(tree)
    return tree
  }
  t.after(() => {
    act(() => { for (const tree of trees) tree.unmount() })
    for (const dispose of effects.reverse()) dispose()
    delete globalThis.MutationObserver
    assert.equal(entries.size, 0)
    assert.equal(observers.size, 0)
    assert.equal(labels, undefined)
    for (const store of [form, update, account, ...ledger.values()]) store.assertUnused()
  })
  return { render, calls, entries, form, account, update, native, general, ledger, setSection }
}

const click = async button => { await act(async () => { button.props.onClick() }) }
const buttons = page => page.root.findAllByType('button')
const toggle = page => page.root.findByProps({ role: 'switch' })
const rowTitles = page => page.root.findAllByProps({ className: 'knobs-title' }).map(node => node.props.children)

test('detail status and menu stay together in one row; unknown and stale states never imply a valid session', t => {
  const app = activate(t)
  const detail = app.render(config)
  const rows = () => detail.root.findAllByProps({ className: 'knobs-row' })
  const check = (title, state, hint) => {
    assert.deepEqual(rowTitles(detail), [title, 'contactUs', '同时在「账号与余额」中显示'])
    assert.ok(rows()[0].findByProps({ 'data-state': state }))
    assert.match(rows()[0].findByProps({ className: 'knobs-desc' }).props.children, hint)
    assert.ok(rows()[0].findByProps({ className: 'dsh-hsic-launcher' }))
    assert.equal(rows()[1].findByType('a').findByType('span').props.children, '前往反馈')
    assert.equal(rows()[2].findByProps({ role: 'switch' }).props['aria-checked'], false)
  }
  check('menu', 'ongoing', /loading/)
  act(() => app.account.publish({ status: 'signed-out' }))
  check('signedOut', 'idle', /更多/)
  act(() => app.account.publish({ status: 'credential-stored' }))
  check('signedIn', 'done', /退出登录/)
  act(() => app.account.publish({ status: 'credential-stored', failed: true }))
  check('menu', 'warning', /无法获取/)
  act(() => app.account.publish({ status: 'signed-out' }))
  check('signedOut', 'idle', /更多/)
  assert.deepEqual(app.calls, [])
})

test('detail owns the live shell launcher for unknown, signed-out and signed-in states; summary never claims it', t => {
  const app = activate(t)
  const home = app.render(launcher, { wide: false, openSettings: () => app.calls.push('settings') })
  const current = () => home.root.findByType('native-launcher').props
  assert.equal(app.render(config, { view: 'summary' }).toJSON(), null)
  assert.equal(home.root.findByType('div').props.hidden, true)
  const detail = app.render(config)
  assert.equal(home.root.findByType('portal').props.target, 'detail')
  assert.equal(current().status, undefined)
  assert.equal(current().wide, true)
  for (const status of ['signed-out', 'credential-stored', 'signed-out']) {
    act(() => app.account.publish({ status }))
    assert.equal(current().status, status)
    assert.equal(home.root.findAllByType('native-launcher').length, 1)
    assert.equal(home.root.findByType('portal').props.target, 'detail')
  }
  current().openSettings()
  current().start()
  assert.deepEqual(app.calls, ['settings', 'start'])
  const aggregate = app.render(config, { target: 'aggregate' })
  assert.equal(home.root.findByType('portal').props.target, 'aggregate')
  act(() => aggregate.unmount())
  assert.equal(home.root.findByType('portal').props.target, 'detail')
  act(() => detail.unmount())
  assert.equal(home.root.findByType('div').props.hidden, true)
  assert.equal(home.root.findAllByType('portal').length, 0)
})

test('late launcher registration, access revocation and unrelated replacements leave no orphaned shadow', t => {
  const app = activate(t, { noLauncher: true })
  const slot = app.ledger.get(launcher)
  const other = { ...app.native, module: 'other', inject: () => assert.fail('unrelated entry') }
  for (const [entries, present] of [
    [[], false], [[other], false], [[{ ...app.native, inject: () => ({}) }], false],
    [[{ ...app.native, inject: () => ({ ...app.native.inject(), hooks: { account: {} } }) }], false],
    [[app.native], true], [[], false], [[app.native], true], [[other], false],
  ]) {
    slot.publish(entries)
    assert.equal(app.entries.has(launcher), present)
    assert.ok(app.entries.has(config))
  }
})

test('the switch persists through the host, only projecting non-duplicate actions into the active account section', async t => {
  const app = activate(t, { status: 'credential-stored' })
  const detail = app.render(config)
  const page = app.render(actions)
  assert.equal(page.toJSON(), null)
  assert.equal(toggle(detail).props['aria-checked'], false)
  await click(detail.root.findByProps({ 'data-knobs-toggle': '' }))
  assert.equal(toggle(detail).props['aria-checked'], true)
  assert.equal(page.root.findByType('portal').props.target, 'account')
  assert.equal(page.root.findAllByType('native-launcher').length, 0)
  assert.equal(page.root.findByType('a').findByType('span').props.children, 'contactUs')
  assert.deepEqual(buttons(page).map(b => b.props.children.at(-1)), ['signOut'])
  act(() => app.setSection(null))
  assert.equal(page.root.findAllByType('portal').length, 0)
  act(() => app.setSection('next-account'))
  assert.equal(page.root.findByType('portal').props.target, 'next-account')
  await click(toggle(detail))
  assert.deepEqual(app.calls, [['showInAccount', true], ['showInAccount', false]])
  assert.equal(page.toJSON(), null)
})

test('read-only and refused changes do not expose actions or claim the preference is saved', async t => {
  const app = activate(t, { status: 'credential-stored', writable: false, reject: true })
  const detail = app.render(config)
  const page = app.render(actions)
  assert.equal(toggle(detail).props.disabled, true)
  await click(toggle(detail))
  assert.deepEqual(app.calls, [])
  act(() => app.form.publish({ ...app.form.getSnapshot(), writable: true }))
  await click(toggle(detail))
  assert.equal(toggle(detail).props['aria-checked'], false)
  assert.ok(detail.root.findByProps({ role: 'alert' }))
  assert.equal(page.toJSON(), null)
})

test('updates follow the native source in both places and dispatch only the shell update action', async t => {
  const app = activate(t, { enabled: true, status: 'credential-stored' })
  const overlay = app.render('shell.overlay')
  const detail = app.render(config)
  const page = app.render(actions)
  const visible = tree => tree.root.findAllByType('button').filter(b => b.props.className === 'dsh-hsic-update')
  const set = state => act(() => app.update.publish(state))
  const update = (phase, extra = {}) => set({ presentation: { phase, ...extra } })
  assert.match(overlay.root.findByType('style').props.children, /settings.launcher.*~ button\[aria-disabled\]:not\(\[data-phase\]\)/)
  assert.equal(visible(detail).length, 0)
  assert.ok(!rowTitles(detail).includes('桌面端更新'))
  update('available', { version: '1.2.3' })
  assert.equal(rowTitles(detail)[2], '桌面端更新')
  assert.deepEqual(rowTitles(page), [])
  assert.ok(detail.root.findByProps({ className: 'knobs-desc', children: 'DeepSeek Harness 1.2.3' }))
  for (const tree of [detail, page]) {
    assert.equal(visible(tree)[0].props.children.at(-1), 'desktop.update.available')
    await click(visible(tree)[0])
  }
  assert.deepEqual(app.calls, ['openUpdate', 'openUpdate'])
  update('downloading', { percent: 43 })
  assert.equal(visible(detail)[0].props.children.at(-1), 'desktop.update.progress:43')
  assert.ok(!visible(detail)[0].props.disabled)
  for (const phase of ['checking', 'verifying', 'installing']) {
    update(phase)
    assert.equal(visible(page)[0].props.disabled, true)
  }
  set({ presentation: { phase: 'ready' }, opening: true })
  assert.equal(visible(page)[0].props.disabled, true)
  assert.equal(visible(page)[0].props['aria-busy'], true)
  update('error', { failure: 'download-space' })
  assert.ok(detail.root.findByProps({ title: 'desktop.update.downloadSpaceFailed' }))
  assert.ok(detail.root.findByProps({ className: 'knobs-desc', children: 'desktop.update.downloadSpaceFailed' }))
  update('idle', { configurationError: 'format' })
  assert.ok(page.root.findByProps({ title: 'desktop.update.configuration.format' }))
  set({ failed: true })
  assert.equal(visible(detail)[0].props.children.at(-1), 'desktop.update.retry')
  update('idle')
  assert.equal(visible(page).length, 0)
  assert.ok(!rowTitles(detail).includes('桌面端更新'))
  update('ready')
  act(() => app.ledger.get(shell).publish([{ ...app.general, inject: () => ({}) }]))
  assert.equal(visible(detail).length, 0)
  assert.equal(overlay.toJSON(), null)
  app.update.assertUnused()
})

test('feedback from both surfaces strips prefill fields and a denied sign-out leaves only feedback', t => {
  const opened = []
  globalThis.window = { open: (...args) => opened.push(args) }
  globalThis.__DSH_CONTACT_CONFIG__ = {
    contactFormUrl: 'https://example.com/form?prefill_uid=123&prefill_device_info=mac&hide_uid=1',
  }
  t.after(() => { delete globalThis.window; delete globalThis.__DSH_CONTACT_CONFIG__ })
  const app = activate(t, { status: 'credential-stored', enabled: true })
  const home = app.render(launcher)
  const detail = app.render(config)
  home.root.findByType('native-launcher').props.contactUs()
  assert.deepEqual(opened, [['https://example.com/form?hide_uid=1', '_blank', 'noopener,noreferrer']])
  assert.equal(detail.root.findByType('a').props.href, opened[0][0])
  assert.equal(detail.root.findByType('a').props.rel, 'noopener noreferrer')
  const denied = app.render(actions, { useRemoteAccess: path => path !== 'account/signOut' })
  assert.equal(buttons(denied).length, 0)
  const link = denied.root.findByType('a')
  assert.equal(link.props.href, opened[0][0])
  assert.equal(link.props.rel, 'noopener noreferrer')
  globalThis.__DSH_CONTACT_CONFIG__ = { contactFormUrl: 'http://insecure.example.com/form' }
  home.root.findByType('native-launcher').props.contactUs()
  assert.equal(new URL(opened[1][0]).hostname, 'trtgsjkv6r.feishu.cn')
})

test('settings sign-out checks task impact, permits cancellation, reports failure and allows retry', async t => {
  const app = activate(t, { status: 'credential-stored', enabled: true, running: true, failFirst: true })
  const page = app.render(actions)
  const modal = () => page.root.findByProps({ role: 'dialog' })
  await click(buttons(page)[0])
  assert.deepEqual(app.calls, ['check'])
  assert.equal(modal().props.tone, 'warning')
  assert.equal(modal().props.description, 'signOutRunningDescription')
  await click(buttons(page)[1])
  assert.equal(page.root.findAllByProps({ role: 'dialog' }).length, 0)
  await click(buttons(page)[0])
  await click(buttons(page)[2])
  assert.equal(page.root.findByProps({ role: 'alert' }).props.children, 'failed')
  await click(buttons(page)[2])
  assert.equal(page.root.findAllByProps({ role: 'dialog' }).length, 0)
  assert.deepEqual(app.calls, ['check', 'check', ['signOut', { locale: 'zh' }], ['signOut', { locale: 'zh' }]])
})

for (const checkFails of [true, false]) {
  test(`settings sign-out: ${checkFails ? 'unknown impact warns' : 'idle tasks need no warning'}; expired sessions cannot confirm`, async t => {
    const app = activate(t, { status: 'credential-stored', enabled: true, checkFails })
    const page = app.render(actions)
    await click(buttons(page)[0])
    const modal = page.root.findByProps({ role: 'dialog' })
    assert.equal(modal.props.tone, checkFails ? 'warning' : undefined)
    assert.equal(modal.props.description, checkFails ? 'signOutUnknownDescription' : 'signOutDescription')
    app.account.publish({ status: 'signed-out' })
    await click(buttons(page)[2])
    assert.deepEqual(app.calls, ['check'])
  })
}
