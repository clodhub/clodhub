import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { html } from "../html.js";
import { appearanceControl } from "../theme.js";
import { icon } from "../ui.js";
import { qualityBadge } from "./library.js";
import { homeHero, storeFrame } from "./public.js";

describe("public appearance", () => {
  it("provides an accessible search form and working catalogue links", () => {
    const text = homeHero().html;
    expect(text).toContain('action="/recipes" method="get" role="search"');
    expect(text).toContain('type="search" name="q" maxlength="200"');
    expect(text).toContain('aria-label="Search recipes by what you want to build"');
    expect(text).toContain('href="/recipes?category=games"');
    expect(text).toContain("The parts. The recipe.");
    expect(text).not.toContain("Every version is");
  });

  it("keeps all three appearance choices available", () => {
    const text = appearanceControl().html;
    expect(text).toContain('aria-label="Appearance"');
    expect(text).toContain('value="system" selected');
    expect(text).toContain('value="light"');
    expect(text).toContain('value="dark"');
  });

  it("includes the selected mark, mobile navigation and appearance control in the public frame", () => {
    const text = storeFrame(html`<p>Catalogue</p>`).html;
    expect(text).toContain('viewBox="0 0 100 100"');
    expect(text).toContain('aria-controls="store-links"');
    expect(text).toContain('aria-expanded="false"');
    expect(text).toContain("data-appearance-choice");
    expect(text).toContain("Copyright Level N Ltd 2026");
  });

  it("uses the same curved hair and eye shapes in navigation and the browser icon", () => {
    const logo = icon("logo").html;
    const favicon = readFileSync(new URL("../../public/favicon.svg", import.meta.url), "utf8");
    for (const path of logo.matchAll(/\sd="([^"]+)"/g)) expect(favicon).toContain(`d="${path[1]}"`);
    expect(logo).toContain('stroke-width="6" stroke-linecap="round"');
    expect(favicon).toContain("prefers-color-scheme:dark");
  });

  it("labels an entry without review evidence as unreviewed", () => {
    expect(qualityBadge(null).html).toContain("Unreviewed");
    expect(qualityBadge(null).html).toContain('class="pill warn"');
  });
});
