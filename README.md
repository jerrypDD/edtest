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

The seed copy is the live site's (eduvivagroup.com). Edit `storyblok/seed.mjs`
and run `node storyblok/seed.mjs` to regenerate the JSON, or edit the stories in
Storyblok once pushed. To remove stories or components from the space:

```sh
node storyblok/delete.mjs stories <full_slug ...>
node storyblok/delete.mjs components <name ...>
node storyblok/delete.mjs fields <component> <key ...>   # the component push never removes fields
```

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
| `job_position` | title, department, location, employment_type, deadline, summary, body, apply_link, apply_label, image |
| `hero_home`, `hero_sub` | heading, image, overlay |
| `intro_text` | text, align |
| `text_image` | heading, body, buttons, image, image_side, background |
| `rich_text` | heading, body, columns, max_width, background |
| `logo_grid` | heading, items (logo_item), buttons |
| `card_grid` | heading, intro, cards (icon_card), background |
| `company_list` | companies (company) |
| `team_section` | heading, members (person), background |
| `press_list` | heading, intro, feed_id, show_search, show_filters, page_size, subscribe_label, subscribe_link |
| `job_list` | heading, intro, empty_text, show_filters |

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

Press releases are not stories; they come from the public MFN feed
(`feed.mfn.se`). The `press_list` block's **MFN feed id** is the company's
entity id at MFN (defaults to Eduviva Group AB's); the same block decides
whether search and the language / year / type filters are shown and how many
items a page holds ("Show more" loads the next page).

`src/lib/mfn.ts` fetches the whole feed once (`fetchPressItems`, 22 items
today, no paging) and caches it for a minute under the tag `mfn`; the feed
itself sends `Cache-Control: no-store`, so this is the only cache in front of
it. The publish webhook (`/api/revalidate`) drops the `mfn` tag together with
the Storyblok content. Searching and filtering happen in the browser
(`PressFeed`), and the filter is kept in the url (`/press?q=tts&lang=en&year=2026&type=ir`)
so a filtered list can be linked.

`/press/<slug>` renders the release with that slug from the feed (`PressArticle`):
date, title, preamble, the feed's html body and its attachments. The feed id
is read from the press start page's `press_list` block, so one field controls
both the list and the release pages. No env variable is needed; the feed is
public.

## Careers

Editors post jobs as `job_position` stories in the `careers` folder; each one
has its own page at `/careers/<slug>` (header band with title, meta row and
apply button, then the body). The `careers` start page lists them with the
`job_list` section.

- Fields: title, department, location, employment_type, deadline, summary,
  body, apply_link (URL or email), apply_label, image, seo_description.
- A position is listed until its deadline passes (`fetchJobPositions` in
  `src/lib/content.ts`, rules in `src/lib/jobs.ts`); a position without a
  deadline stays listed. Earliest deadline first.
- `job_list` fields: heading, intro, empty_text, show_filters. With filters on
  and more than one department or location, the list shows department and
  location selects whose state lives in the URL (`?department=…&location=…`).

The seed ships three example positions (`careers/example-*`) to delete once
real ones exist.

## Scripts

`pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`.
