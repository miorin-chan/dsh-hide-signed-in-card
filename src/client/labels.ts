import { withKnobsLabels } from '@miorin/dsh-plugin-knobs-ui'

export const NS = 'dsh-hide-signed-in-card'
export const LABELS = withKnobsLabels({
  en: {
    sectionTitle: 'Sidebar actions',
    showInAccount: 'Also show actions in Settings → Account',
    hint: 'When signed in, see feedback, sign-out and available updates below your balance.',
  },
  zh: {
    sectionTitle: '侧栏底部操作',
    showInAccount: '同时在「账号与余额」中显示',
    hint: '登录后，在设置页的余额下方显示意见反馈、退出登录和可用的更新。',
  },
  ja: {
    sectionTitle: 'サイドバー下部の操作',
    showInAccount: '「設定 → アカウント」にも表示',
    hint: 'ログイン後、残高の下にフィードバック、ログアウト、利用可能な更新を表示します。',
  },
  de: {
    sectionTitle: 'Aktionen der Seitenleiste',
    showInAccount: 'Auch unter „Einstellungen → Konto“ anzeigen',
    hint: 'Nach der Anmeldung Feedback, Abmeldung und verfügbare Updates unter dem Guthaben anzeigen.',
  },
  es: {
    sectionTitle: 'Acciones de la barra lateral',
    showInAccount: 'Mostrar también en «Configuración → Cuenta»',
    hint: 'Al iniciar sesión, verás comentarios, cierre de sesión y actualizaciones disponibles debajo del saldo.',
  },
  fr: {
    sectionTitle: 'Actions de la barre latérale',
    showInAccount: 'Afficher aussi dans « Paramètres → Compte »',
    hint: 'Après connexion, affiche les commentaires, la déconnexion et les mises à jour disponibles sous le solde.',
  },
  pt: {
    sectionTitle: 'Ações da barra lateral',
    showInAccount: 'Mostrar também em “Configurações → Conta”',
    hint: 'Após entrar, mostra feedback, saída da conta e atualizações disponíveis abaixo do saldo.',
  },
  ru: {
    sectionTitle: 'Действия боковой панели',
    showInAccount: 'Также показывать в разделе «Настройки → Аккаунт»',
    hint: 'После входа под балансом появятся кнопки обратной связи, выхода и доступных обновлений.',
  },
})

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    [NS]: keyof typeof LABELS.en
  }
}
