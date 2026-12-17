# Eduviva test site on Storyblok + Next.js — design

Date: 2026-12-17

## Goal

Re-platform the Eduviva Group marketing site (today a Webflow site with 8 pages)
onto Storyblok with a Next.js frontend, keeping the page structure, section
types, layout and visual tone, with smoother scroll animations than the
Webflow originals. Every animated section exposes its animation settings as
Storyblok fields so editors control motion without a deploy. Header and footer
are one editable story.

Press is a placeholder: a handful of dummy press items in Storyblok; the real
feed will come from an external API later.

## Content

The structure, section types, palette, spacing and animation design are
reproduced. The site's own prose, photographs, logo and licensed font are not
copied into this repo or the space: the seed stories carry original
placeholder copy, locally generated placeholder images and a text wordmark.
Editors replace them in Storyblok, or drop the real files into
`storyblok/assets/<name>` and re-run the push, since the seed stories already
reference the final asset filenames (for example `home-hero.jpg`).

## Stack

- Next.js 16 (App Router, TypeScript, CSS Modules, no Tailwind), pnpm.
- `@storyblok/react` 8 (`/rsc` entry for server components, `StoryblokRichText`).
- Deployed as a Vercel project. Draft content is rendered in development and in
  the Storyblok Visual Editor; production reads published content.
- Management API push script (`storyblok/push.mjs`) ported from timecheckweb:
  `assets`, `components`, `stories` commands; additive schema merge.

## Routing and data

- `src/app/[[...slug]]/page.tsx` fetches `cdn/stories/<slug>` (`home` for `/`),
  with `resolve_links: 'url'`, then renders `StoryblokStory`.
- `src/app/layout.tsx` fetches the `settings` story once and renders
  `SiteHeader` / `SiteFooter` from it around `{children}`.
- `generateMetadata` reads `seo_title`, `seo_description`, `og_image` from the page.
- `/press/[slug]` is the same catch-all: press items are ordinary `press_release`
  stories inside the `press` folder; `press_list` renders the folder's stories.
- Visual Editor: `/` is served with `version: draft` when `NEXT_PUBLIC_STORYBLOK_VERSION=draft`
  or when the request carries `_storyblok`. The bridge is mounted by a client
  `StoryblokProvider`.

## Content model

`site_settings` (content type, one story at `settings`)
- logo (asset), logo_inverted (asset), site_name (text)
- nav_links: [nav_link] (label, link)
- footer_columns: [footer_column] (heading?, links: [nav_link])
- contact_lines: textarea (one line per row), email (text), phone (text)
- social_links: [nav_link] (label, link, icon option: linkedin)
- legal_links: [nav_link], copyright (text)

`page` (content type): seo_title, seo_description, og_image, body: [sections]

`press_release` (content type): title, date, summary (textarea), body (richtext), image

Section bloks (all in `page.body`) and their editor-facing fields:

| blok | fields |
|------|--------|
| `hero_home` | heading, image, overlay (option: none/soft/strong), focal_point |
| `hero_sub` | heading, image, overlay |
| `intro_text` | text (textarea), align (option: center/left) |
| `text_image` | heading, body (richtext), buttons: [button], image, image_side (left/right), background (option: plain/tinted) |
| `rich_text` | body (richtext), columns (option: one/two), background, max_width (option: narrow/wide) |
| `logo_grid` | heading, items: [logo_item] (image, label, link), buttons: [button] |
| `card_grid` | heading, intro (textarea), cards: [icon_card] (icon, heading, text), background |
| `company_list` | companies: [company] (logo, body richtext, button) |
| `team_section` | heading, members: [person] (photo, name, role, bio richtext), background |
| `press_list` | heading, intro, limit (number), subscribe_label, subscribe_link |
| `button` (nested) | label, link, variant (primary/secondary), target |

### Animation control

Every section blok shares the same `Animation` tab:

| field | type | values |
|-------|------|--------|
| `animation` | option | `none`, `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `scale` (default `fade-up`) |
| `animation_duration` | number (ms) | default 700 |
| `animation_delay` | number (ms) | default 0 |
| `animation_easing` | option | `smooth` (cubic-bezier .22 1 .36 1), `ease-out`, `linear` |
| `animation_stagger` | number (ms) | only read by grids/lists; delay added per item, default 80 |
| `animation_threshold` | number (0–1) | how much of the section must be visible, default 0.15 |
| `animation_once` | boolean | play once (default) or every time it scrolls into view |

The schema fields are declared once in `storyblok/animation-fields.mjs` and
spread into each section definition in `storyblok/components.mjs` by the
`section()` helper, so a new section gets the same tab by using it.

## Frontend architecture

```
src/
  app/            layout.tsx, [[...slug]]/page.tsx, not-found.tsx, globals.css
  lib/storyblok.ts        storyblokInit + component map (rsc)
  lib/storyblok-api.ts    fetchStory, fetchSettings, fetchStories (version by env)
  lib/link.ts             linkHref/linkTarget (story links use cached_url)
  lib/animation.ts        readAnimation(blok) -> AnimationSettings, CSS var builder
  components/motion/Reveal.tsx   client: IntersectionObserver, applies settings
  components/layout/SiteHeader.tsx, SiteFooter.tsx, MobileMenu.tsx (client)
  components/bloks/<Blok>.tsx    one server component per blok
  components/ui/Button.tsx, RichText.tsx, Picture.tsx
  styles/tokens.css       colors, type scale, spacing, radii, motion
```

`Reveal` is the only animation primitive. It receives `AnimationSettings`
(derived from the blok fields with defaults), sets the initial hidden state
via a `data-reveal` attribute and CSS custom properties, and flips to
`data-revealed` when the observer fires. Item stagger is applied by passing
`index` to child `Reveal`s. `prefers-reduced-motion` disables transforms and
shortens the fade.

The hero gets a slow image scale-in (1.06 → 1) on load, driven by the same
settings with `scale`.

## Design tokens (from the live site's stylesheet)

- `--color-primary #9a4e4e`, `--color-primary-light #e47979`,
  `--color-primary-dark #663333`, `--color-button-hover #bb5f5f`
- `--color-bg #ffffff`, `--color-bg-tinted #fff5f2`, `--color-text #232323`,
  greys `#f2f7f7 #d5dbde #acabb5 #757677`
- Type: `--font-sans` stack "Neue Haas Grotesk", Inter (loaded via `next/font`), system-ui.
  The licensed Neue Haas files are not in the repo; an `@font-face` slot in
  `globals.css` picks them up from `/public/fonts` when the client supplies them.
- Scale: hero 4rem/120%, h1 3.5rem, h2 3rem/3.75rem, intro 1.5rem/140%,
  body 1rem/1.5rem weight 300, letter-spacing .1ch; buttons 8px 24px radius 4px.
- Section padding 80px (140px for `padding` variant), container 1200px with 20px gutters.
- Breakpoints 991px, 767px, 479px.

## Error handling

- Unknown slug → `notFound()` → `not-found.tsx` (styled 404).
- Missing `settings` story → header/footer render with empty nav and a console
  warning, page still renders.
- Storyblok API errors other than 404 are thrown so Next shows the error boundary.

## Testing

- `pnpm lint` and `pnpm build` must pass.
- Unit tests (vitest) for `lib/link.ts` and `lib/animation.ts` defaults.
- Manual: Visual Editor loads the dev server, each page renders, animations
  respond to field changes, reduced-motion disables them.

## Out of scope

- Real press feed integration (MFN / Cision) — stub only.
- Cookie consent integration (Cookiebot id is site specific); a `scripts` slot
  in `site_settings` is left for it.
- Translations.
