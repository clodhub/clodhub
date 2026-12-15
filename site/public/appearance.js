(() => {
  const key = "clodhub-appearance";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const normalise = (value) => value === "light" || value === "dark" ? value : "system";
  const read = () => {
    try { return normalise(localStorage.getItem(key)); } catch { return "system"; }
  };
  let preference = read();

  const apply = () => {
    const dark = preference === "dark" || preference === "system" && system.matches;
    root.dataset.appearance = dark ? "dark" : "light";
    root.dataset.appearancePreference = preference;
    root.style.colorScheme = dark ? "dark" : "light";
    document.querySelectorAll("[data-appearance-choice]").forEach((choice) => { choice.value = preference; });
    const colour = document.querySelector('meta[name="theme-color"]');
    if (colour) colour.content = dark ? "#161c20" : "#fafafa";
  };

  apply();
  system.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = read();
    apply();
  });
  document.addEventListener("clodhub:theme", apply);
  document.addEventListener("change", (event) => {
    const choice = event.target;
    if (!choice?.matches?.("[data-appearance-choice]")) return;
    preference = normalise(choice.value);
    try { localStorage.setItem(key, preference); } catch { /* The choice still applies for this page. */ }
    apply();
  });
})();
