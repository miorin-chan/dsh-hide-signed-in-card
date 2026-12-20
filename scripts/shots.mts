import assert from 'node:assert/strict'
import { once } from 'node:events'
import { appendFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { bySel, click, openPluginDetail, pointerAway, type Pilot } from '@miorin/dsh-plugin-shots'

const panel = '[data-dsh-hide-signed-in-card-settings]'
const launcher = bySel(`${panel} button[data-signed-out="false"][aria-haspopup="menu"]`)
const token = 'disposable-shot-fixture'
const accountFixture = new Map<string, object>([
  ['/auth-api/v0/users/current', { id: 'shot-account', email: '', id_profile: { name: '演示账号' } }],
  ['/api/v0/users/get_user_summary', { normal_wallets: [], bonus_wallets: [] }],
  ['/api/v0/users/notifications/list', { next_poll_after: 3600, notifications: [] }],
])

export default {
  async seed({ home }) {
    // Use the Host's loopback development configuration and native credentials-local grant format.
    // Every account endpoint is local. No real account, auth request or credential is used.
    const server = createServer((request, response) => {
      const fixture = request.method === 'GET' && request.headers['x-dsh-auth-token'] === token
        ? accountFixture.get(request.url ?? '') : undefined
      if (fixture === undefined) {
        response.writeHead(404).end()
        return
      }
      response.writeHead(200, { 'content-type': 'application/json' })
        .end(JSON.stringify({ code: 0, data: { biz_code: 0, biz_data: fixture } }))
    })
    await once(server.listen(0, '127.0.0.1'), 'listening')
    const close = async () => await new Promise<void>((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
      server.closeAllConnections()
    })
    try {
      const address = server.address()
      assert.ok(address && typeof address === 'object')
      const origin = `http://127.0.0.1:${address.port}`
      const patch = join(home, 'profiles/web/cordis.patch.yml')
      await appendFile(patch, `- id: deepseek-account
  name: '@deepseek-ai/dsh-deepseek-account'
  config:
    platformOrigin: ${origin}
    harnessOrigin: ${origin}
    inferenceOrigin: ${origin}
    allowLoopbackHttp: true
    rewriteBrowserOrigin: true
`)
      await writeFile(join(home, '.credentials.yaml'), JSON.stringify({
        version: 1,
        records: { 'deepseek-account-platform/default': {
          kind: 'grant', payload: { version: 1, token, issuer: origin },
        } },
      }, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
      return close
    } catch (error) {
      await close()
      throw error
    }
  },
  scenes: [{
    id: 'main',
    async capture(page) {
      await openPluginDetail(page, 'hide-signed-in-card')
      await click(page, launcher, 'relocated account menu')
      const menu = await page.waitFor(`(() => {
        const entries = [...document.querySelectorAll('[role="menuitem"]')].map(el => el.innerText.trim().split('\\n')[0])
        return ['设置', '意见反馈', '退出登录'].every(label => entries.includes(label)) && entries
      })()`)
      await page.key('Escape')
      await pointerAway(page)
      const witness = await page.waitFor(`(() => {
        const button = ${launcher}
        const root = ${bySel(panel)}
        const heading = root?.querySelector('h4')?.innerText.trim()
        const toggle = root?.querySelector('[role="switch"]')
        const footer = document.querySelector('[data-slot="sidebar.settings"] [data-slot="settings.launcher"]')
        if (!footer || footer.querySelector('button')?.checkVisibility() || !heading
          || button?.innerText.trim() !== '演示账号' || button.getAttribute('aria-expanded') !== 'false'
          || !toggle?.checkVisibility() || toggle.disabled || toggle.getAttribute('aria-checked') !== 'false') return false
        return { heading, account: button.innerText.trim(), option: toggle.getAttribute('aria-label') }
      })()`)
      return { finder: bySel(panel), padding: 18, witness: { detail: witness, menu } }
    },
  }],
} satisfies Pilot
