import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const script = readFileSync(new URL("../public/appearance.js", import.meta.url), "utf8");

function browser(options: { dark?: boolean; saved?: string; blocked?: boolean } = {}) {
  let saved = options.saved ?? null;
  const root = { dataset: {} as Record<string, string>, style: { colorScheme: "" } };
  const colour = { content: "" };
  const choices = [{ value: "" }, { value: "" }];
  const pageEvents = new Map<string, (event?: unknown) => void>();
  const windowEvents = new Map<string, (event: unknown) => void>();
  let systemChange = () => {};
  const system = {
    matches: options.dark ?? false,
    addEventListener: (_name: string, handler: () => void) => { systemChange = handler; },
  };
  const storage = {
    getItem: () => { if (options.blocked) throw new Error("Storage blocked"); return saved; },
    setItem: (_key: string, value: string) => { if (options.blocked) throw new Error("Storage blocked"); saved = value; },
  };
  runInNewContext(script, {
    localStorage: storage,
    document: {
      documentElement: root,
      querySelector: () => colour,
      querySelectorAll: () => choices,
      addEventListener: (name: string, handler: (event?: unknown) => void) => pageEvents.set(name, handler),
    },
    window: {
      matchMedia: () => system,
      addEventListener: (name: string, handler: (event: unknown) => void) => windowEvents.set(name, handler),
    },
  });
  return {
    root, colour, choices,
    saved: () => saved,
    system(dark: boolean) { system.matches = dark; systemChange(); },
    choose(value: string) { pageEvents.get("change")!({ target: { value, matches: () => true } }); },
    storage(value: string | null, key: string | null = "clodhub-appearance") {
      saved = value;
      windowEvents.get("storage")!({ key });
    },
    route() { pageEvents.get("clodhub:theme")!(); },
  };
}

describe("appearance", () => {
  it("defaults to the device setting and follows changes without a reload", () => {
    const page = browser();
    expect(page.root.dataset).toMatchObject({ appearance: "light", appearancePreference: "system" });
    page.system(true);
    expect(page.root.dataset.appearance).toBe("dark");
    expect(page.root.style.colorScheme).toBe("dark");
    expect(page.colour.content).toBe("#161c20");
    page.system(false);
    expect(page.root.dataset.appearance).toBe("light");
  });

  it("applies a saved light preference before rendering on a dark device", () => {
    const page = browser({ dark: true, saved: "light" });
    expect(page.root.dataset.appearance).toBe("light");
    page.system(false);
    page.system(true);
    expect(page.root.dataset.appearance).toBe("light");
    expect(page.colour.content).toBe("#fafafa");
  });

  it("applies a saved dark preference on a light device", () => {
    expect(browser({ saved: "dark" }).root.dataset.appearance).toBe("dark");
  });

  it("remembers manual choices and synchronises every appearance selector", () => {
    const page = browser();
    page.choose("dark");
    expect(page.saved()).toBe("dark");
    expect(page.choices.map((choice) => choice.value)).toEqual(["dark", "dark"]);
    page.system(false);
    expect(page.root.dataset.appearance).toBe("dark");
    page.choose("system");
    expect(page.root.dataset.appearance).toBe("light");
    page.system(true);
    expect(page.root.dataset.appearance).toBe("dark");
  });

  it("synchronises changes and removal from another tab", () => {
    const page = browser();
    page.storage("dark");
    expect(page.root.dataset.appearance).toBe("dark");
    page.storage(null, null);
    expect(page.root.dataset.appearancePreference).toBe("system");
    expect(page.root.dataset.appearance).toBe("light");
  });

  it("treats unknown stored values as the system setting", () => {
    expect(browser({ dark: true, saved: "invalid" }).root.dataset.appearance).toBe("dark");
  });

  it("works when browser storage is blocked", () => {
    const page = browser({ dark: true, blocked: true });
    expect(page.root.dataset.appearance).toBe("dark");
    page.choose("light");
    expect(page.root.dataset.appearance).toBe("light");
    page.system(true);
    expect(page.root.dataset.appearance).toBe("light");
  });

  it("retains the selection when a route adds new controls", () => {
    const page = browser({ saved: "dark" });
    page.choices.push({ value: "system" });
    page.route();
    expect(page.choices.every((choice) => choice.value === "dark")).toBe(true);
  });

  it("loads the appearance script before the stylesheet without an inline script", () => {
    const page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    expect(page.indexOf('<script src="/appearance.js"></script>')).toBeLessThan(page.indexOf('href="/src/style.css"'));
    expect(page).not.toContain("<script>");
  });
});
