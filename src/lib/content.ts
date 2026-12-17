import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { createApiClient } from '@storyblok/api-client';
import { connection } from 'next/server';
import type { StoryblokBlockData } from '@storyblok/react';
import { env } from './env';
import type { PressReleaseContent, SiteSettings, Story } from './types';

const SETTINGS_SLUG = 'settings';
const STORIES_DIR = path.join(process.cwd(), 'storyblok', 'stories');

let client: ReturnType<typeof createApiClient> | undefined;

/**
 * Content is read at request time (draft content must never be prerendered,
 * and the API client keeps a clock-based cache), so tell Next before calling.
 */
async function api() {
	await connection();
	if (!env.accessToken) {
		throw new Error('STORYBLOK_ACCESS_TOKEN is not set. Add it to .env.local, or set STORYBLOK_CONTENT_SOURCE=local to render the seed stories.');
	}
	client ??= createApiClient({ accessToken: env.accessToken, region: env.region });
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

async function readSeedStories(): Promise<Story[]> {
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
}

/* ---------- public API ---------- */

export async function fetchStory<C = StoryblokBlockData>(slug: string): Promise<Story<C> | null> {
	const key = normalizeSlug(slug);
	if (env.source === 'local') {
		return ((await readSeedStories()).find((s) => s.full_slug === key) as Story<C> | undefined) ?? null;
	}
	const { data, error } = await (await api()).stories.get(key, { query: { version: env.version, resolve_links: 'url' } });
	if (error || !data) {
		if (error?.response?.status === 404) return null;
		throw error ?? new Error(`Empty response for story ${key}`);
	}
	return data.story as unknown as Story<C>;
}

export function fetchSettings(): Promise<Story<SiteSettings> | null> {
	return fetchStory<SiteSettings>(SETTINGS_SLUG);
}

/** Press releases, newest first by their `date` field. */
export async function fetchPressReleases(limit: number): Promise<Story<PressReleaseContent>[]> {
	if (env.source === 'local') {
		return ((await readSeedStories()) as Story<PressReleaseContent>[])
			.filter((s) => s.full_slug.startsWith('press/') && s.content.component === 'press_release')
			.sort((a, b) => (b.content.date ?? '').localeCompare(a.content.date ?? ''))
			.slice(0, limit);
	}
	const { data, error } = await (await api()).stories.list({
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
