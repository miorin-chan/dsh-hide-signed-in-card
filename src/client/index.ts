import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import { desktopUpdate } from './desktop-update'
import { registerLauncher } from './launcher'
import { LABELS, NS } from './labels'
import { registerSettings } from './settings'

export const inject = ['slots', 'locale', 'remote', 'remote:account', 'accountUi', 'configForms'] satisfies
  (keyof Context | 'remote:account')[]
export type PluginContext = Pick<Context, Extract<(typeof inject)[number], keyof Context> | 'effect' | 'on'>

export function apply(ctx: PluginContext): void {
  const { UpdateButton, SidebarStyle } = desktopUpdate(ctx)
  ctx.effect(() => ctx.locale.register(NS, LABELS))
  const attach = registerLauncher(ctx)
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: NS }, SidebarStyle))
  registerSettings(ctx, attach, UpdateButton)
}
