import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-settings'
// Bundled from @deepseek-ai/schemastery 3.20.1, src/index.ts (object, boolean).
import z from '@deepseek-ai/schemastery'
import { disableAutoSettingsForm } from '@miorin/dsh-plugin-knobs-ui/host'

export interface Preferences {
  showInAccount: boolean
}

export const Config = z.object({
  showInAccount: z.boolean().default(false).volatile(),
})

export function apply(ctx: Pick<Context, 'fiber' | 'inject'>): void {
  disableAutoSettingsForm(ctx)
}
