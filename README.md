# Eduviva test site — Storyblok + Next.js

Next.js 16 (App Router) frontend for a Storyblok space. Every page is a `page`
story made of section blocks; the header and footer come from one
`site_settings` story; every section's scroll animation is configured in
Storyblok (Animation tab).

## Setup

```sh
pnpm install
cp .env.example .env.local   # fill in the tokens
pnpm dev                     # http://localhost:3000
```

| Variable | Purpose |
|----------|---------|
| `STORYBLOK_ACCESS_TOKEN` | Preview token (dev, Visual Editor) or public token (production) |
| `STORYBLOK_REGION` | `eu` (default), `us`, `ap`, `ca`, `cn` |
| `STORYBLOK_VERSION` | `draft` enables live editing; `published` for production |
| `STORYBLOK_CONTENT_SOURCE` | `local` renders `storyblok/stories/*.json` without any token |
| `STORYBLOK_REVALIDATE_SECRET` | Secret of the publish webhook (see Caching) |
| `STORYBLOK_SPACE_ID`, `STORYBLOK_PERSONAL_ACCESS_TOKEN` | Only for the push script |

Without a token, set `STORYBLOK_CONTENT_SOURCE=local` and the site renders the
seed stories, which is how the design was built and tested.

## Pushing to Storyblok

```sh
pnpm placeholders            # generate placeholder images into public/placeholders
pnpm storyblok:components    # create/update the block schema (add --dry-run to print it)
pnpm storyblok:assets        # upload the images the stories reference
pnpm storyblok:stories       # create/update the stories as drafts (run twice to attach story-link ids)
```

The stories reference images as `/placeholders/<name>.svg`. Drop a real file
with the same base name (any extension) into `storyblok/assets/` and the asset
push uploads that file instead of the placeholder. `storyblok/asset-map.json`
records what has been uploaded; delete an entry to re-upload it.

The seed copy is the live site's (eduvivagroup.com); only the press releases are placeholders. Edit `storyblok/seed.mjs` and run
`node storyblok/seed.mjs` to regenerate the JSON, or edit the stories in
Storyblok once pushed.

## Visual Editor

Set the preview URL in the space to `http://localhost:3000/` (or the deployed
URL) and run with `STORYBLOK_VERSION=draft`. Pages and the settings story
update live through server actions; a save or publish reloads the preview.

## Caching

Every story is read once per request (`React.cache`). With
`STORYBLOK_VERSION=published` the reads are also cached across requests
(`'use cache'`, one minute stale-while-revalidate, tag `storyblok`), so a page
costs no Storyblok call once warm. Draft content is never cached.

To show a publish at once, add a webhook in Storyblok (Settings > Webhooks)
for the story published and unpublished events:

```
POST https://<site>/api/revalidate
Secret: the value of STORYBLOK_REVALIDATE_SECRET
```

Storyblok signs the body with the secret (`webhook-signature`). To trigger it by
hand, pass the secret as a query parameter instead:

```sh
curl -X POST "https://<site>/api/revalidate?secret=$STORYBLOK_REVALIDATE_SECRET"
```

## Content model

| Block | Fields |
|-------|--------|
| `site_settings` | site_name, logo, logo_inverted, nav_links, footer_columns, email, phone, contact_lines, social_links, legal_links, copyright |
| `page` | body, seo_title, seo_description, og_image |
| `press_release` | title, date, summary, image, body |
| `hero_home`, `hero_sub` | heading, image, overlay |
| `intro_text` | text, align |
| `text_image` | heading, body, buttons, image, image_side, background |
| `rich_text` | heading, body, columns, max_width, background |
| `logo_grid` | heading, items (logo_item), buttons |
| `card_grid` | heading, intro, cards (icon_card), background |
| `company_list` | companies (company) |
| `team_section` | heading, members (person), background |
| `press_list` | heading, intro, limit, subscribe_label, subscribe_link |

### Animation tab (every section)

| Field | Values | Default |
|-------|--------|---------|
| Animation | none, fade, fade-up, fade-down, fade-left, fade-right, scale | fade-up |
| Duration (ms) | number | 700 |
| Delay (ms) | number | 0 |
| Easing | smooth, ease-out, linear | smooth |
| Stagger between items (ms) | number, grids and lists only | 80 |
| Visible share before it starts | 0–1 | 0.15 |
| Replay every time | boolean | off |

`src/components/motion/Reveal.tsx` is the only animation primitive; blocks
read their settings with `readAnimation()` from `src/lib/animation.ts`.
Reduced-motion users get a plain fade.

## Press

`press_list` lists `press_release` stories in the `press` folder. The real
feed will come from an external API later; replace `fetchPressReleases` in
`src/lib/content.ts` when that lands.

## Scripts

`pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`.
