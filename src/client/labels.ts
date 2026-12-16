import { withKnobsLabels } from '@miorin/dsh-plugin-knobs-ui'

export const NS = 'dsh-hide-signed-in-card'
export const LABELS = withKnobsLabels({
  en: {
    sectionTitle: 'Quick actions',
    signedInHint: 'Use the account menu to open Settings or sign out.',
    signedOutHint: 'Choose More to open Settings or sign in to DeepSeek.',
    statusUnavailable: 'Sign-in status is unavailable.',
    feedbackHint: 'Open the official form without prefilling account or device information.',
    openFeedback: 'Send feedback',
    desktopUpdate: 'Desktop update',
    showInAccount: 'Also show actions in Settings → Account',
    hint: 'When signed in, see feedback, sign-out and available updates below your balance.',
  },
  zh: {
    sectionTitle: '快捷操作',
    signedInHint: '从账号菜单打开设置或退出登录。',
    signedOutHint: '从「更多」打开设置或登录 DeepSeek。',
    statusUnavailable: '暂时无法获取登录状态。',
    feedbackHint: '在浏览器中打开官方问卷，不预填账号或设备信息。',
    openFeedback: '前往反馈',
    desktopUpdate: '桌面端更新',
    showInAccount: '同时在「账号与余额」中显示',
    hint: '登录后，在余额下方显示反馈、退出登录和可用更新。',
  },
  ja: {
    sectionTitle: 'クイック操作',
    signedInHint: 'アカウントメニューから設定を開いたり、ログアウトしたりできます。',
    signedOutHint: '「その他」から設定を開いたり、DeepSeek にログインしたりできます。',
    statusUnavailable: 'ログイン状態を確認できません。',
    feedbackHint: 'アカウントや端末の情報を事前入力せずに、公式フォームをブラウザで開きます。',
    openFeedback: 'フォームを開く',
    desktopUpdate: 'デスクトップ版の更新',
    showInAccount: '「設定 → アカウント」にも表示',
    hint: 'ログイン後、残高の下にフィードバック、ログアウト、利用可能な更新を表示します。',
  },
  de: {
    sectionTitle: 'Schnellzugriff',
    signedInHint: 'Im Kontomenü können Sie die Einstellungen öffnen oder sich abmelden.',
    signedOutHint: 'Unter „Mehr“ können Sie die Einstellungen öffnen oder sich bei DeepSeek anmelden.',
    statusUnavailable: 'Der Anmeldestatus ist nicht verfügbar.',
    feedbackHint: 'Öffnet das offizielle Formular im Browser, ohne Konto- oder Gerätedaten einzutragen.',
    openFeedback: 'Feedback geben',
    desktopUpdate: 'Desktop-Update',
    showInAccount: 'Auch unter „Einstellungen → Konto“ anzeigen',
    hint: 'Nach der Anmeldung Feedback, Abmeldung und verfügbare Updates unter dem Guthaben anzeigen.',
  },
  es: {
    sectionTitle: 'Acciones rápidas',
    signedInHint: 'Usa el menú de la cuenta para abrir Configuración o cerrar sesión.',
    signedOutHint: 'En «Más» puedes abrir Configuración o iniciar sesión en DeepSeek.',
    statusUnavailable: 'No se puede comprobar el estado de la sesión.',
    feedbackHint: 'Abre el formulario oficial en el navegador sin rellenar datos de la cuenta ni del dispositivo.',
    openFeedback: 'Enviar comentarios',
    desktopUpdate: 'Actualización de escritorio',
    showInAccount: 'Mostrar también en «Configuración → Cuenta»',
    hint: 'Al iniciar sesión, verás comentarios, cierre de sesión y actualizaciones disponibles debajo del saldo.',
  },
  fr: {
    sectionTitle: 'Actions rapides',
    signedInHint: 'Ouvrez les paramètres ou déconnectez-vous depuis le menu du compte.',
    signedOutHint: 'Sélectionnez « Plus » pour ouvrir les paramètres ou vous connecter à DeepSeek.',
    statusUnavailable: 'État de connexion indisponible.',
    feedbackHint: 'Ouvre le formulaire officiel dans le navigateur sans préremplir les données du compte ou de l’appareil.',
    openFeedback: 'Donner mon avis',
    desktopUpdate: 'Mise à jour de l’application',
    showInAccount: 'Afficher aussi dans « Paramètres → Compte »',
    hint: 'Après connexion, affiche les commentaires, la déconnexion et les mises à jour disponibles sous le solde.',
  },
  pt: {
    sectionTitle: 'Ações rápidas',
    signedInHint: 'Use o menu da conta para abrir as configurações ou sair.',
    signedOutHint: 'Em “Mais”, abra as configurações ou entre no DeepSeek.',
    statusUnavailable: 'Não foi possível verificar o estado da sessão.',
    feedbackHint: 'Abre o formulário oficial no navegador sem preencher dados da conta ou do dispositivo.',
    openFeedback: 'Enviar feedback',
    desktopUpdate: 'Atualização do aplicativo',
    showInAccount: 'Mostrar também em “Configurações → Conta”',
    hint: 'Após entrar, mostra feedback, saída da conta e atualizações disponíveis abaixo do saldo.',
  },
  ru: {
    sectionTitle: 'Быстрые действия',
    signedInHint: 'В меню аккаунта можно открыть настройки или выйти из аккаунта.',
    signedOutHint: 'В меню «Ещё» можно открыть настройки или войти в DeepSeek.',
    statusUnavailable: 'Не удалось определить статус входа.',
    feedbackHint: 'Открывает официальную форму в браузере без автозаполнения данных аккаунта и устройства.',
    openFeedback: 'Оставить отзыв',
    desktopUpdate: 'Обновление приложения',
    showInAccount: 'Также показывать в разделе «Настройки → Аккаунт»',
    hint: 'После входа под балансом появятся кнопки обратной связи, выхода и доступных обновлений.',
  },
})

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    [NS]: keyof typeof LABELS.en
  }
}
