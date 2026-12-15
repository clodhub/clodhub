import type { RecipeList } from "@clodhub/shared";
import { api, whoAmI, type Me } from "../api.js";
import { html, mount, type Raw } from "../html.js";
import { cookingFigure } from "../figures.js";
import { appearanceControl, setTheme } from "../theme.js";
import { avatar, icon, wireCopy, wireImages } from "../ui.js";

// Shared frame for every public page.
export const COPYRIGHT = "Copyright Level N Ltd 2026";
export const TAGLINE = "Components and recipes for your application.";
export const SOURCE_URL = "https://github.com/clodhub/clodhub";

export function storeFrame(body: Raw, opts: { me?: Me | null; nav?: boolean; footnote?: string } = {}): Raw {
  const right = opts.me
    ? html`<a href="/dev" class="row" style="gap:8px">${avatar(opts.me.developer.displayName, `https://github.com/${opts.me.developer.githubLogin}.png?size=64`, "sm")} <span>Developer</span></a>`
    : html`<a class="publish-link" href="/dev">Publish ${icon("external", "icon-16")}</a>`;
  const nav = opts.nav === false ? "" : html`<nav class="store-nav" aria-label="Main"><a class="brand" href="/">${icon("logo")} ClodHub</a><div class="store-links" id="store-links"><a href="/recipes">Recipes</a><a href="/components">Components</a><a href="/classes">Classes</a><a href="/guide">Guide</a><span class="store-mobile-account">${right}</span></div><div class="store-tools">${appearanceControl()}<span class="store-account">${right}</span><button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="store-links" aria-label="Toggle navigation">${icon("menu")}</button></div></nav>`;
  const footer = html`<footer class="store-footer"><span>${COPYRIGHT} · <a href="/terms">Terms</a> · <a href="${SOURCE_URL}" target="_blank" rel="noopener">Source</a></span><span>${opts.footnote ?? "The catalogue is public. No tracking."}</span></footer>`;
  return html`<div class="store fade-in">${nav}${body}${footer}</div>`;
}

const CLOD_STEPS = `git clone https://github.com/clodhub/clod && CLOD="$PWD/clod"
clod() { PYTHONPATH="$CLOD" python3 -B -m clod "$@"; }
clod fetch ourpoker-recipe@<version> --with-dependencies --store store
clod questions ourpoker-recipe@<version> --store store
clod design ourpoker-recipe@<version> --store store --answers answers.json --out definition.json
clod resolve definition.json --catalogue store/catalogue.json --out lock.json
clod install definition.json --lock lock.json --store store --policy policy.json --target app
clod verify app --policy policy.json --trusted`;

export async function landing(root: HTMLElement): Promise<void> {
  setTheme("store", `ClodHub: ${TAGLINE}`, true);
  const [me, list, { recipeCard }] = await Promise.all([
    whoAmI(),
    api<RecipeList>("GET", "/api/recipes?limit=3").catch(() => null),
    import("./library.js"),
  ]);
  mount(
    root,
    storeFrame(
      html`
        ${homeHero()}

        <section class="home-recipes">
          <div class="home-catalogue-tabs"><a class="active" href="/recipes">Recipes <span>Applications</span></a><a href="/components">Components <span>Reusable parts</span></a><a href="/classes">Classes <span>Shared contracts</span></a></div>
          <div class="section-title"><div><h2>Find a starting point.</h2><p class="muted small">Explore the recipes and check each entry's review status.</p></div><a class="home-more" href="/recipes">All recipes ${icon("arrow", "icon-16")}</a></div>
          ${list?.recipes.length ? html`<div class="entry-grid home-entry-grid">${list.recipes.map(recipeCard)}</div>` : html`<p class="muted">Browse the catalogue to find a recipe for your application.</p><a class="btn" href="/recipes">Browse recipes ${icon("arrow")}</a>`}
        </section>

        <div class="home-component-callout">
          <div><h2>Start with a recipe. Or find the part you need.</h2><p>Explore forms, icons, themes, storage and other reusable components.</p></div>
          <a href="/components">Browse components ${icon("arrow", "icon-16")}</a>
        </div>

        <details class="home-details" id="how"><summary>How the parts become your application</summary><p class="muted">A recipe describes the parts an application needs and the questions that choose between them. Your coding agent works through those choices with you. clod, the installer, puts the selected parts together on your own accounts.</p>${cookingFigure()}<a href="/guide">Read the guide ${icon("arrow", "icon-16")}</a></details>
        <details class="home-details"><summary>What an agent runs</summary><p class="muted small">Each recipe's page gives these steps with its own name and version. Review requirements depend on the policy you choose.</p><pre>${CLOD_STEPS}</pre><a href="/agents.md">Read agents.md ${icon("external", "icon-16")}</a></details>
        <div class="home-extra-links"><a href="/small">Building for a small group</a><a href="/free-tiers.md">Free service plans</a><a href="/guide">How it works ${icon("arrow", "icon-16")}</a></div>
      `,
      { me },
    ),
  );
  wireImages(root);
  wireCopy(root);
}

export function homeHero(): Raw {
  return html`<section class="home-hero">
    <p class="home-eyebrow">The catalogue for building with agents.</p>
    <div class="home-intro"><h1>The parts. The recipe.<br><span>Your application.</span></h1><div><p>Reusable components and recipes for the software you want to make. Your coding agent assembles. You choose what goes in.</p><a href="/guide">See how it works ${icon("external", "icon-16")}</a></div></div>
    <form class="home-search" action="/recipes" method="get" role="search">${icon("search")}<input type="search" name="q" maxlength="200" placeholder="What would you like to build?" aria-label="Search recipes by what you want to build"><button class="btn" type="submit">Find a recipe ${icon("arrow")}</button></form>
    <div class="home-categories"><span>Explore</span><a href="/recipes?q=appointment">Bookings</a><a href="/recipes?q=membership">Clubs and groups</a><a href="/recipes?q=shop">Shops</a><a href="/recipes?category=games">Games</a></div>
    <p class="home-public-note">An open catalogue. No account needed to explore.</p>
  </section>
  <div class="home-principles"><div>${icon("shield")}<div><h2>Know what goes in.</h2><p>Source, licences and review status shown.</p></div></div><div>${icon("apps")}<div><h2>Choose compatible parts.</h2><p>Shared contracts make alternatives possible.</p></div></div><div>${icon("lock")}<div><h2>Keep the application yours.</h2><p>Your accounts. Your data. Your approval.</p></div></div></div>`;
}

export function notFound(root: HTMLElement, message = "There is nothing at this address."): void {
  setTheme("store", "Not found");
  mount(root, storeFrame(html`<div class="card pad-l center" style="margin-top:30px"><h1>Not found</h1><p class="muted">${message}</p><a class="btn secondary mt" href="/">Go to the start</a></div>`));
}
