import type { Context } from '@deepseek-ai/cordis'
import {
  Button, IconDownloadOutlineRegular, IconRefreshOutlineRegular, StateDot, Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type {} from '@deepseek-ai/dsh-client-ui-settings-general/client'
import type { DesktopUpdateFailureKind, DesktopUpdateView } from '@deepseek-ai/dsh-client-ui-settings-general/types'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type { HostObservable, PropsLocale, StoredEntry } from '@deepseek-ai/dsh-client-ui-slots'
import { KnobRow } from '@miorin/dsh-plugin-knobs-ui'
import { useMemo, useSyncExternalStore } from 'react'

const SHELL = 'sidebar.settings'
const MODULE = '@deepseek-ai/dsh-client-ui-settings-general'

type UpdateSource = {
  hooks: { desktopUpdate: HostObservable<DesktopUpdateView> }
  openDesktopUpdate: () => void
}

// The update indicator has no slot of its own. Use the shell's single live
// source and action, not a second preload subscription or an installer.
// DSH 0.3.0-rc.3, ui-settings-general/src/client/index.ts (shellInjected).
function sourceFor(entry?: StoredEntry): UpdateSource | undefined {
  if (entry?.module !== MODULE) return
  const shell = entry.inject?.() as Partial<UpdateSource> | undefined
  const store = shell?.hooks?.desktopUpdate
  if (typeof shell?.openDesktopUpdate === 'function'
    && typeof store?.subscribe === 'function' && typeof store.getSnapshot === 'function') {
    return shell as UpdateSource
  }
}

type Translate = PropsLocale<'settings'>['t']

// DSH 0.3.0-rc.3, @deepseek-ai/dsh-client-ui-settings-general,
// src/client/DesktopUpdateIndicator.tsx (updateCopy). See LICENSE.deepseek-harness.
const failureKeys = {
  configuration: 'configurationFailed',
  check: 'checkFailed',
  'check-network': 'checkNetworkFailed',
  download: 'downloadFailed',
  'download-space': 'downloadSpaceFailed',
  'download-permission': 'downloadPermissionFailed',
  'download-busy': 'downloadBusyFailed',
  'download-network': 'downloadNetworkFailed',
  install: 'installFailed',
  'install-network': 'installNetworkFailed',
  'stop-failed': 'stopFailed',
  'tasks-changed': 'tasksChanged',
  'tasks-unavailable': 'tasksUnavailable',
  'fullscreen-timeout': 'fullscreenTimeout',
} as const satisfies Record<DesktopUpdateFailureKind, string>

function presentationFor({ presentation, failed }: DesktopUpdateView, t: Translate) {
  if (failed) return { label: t('desktop.update.retry'), error: true }
  if (!presentation) return
  const { phase, version, percent = 0, configurationError, failure } = presentation
  if (configurationError) return {
    label: t('desktop.channel.unavailable'), error: true,
    detail: t(`desktop.update.configuration.${configurationError}`),
  }
  switch (phase) {
    case 'idle': return
    case 'error': return {
      label: t('desktop.update.retry'), error: true,
      detail: t(`desktop.update.${failureKeys[failure ?? 'install']}`),
    }
    case 'downloading': return {
      label: t('desktop.update.progress', { percent }), busy: true,
      detail: version && t('desktop.update.downloadDetail', { percent, version }),
    }
    case 'available':
    case 'ready': {
      const label = t(`desktop.update.${phase}`)
      return { label, detail: version && t('desktop.update.versionDetail', { version, label }) }
    }
    case 'checking':
    case 'verifying':
    case 'installing':
      return { label: t(`desktop.update.${phase}`), detail: version, busy: true, disabled: true }
  }
}

export type UpdateButtonProps = { rowTitle?: string }

function Update({ source, t, rowTitle }: UpdateButtonProps & { source: UpdateSource; t: Translate }) {
  const store = source.hooks.desktopUpdate
  const view = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const display = presentationFor(view, t)
  if (!display) return null
  const busy = view.opening || display.busy
  const icon = busy ? <StateDot state="ongoing" size={14} />
    : display.error ? <StateDot state="error" /> : <IconDownloadOutlineRegular size={14} />
  const control = (
    <Tooltip label={display.detail ?? display.label} side="top" portal>
      <Button variant="outline" size="sm" className="dsh-hsic-update" icon={icon}
        disabled={view.opening || display.disabled} aria-busy={busy} onClick={source.openDesktopUpdate}>
        {display.label}
      </Button>
    </Tooltip>
  )
  if (!rowTitle) return control
  const version = view.presentation?.version
  const release = version ? `DeepSeek Harness ${version}` : 'DeepSeek Harness'
  return (
    <KnobRow
      icon={<IconRefreshOutlineRegular size={16} />}
      title={rowTitle}
      description={display.error ? display.detail ?? release : release}
      control={control}
    />
  )
}

export function desktopUpdate(ctx: Context) {
  const t = ctx.locale.bind('settings')
  const subscribe = (listener: () => void) => ctx.slots.subscribe(SHELL, listener)
  const current = () => ctx.slots.entriesOfSlot(SHELL)[0]
  function useSource() {
    const entry = useSyncExternalStore(subscribe, current)
    return useMemo(() => sourceFor(entry), [entry])
  }

  function UpdateButton({ rowTitle }: UpdateButtonProps) {
    const source = useSource()
    return source ? <Update source={source} t={t} rowTitle={rowTitle} /> : null
  }

  function SidebarStyle() {
    // DesktopUpdateIndicator is the only sibling with aria-disabled. Connection
    // retry uses data-phase and remains in the sidebar, as do account notices.
    return useSource() ? <style data-dsh-hide-signed-in-card="">{`
      [data-slot="sidebar.settings"][data-plugin="${MODULE}"] [data-slot="settings.launcher"] ~ button[aria-disabled]:not([data-phase]) {
        display: none;
      }
      button.dsh-hsic-update {
        color: var(--dsw-alias-brand-primary-new-colorprimary-new-color);
        --dsh-button-outline-color: color-mix(in srgb, currentColor 35%, transparent);
      }
    `}</style> : null
  }

  return { UpdateButton, SidebarStyle }
}
