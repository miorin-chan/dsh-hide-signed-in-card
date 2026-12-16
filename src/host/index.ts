import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-settings'
// Bundled from @deepseek-ai/schemastery 3.20.1, src/index.ts (object, boolean).
import z from '@deepseek-ai/schemastery'

export interface Preferences {
  showInAccount: boolean
}

export const Config = z.object({
  showInAccount: z.boolean().default(false).volatile(),
})

export function apply(ctx: Context): void {
  ctx.inject(['settings'], scope => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber))
  })
}
