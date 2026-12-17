import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';
import { createApiClient } from '@storyblok/api-client';
import { cacheLife, cacheTag, revalidateTag } from 'next/cache';
import { connection } from 'next/server';
import type { StoryblokBlockData } from '@storyblok/react';
import { env } from './env';
import type { PressReleaseContent, SiteSettings, Story } from './types';

const SETTINGS_SLUG = 'settings';
const STORIES_DIR = path.join(process.cwd(), 'storyblok', 'stories');
/** Tag on every cached published read; `revalidateContent()` drops them all. */
const CONTENT_TAG = 'storyblok';

let client: ReturnType<typeof createApiClient> | undefined;

/**
 * One client per process. Next caches the published reads, so the client's own
 * cache only matters after a publish: with `cv: 'auto'` it would keep pinning
 * the content version it last saw and the CDN would keep serving the old
 * snapshot until the next version check.
 */
function api() {
	if (!env.accessToken) {
		throw new Error('STORYBLOK_ACCESS_TOKEN is not set. Add it to .env.local, or set STORYBLOK_CONTENT_SOURCE=local to render the seed stories.');
	}
	client ??= createApiClient({ accessToken: env.accessToken, region: env.region, cache: { cv: 'manual' } });
	return client;
}

function normalizeSlug(slug: string): string {
	return slug.replace(/^\/+|\/+$/g, '') || 'home';
}

/* ---------- local seed stories (storyblok/stories/*.json) ---------- */

interface SeedStory {
	name: string;
	full_slug: string;
	uuid?: string;
	is_folder?: boolean;
	is_startpage?: boolean;
	published_at?: string;
	content: StoryblokBlockData;
}

const readSeedStories = cache(async (): Promise<Story[]> => {
	const files = (await readdir(STORIES_DIR)).filter((f) => f.endsWith('.json')).sort();
	const seeds = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(STORIES_DIR, f), 'utf8')) as SeedStory));
	return seeds
		.filter((s) => !s.is_folder)
		.map((s, index) => {
			const full_slug = normalizeSlug(s.full_slug);
			const published_at = s.published_at ?? null;
			return {
				id: index + 1,
				uuid: s.uuid ?? full_slug,
				name: s.name,
				slug: full_slug.split('/').pop() ?? full_slug,
				full_slug,
				content: s.content,
				published_at,
				first_published_at: published_at,
				created_at: published_at ?? new Date(0).toISOString(),
			};
		});
});

/* ---------- Content Delivery API reads ---------- */

/** Story links are resolved so renamed or moved targets keep working (`linkHref`). */
async function readStory(key: string): Promise<Story | null> {
	const { data, error } = await api().stories.get(key, { query: { version: env.version, resolve_links: 'url' } });
	if (error || !data) {
		if (error?.response?.status === 404) return null;
		throw error ?? new Error(`Empty response for story ${key}`);
	}
	return data.story as unknown as Story;
}

async function readPressReleases(limit: number): Promise<Story<PressReleaseContent>[]> {
	const { data, error } = await api().stories.list({
		query: {
			version: env.version,
			starts_with: 'press/',
			is_startpage: 0,
			sort_by: 'content.date:desc',
			per_page: limit,
			content_type: 'press_release',
		},
	});
	if (error || !data) throw error ?? new Error('Empty response for press releases');
	return data.stories as unknown as Story<PressReleaseContent>[];
}

/*
 * Published content is cached across requests for a minute (stale-while-
 * revalidate) and dropped by the publish webhook. Draft content is read on
 * every request, after a real request has arrived, so the Visual Editor shows
 * edits immediately and no draft is ever prerendered.
 */

async function readPublishedStory(key: string): Promise<Story | null> {
	'use cache';
	cacheLife('minutes');
	cacheTag(CONTENT_TAG);
	return readStory(key);
}

async function readPublishedPressReleases(limit: number): Promise<Story<PressReleaseContent>[]> {
	'use cache';
	cacheLife('minutes');
	cacheTag(CONTENT_TAG);
	return readPressReleases(limit);
}

async function storyFromApi(key: string): Promise<Story | null> {
	if (env.version === 'published') return readPublishedStory(key);
	await connection();
	return readStory(key);
}

async function pressReleasesFromApi(limit: number): Promise<Story<PressReleaseContent>[]> {
	if (env.version === 'published') return readPublishedPressReleases(limit);
	await connection();
	return readPressReleases(limit);
}

/* ---------- public API: each read happens once per request ---------- */

const storyBySlug = cache(async (key: string): Promise<Story | null> => {
	if (env.source === 'local') return (await readSeedStories()).find((s) => s.full_slug === key) ?? null;
	return storyFromApi(key);
});

export function fetchStory<C = StoryblokBlockData>(slug: string): Promise<Story<C> | null> {
	return storyBySlug(normalizeSlug(slug)) as Promise<Story<C> | null>;
}

export function fetchSettings(): Promise<Story<SiteSettings> | null> {
	return fetchStory<SiteSettings>(SETTINGS_SLUG);
}

/** Press releases, newest first by their `date` field. */
export const fetchPressReleases = cache(async (limit: number): Promise<Story<PressReleaseContent>[]> => {
	if (env.source === 'local') {
		return ((await readSeedStories()) as Story<PressReleaseContent>[])
			.filter((s) => s.full_slug.startsWith('press/') && s.content.component === 'press_release')
			.sort((a, b) => (b.content.date ?? '').localeCompare(a.content.date ?? ''))
			.slice(0, limit);
	}
	return pressReleasesFromApi(limit);
});

/** Drops every cached published read, so the next request fetches the new content. */
export async function revalidateContent(): Promise<void> {
	await client?.flushCache();
	revalidateTag(CONTENT_TAG, { expire: 0 });
}
