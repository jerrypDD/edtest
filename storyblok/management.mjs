/**
 * Storyblok Management API client shared by the push and delete scripts.
 * Reads STORYBLOK_SPACE_ID, STORYBLOK_PERSONAL_ACCESS_TOKEN and STORYBLOK_REGION
 * from .env.local or .env (process.env wins).
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const MANAGEMENT_HOSTS = { eu: 'https://mapi.storyblok.com', us: 'https://api-us.storyblok.com', ap: 'https://api-ap.storyblok.com', ca: 'https://api-ca.storyblok.com', cn: 'https://app.storyblokchina.cn' };

/* ---------- env ---------- */

function readEnv() {
	const files = ['.env.local', '.env'].map((f) => join(ROOT, f)).filter(existsSync);
	const env = {};
	for (const file of files.reverse()) {
		for (const line of readFileSync(file, 'utf8').split('\n')) {
			const i = line.indexOf('=');
			if (i === -1 || line.trim().startsWith('#')) continue;
			env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
		}
	}
	return { ...env, ...process.env };
}

const env = readEnv();
const SPACE = env.STORYBLOK_SPACE_ID;
const TOKEN = env.STORYBLOK_PERSONAL_ACCESS_TOKEN;
const REGION = env.STORYBLOK_REGION || 'eu';

function requireCredentials() {
	if (!SPACE || !TOKEN) throw new Error('STORYBLOK_SPACE_ID and STORYBLOK_PERSONAL_ACCESS_TOKEN must be set in .env.local');
	if (!MANAGEMENT_HOSTS[REGION]) throw new Error(`Unknown STORYBLOK_REGION "${REGION}"`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(method, path, body) {
	requireCredentials();
	const url = `${MANAGEMENT_HOSTS[REGION]}/v1/spaces/${SPACE}${path}`;
	for (let attempt = 0; attempt < 5; attempt++) {
		const res = await fetch(url, {
			method,
			headers: { Authorization: TOKEN, 'Content-Type': 'application/json' },
			body: body ? JSON.stringify(body) : undefined,
		});
		if (res.status === 429) {
			await sleep(1000 * (attempt + 1));
			continue;
		}
		const text = await res.text();
		if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 500)}`);
		await sleep(150);
		return text ? JSON.parse(text) : {};
	}
	throw new Error(`${method} ${path} → rate limited`);
}

export async function listAllStories() {
	const stories = [];
	for (let page = 1; ; page++) {
		const { stories: batch } = await api('GET', `/stories/?per_page=100&page=${page}`);
		stories.push(...batch);
		if (batch.length < 100) break;
	}
	return stories;
}
