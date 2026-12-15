import { html, raw, type Raw } from "./html.js";

export type Theme = "store" | "dev";

export function appearanceControl(): Raw {
  const preference = typeof document === "undefined" ? "system" : document.documentElement.dataset.appearancePreference ?? "system";
  return html`<label class="appearance-control"><span class="visually-hidden">Appearance</span><select data-appearance-choice aria-label="Appearance">${[
    ["system", "System"], ["light", "Light"], ["dark", "Dark"],
  ].map(([value, label]) => html`<option value="${value}" ${value === preference ? raw("selected") : ""}>${label}</option>`)}</select></label>`;
}

export function setTheme(theme: Theme, title: string, indexable = false): void {
  document.documentElement.dataset.theme = theme;
  document.title = title;
  const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (robots) robots.content = indexable ? "index, follow" : "noindex, nofollow";
  document.dispatchEvent(new Event("clodhub:theme"));
}
