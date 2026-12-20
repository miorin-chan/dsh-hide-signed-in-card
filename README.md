# Hide sidebar account card

[简体中文](README.zh.md)

Moves the sidebar’s **More** or account menu and desktop update button to this plugin’s settings,
whether you’re signed in or not.

Build the source with `pnpm install`, then choose this directory under **Plugins** → **Add plugin**.
This bundle targets the native Settings interface in DeepSeek Harness 0.3.0.

Open **Plugins** → **Hide sidebar account card** → **Quick actions**.
Select **More** or your account to open Settings, sign in or sign out.
The Settings shortcut still works. **Send feedback** opens the form directly.
Available desktop updates appear in a separate row.

Enable **Also show actions in Settings → Account** to show feedback, sign-out
and available updates below your balance when signed in, without repeating your account details.
The option is off by default. Disabling the plugin restores the native sidebar controls.

[Project documentation](docs/README.md)

## Screenshots

The Chinese interface below uses a local test account in DSH Web.

<picture> <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/main-dark.png"> <img width="798"
alt="Account status, menu, feedback link and Account page toggle" src="docs/assets/screenshots/main-light.png">
</picture>

