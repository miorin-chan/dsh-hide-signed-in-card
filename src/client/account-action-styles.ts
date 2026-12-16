// Portaled Modal styles live outside [data-knobs-scope] when the dialog renders.
export const styles = `
.dsh-hsic-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; padding: 8px 0; }
.dsh-hsic-confirm-danger {
  --dsw-alias-button-primary-fill: var(--dsw-alias-state-error-primary);
  --dsw-alias-button-primary-hover: color-mix(in srgb, var(--dsw-alias-state-error-primary) 88%, var(--dsw-alias-label-primary));
}
.dsh-hsic-error {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-state-error-primary);
}
`

export const panelStyles = `
.dsh-hsic-launcher {
  display: flex;
  min-width: 0;
}
[data-dsh-hide-signed-in-card-settings] .knobs-item:has(.dsh-hsic-launcher:empty) {
  display: none;
}
.dsh-hsic-launcher > [data-inset] {
  margin-inline: 0;
  max-width: min(220px, 44cqi);
}
.dsh-hsic-launcher button[aria-haspopup="menu"][data-signed-out] {
  height: 28px;
  padding: 0 10px;
  gap: 6px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 8px);
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);
  font-size: 12px;
  line-height: 18px;
}
.dsh-hsic-launcher button[data-signed-out="false"] > span:first-child {
  width: 16px;
  height: 16px;
}
.dsh-hsic-launcher button[data-signed-out="false"] > span:first-child svg {
  width: 12px;
  height: 12px;
}
.dsh-hsic-launcher button[aria-haspopup="menu"]::after {
  content: "";
  flex: none;
  width: 5px;
  height: 5px;
  transform: translateY(-2px) rotate(45deg);
  border: solid var(--dsw-alias-label-secondary);
  border-width: 0 1.5px 1.5px 0;
  margin-inline: 2px 1px;
}
.dsh-hsic-launcher button[aria-expanded="true"],
.dsh-hsic-launcher button:active {
  background-color: var(--dsw-alias-interactive-bg-active);
}
.dsh-hsic-launcher button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
`
