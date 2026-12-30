import type { Context } from '@deepseek-ai/cordis'
import type { AccountMenuProps, AccountSectionInjected } from '@deepseek-ai/dsh-client-ui-settings-account/client'
import type { StoredEntry } from '@deepseek-ai/dsh-client-ui-slots'
import { useSyncExternalStore, type ComponentType } from 'react'
import { createPortal } from '@miorin/dsh-client-micro-ui/portal'
import { resolveFeedbackUrl } from './account-actions'

const SLOT = 'settings.launcher'
export const ACCOUNT_MODULE = '@deepseek-ai/dsh-client-ui-settings-account'

function openFeedback() {
  window.open(resolveFeedbackUrl(), '_blank', 'noopener,noreferrer')
}

/** One native menu, including its dialogs, even as the detail page opens and closes. */
export function registerLauncher(ctx: Pick<Context, 'slots'>) {
  const targets = new Set<HTMLDivElement>()
  const listeners = new Set<() => void>()
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }
  // An aggregate and an individual detail can overlap while navigating.
  const getTarget = () => [...targets].at(-1)
  const notify = () => { for (const listener of listeners) listener() }
  const attach = (element: HTMLDivElement | null) => {
    if (!element) return
    targets.add(element)
    notify()
    return () => { targets.delete(element); notify() }
  }

  // The shell alone owns renderSlot('settings.launcher'). Shadow just the stock
  // entry, retaining its injected account stream and the shell's navigation props.
  // DSH 0.3.0-rc.3: ui-settings-account/src/client/{index.ts,AccountMenu.tsx}.
  ctx.slots.inject(SLOT, () => {
    let active: { entry: StoredEntry; dispose: () => void } | undefined
    const reconcile = () => {
      if (active && ctx.slots.entries(SLOT).includes(active.entry)) return
      active?.dispose()
      active = undefined
      const entry = ctx.slots.entriesOfSlot(SLOT)[0]
      if (entry?.module !== ACCOUNT_MODULE || entry.locale !== 'settings.account'
        || typeof entry.component !== 'function' || !entry.inject || entry.store || entry.children) return

      const Menu = entry.component as ComponentType<AccountMenuProps>
      const account = entry.inject() as Partial<AccountSectionInjected>
      const stream = account?.hooks?.account
      if (typeof stream?.subscribe !== 'function' || typeof stream.getSnapshot !== 'function'
        || typeof account.start !== 'function' || typeof account.signOut !== 'function') return

      function Launcher(props: AccountMenuProps) {
        const destination = useSyncExternalStore(subscribe, getTarget)
        const menu = <Menu {...props} wide contactUs={openFeedback} />
        // Keep the shell's refresh, expiry notices and externally opened sign-in
        // dialog alive even when no details page has claimed the launcher.
        return destination ? createPortal(menu, destination) : <div hidden>{menu}</div>
      }

      const dispose = ctx.slots.register({
        name: SLOT, priority: (entry.options.priority ?? 0) - 1, locale: 'settings.account',
        inject: () => account as AccountSectionInjected,
      }, Launcher)
      active = { entry, dispose }
    }
    reconcile()
    const unsubscribe = ctx.slots.subscribe(SLOT, reconcile)
    return () => { unsubscribe(); active?.dispose() }
  })
  return attach
}
