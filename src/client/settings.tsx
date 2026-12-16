import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import {
  IconPaperPlaneOutlineMedium, IconSettingsOutlineRegular, IconUserOutlineMedium, StateDot, Switch,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { KnobRow, KnobsPanel, knobsFeedbackKey, knobsFeedbackTone, useKnobSave } from '@miorin/dsh-plugin-knobs-ui'
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type RefCallback } from 'react'
import { createPortal } from 'react-dom'
import type { Preferences } from '../host'
import { AccountActions, FeedbackLink } from './account-actions'
import { panelStyles } from './account-action-styles'
import type { UpdateButtonProps } from './desktop-update'
import { ACCOUNT_MODULE } from './launcher'
import { NS } from './labels'

const CONFIG = 'plugins.bundle.config'
const ACTION = 'settings.action'
const key = '@miorin/dsh-hide-signed-in-card'
type Settings = { hooks: { preferences: ConfigForm<Preferences> } }
type DetailProps = PropsRuntime<typeof CONFIG> & PropsLocale<typeof NS> & InjectFace<Settings>
type ActionProps = PropsRuntime<typeof ACTION> & PropsLocale<'settings.account'> & InjectFace<Settings>

// The account section has no child slot. Only project into the live section's
// public slot-item anchor inside this Settings dialog, never its plugin-page copy.
const ACCOUNT_ITEM = `[data-slot="settings.section"] > [data-slot-item][data-plugin="${ACCOUNT_MODULE}"]`

function useAccountTarget(enabled: boolean) {
  const anchor = useRef<HTMLSpanElement>(null)
  const [target, setTarget] = useState<Element | null>(null)
  useLayoutEffect(() => {
    const dialog = anchor.current?.closest('[data-shortcut-modal="settings"]')
    if (!enabled || !dialog) { setTarget(null); return }
    const sync = () => setTarget(dialog.querySelector(ACCOUNT_ITEM))
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(dialog, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [enabled])
  return { anchor, target: enabled ? target : null }
}

export function registerSettings(
  ctx: Context, attach: RefCallback<HTMLDivElement>, UpdateButton: ComponentType<UpdateButtonProps>,
) {
  const preferences = ctx.configForms.get<Preferences>(NS)
  const inject = (): Settings => ({ hooks: { preferences } })
  const write = (value: boolean) => preferences.set('showInAccount', value)
  const account = ctx.locale.bind('settings.account')
  const subscribe = (notify: () => void) => ctx.on('account-ui/change', notify)
  const accountStatus = () => {
    const { view, failed } = ctx.accountUi.getSnapshot()
    return failed ? 'failed' : view?.status ?? 'loading'
  }

  function AccountRow({ t }: PropsLocale<typeof NS>) {
    const status = useSyncExternalStore(subscribe, accountStatus)
    const { title, state, description } = ({
      'credential-stored': { title: 'signedIn', state: 'done', description: t('signedInHint') },
      'signed-out': { title: 'signedOut', state: 'idle', description: t('signedOutHint') },
      loading: { title: 'menu', state: 'ongoing', description: account('loading') },
      failed: { title: 'menu', state: 'warning', description: t('statusUnavailable') },
    } as const)[status]
    return (
      <KnobRow
        icon={<IconUserOutlineMedium size={16} />}
        title={account(title)}
        indicator={<StateDot state={state} />}
        description={description}
        control={<div ref={attach} className="dsh-hsic-launcher" />}
      />
    )
  }

  function Details({ view, t, usePreferences }: DetailProps) {
    const { status, writable, value } = usePreferences(state => state)
    const save = useKnobSave(write)
    const id = useId()
    if (view !== 'page') return null

    const saving = save.pending !== undefined
    const feedback = knobsFeedbackKey({ status, writable, saving, failed: save.failed })
    const disabled = status !== 'ready' || !writable || saving
    const checked = save.pending ?? (value?.showInAccount === true)
    const toggle = () => { if (!disabled) void save.commit(!checked) }
    return (
      <KnobsPanel scope={key} heading={t('sectionTitle')} data-dsh-hide-signed-in-card-settings="" styles={panelStyles}>
        <AccountRow t={t} />
        <KnobRow
          icon={<IconPaperPlaneOutlineMedium size={16} />}
          title={account('contactUs')}
          description={t('feedbackHint')}
          control={<FeedbackLink label={t('openFeedback')} />}
        />
        <UpdateButton rowTitle={t('desktopUpdate')} />
        <KnobRow
          icon={<IconSettingsOutlineRegular size={16} />}
          title={t('showInAccount')}
          onTitleClick={disabled ? undefined : toggle}
          description={t('hint')}
          descriptionId={id}
          feedback={feedback && { text: t(feedback), tone: knobsFeedbackTone(feedback) }}
          control={<Switch label={t('showInAccount')} checked={checked} onChange={toggle} disabled={disabled} describedBy={id} />}
        />
      </KnobsPanel>
    )
  }

  function SettingsActions({ t, usePreferences, useRemoteAccess }: ActionProps) {
    const enabled = usePreferences(state => state.status === 'ready' && state.value?.showInAccount === true)
    const { anchor, target } = useAccountTarget(enabled)
    return enabled ? (
      <>
        <span hidden ref={anchor} />
        {target && createPortal(
          <AccountActions ctx={ctx} t={t} useRemoteAccess={useRemoteAccess} UpdateButton={UpdateButton} />, target,
        )}
      </>
    ) : null
  }

  ctx.slots.inject(CONFIG, () => ctx.slots.register({ name: CONFIG, key, locale: NS, inject }, Details))
  ctx.slots.inject(ACTION, () => ctx.slots.register({
    name: ACTION, id: NS, locale: 'settings.account', inject,
  }, SettingsActions))
}
