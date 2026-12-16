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
.dsh-hsic-toolbar {
  padding: 4px 0 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-hsic-launcher {
  --dsh-sidebar-row-padding: 10px;
  --dsh-sidebar-paint-inset: 0px;
  display: flex;
  min-width: 0;
  max-width: 100%;
}
.dsh-hsic-launcher:empty,
.dsh-hsic-toolbar:not(:has(button)) { display: none; }
.dsh-hsic-launcher button[aria-haspopup="menu"] {
  background-color: var(--dsw-alias-interactive-bg-hover);
  padding-inline: 10px;
}
.dsh-hsic-launcher button[aria-haspopup="menu"]::after {
  content: "";
  flex: none;
  width: 5px;
  height: 5px;
  transform: translateY(-2px) rotate(45deg);
  border: solid var(--dsw-alias-label-secondary);
  border-width: 0 1.5px 1.5px 0;
  margin-inline: 4px 2px;
}
@media (hover: hover) {
  .dsh-hsic-launcher button[aria-haspopup="menu"]:hover {
    background-color: var(--dsw-alias-interactive-bg-active);
  }
}
`
