# Hide sidebar account card

[简体中文](README.zh.md)

Moves the sidebar’s **More** or account menu and desktop update button to this plugin’s settings,
whether you’re signed in or not.

Build the source with `pnpm install`, then choose this directory under **Plugins** → **Add plugin**.
This bundle targets the native Settings interface in DeepSeek Harness 0.3.0.

Open **Plugins** → **Hide sidebar account card**.
Select **More** or your account to open Settings, send feedback, sign in or sign out.
Desktop updates appear beside the menu when available.
The Settings shortcut still works.

Enable **Also show actions in Settings → Account** to show feedback, sign-out
and available updates below your balance when signed in, without repeating your account details.
The option is off by default. Disabling the plugin restores the native sidebar controls.

[Project documentation](docs/README.md)

## Screenshots

The Chinese interface below uses a local test account in DSH Web.

![Account menu button and Account page toggle in the plugin settings](docs/assets/screenshots/main-light.png)

[Dark theme](docs/assets/screenshots/main-dark.png)
