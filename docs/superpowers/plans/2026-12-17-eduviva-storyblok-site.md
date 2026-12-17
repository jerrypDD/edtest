# Eduviva Storyblok + Next.js Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Next.js 16 site that renders every page of the Eduviva marketing site from Storyblok, with one editable header/footer story and Storyblok-controlled scroll animations.

**Architecture:** Server components fetch stories through `@storyblok/api-client` and render them through a `defineStoryblokBlocks` component map. One client component (`Reveal`) implements all scroll animation from per-block settings. A Management API push script creates the component schema, uploads assets and seeds the stories.

**Tech Stack:** Next.js 16 (App Router, cache components, CSS Modules), React 19, `@storyblok/react` 8, `@storyblok/api-client` 1, vitest, pnpm.

Spec: `docs/superpowers/specs/2026-12-17-eduviva-storyblok-site-design.md`

---

## File structure

| Path | Responsibility |
|------|----------------|
| `src/lib/env.ts` | Reads and validates env vars (token, region, version, content source) |
| `src/lib/storyblok.ts` | API client + block registry (`StoryblokBlock`) |
| `src/lib/content.ts` | `fetchPage`, `fetchSettings`, `fetchPressReleases`; API or local fixture source |
| `src/lib/actions.ts` | `renderContent` server action for the Visual Editor |
| `src/lib/link.ts` | `linkHref`, `linkTarget` for multilink fields |
| `src/lib/animation.ts` | `readAnimation(block)` → `AnimationSettings` with defaults |
| `src/lib/image.ts` | `imageSrc(asset, width)` using the Storyblok image service |
| `src/components/motion/Reveal.tsx` | Client IntersectionObserver reveal, driven by `AnimationSettings` |
| `src/components/layout/*` | `SiteHeader`, `HeaderNav` (client), `SiteFooter` |
| `src/components/ui/*` | `Button`, `RichText`, `Picture` |
| `src/components/bloks/*` | One file per Storyblok block |
| `src/app/layout.tsx` | Fonts, settings, header/footer |
| `src/app/[[...slug]]/page.tsx` | Page route + metadata |
| `storyblok/animation-fields.mjs` | Shared animation schema fields |
| `storyblok/components.mjs` | All component definitions |
| `storyblok/push.mjs` | Management API push (assets, components, stories) |
| `storyblok/stories/*.json` | Seed stories |
| `storyblok/make-placeholders.mjs` | Generates placeholder SVGs into `public/placeholders` |

## Tasks

### Task 1: Tokens, fonts, global styles
- Create `src/styles/tokens.css`, rewrite `src/app/globals.css`, delete `src/app/page.module.css`.
- Verify: `pnpm build` passes.

### Task 2: Pure libraries with tests
- `src/lib/link.ts`, `src/lib/animation.ts`, `src/lib/image.ts` with `tests/*.test.ts` (vitest).
- Verify: `pnpm test` passes.

### Task 3: Storyblok client, content loading, env
- `src/lib/env.ts`, `src/lib/storyblok.ts`, `src/lib/content.ts`, `src/lib/actions.ts`.
- Local fixture source reads `storyblok/stories/<slug>.json`, so the site runs without a token.

### Task 4: Reveal + UI primitives
- `Reveal.tsx`, `Button.tsx`, `RichText.tsx`, `Picture.tsx`.

### Task 5: Layout
- `SiteHeader`, `HeaderNav`, `SiteFooter`, `layout.tsx`, `not-found.tsx`, `loading.tsx`.

### Task 6: Block components
- `Page`, `HeroHome`, `HeroSub`, `IntroText`, `TextImage`, `RichTextSection`, `LogoGrid`, `CardGrid`, `CompanyList`, `TeamSection` (+ `TeamMember` client), `PressList`, `PressRelease`, `ButtonBlock`.

### Task 7: Page route
- `src/app/[[...slug]]/page.tsx` with `generateMetadata`.
- Verify: `pnpm dev`, open `/`, `/about-us`, `/organisation`, `/our-companies`, `/sustainability`, `/press`, `/press/<slug>`, `/privacy-policy`, `/cookies`, `/nope` (404).

### Task 8: Storyblok schema + push script
- `storyblok/animation-fields.mjs`, `storyblok/components.mjs`, `storyblok/push.mjs`.
- Verify: `node storyblok/push.mjs components --dry-run` prints the schema.

### Task 9: Seed content + placeholders
- `storyblok/make-placeholders.mjs` → `public/placeholders/*.svg`; `storyblok/stories/*.json`.
- Verify: every page renders from fixtures; `pnpm lint && pnpm build`.

### Task 10: README, env example, commit
