#!/usr/bin/env node
/**
 * Push the repo's Storyblok definitions to the space via the Management API.
 *
 *   node storyblok/push.mjs components [--dry-run]   create/update every definition in components.mjs
 *   node storyblok/push.mjs assets                   upload images the stories reference (see resolveAssetFile)
 *   node storyblok/push.mjs stories [file ...]       create/update storyblok/stories/*.json as drafts
 *
 * Reads STORYBLOK_SPACE_ID, STORYBLOK_PERSONAL_ACCESS_TOKEN and STORYBLOK_REGION
 * from .env.local or .env. Stories are saved, never published.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { components } from './components.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const STORIES_DIR = join(HERE, 'stories');
const REAL_ASSETS_DIR = join(HERE, 'assets');
const PLACEHOLDER_PREFIX = '/placeholders/';
const ASSET_MAP_FILE = join(HERE, 'asset-map.json');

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
const DRY_RUN = process.argv.includes('--dry-run');

function requireCredentials() {
	if (!SPACE || !TOKEN) throw new Error('STORYBLOK_SPACE_ID and STORYBLOK_PERSONAL_ACCESS_TOKEN must be set in .env.local');
	if (!MANAGEMENT_HOSTS[REGION]) throw new Error(`Unknown STORYBLOK_REGION "${REGION}"`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, path, body) {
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

/* ---------- components ---------- */

async function pushComponents() {
	if (DRY_RUN) {
		console.log(JSON.stringify(components, null, 2));
		return;
	}
	const existing = Object.fromEntries((await api('GET', '/components/')).components.map((c) => [c.name, c]));
	for (const def of components) {
		const current = existing[def.name];
		if (current) {
			await api('PUT', `/components/${current.id}`, { component: { ...def, schema: mergeSchema(current.schema, def.schema) } });
			console.log(`updated component ${def.name}`);
		} else {
			await api('POST', '/components/', { component: def });
			console.log(`created component ${def.name}`);
		}
	}
}

/**
 * Additive merge: fields defined here are created or updated; fields only in
 * the space are kept, so editors' additions survive a push.
 */
function mergeSchema(live, def) {
	const schema = { ...live };
	for (const [key, field] of Object.entries(def)) {
		const current = live[key];
		schema[key] = current ? { ...current, ...field, pos: current.pos } : field;
	}
	return schema;
}

/* ---------- assets ---------- */

function loadAssetMap() {
	return existsSync(ASSET_MAP_FILE) ? JSON.parse(readFileSync(ASSET_MAP_FILE, 'utf8')) : {};
}

const assetMap = loadAssetMap();

/**
 * A story references `/placeholders/<name>.svg`. If storyblok/assets holds a
 * real file with the same name (any extension), that is uploaded instead of
 * the generated placeholder from public/placeholders.
 */
function resolveAssetFile(placeholderPath) {
	const name = basename(placeholderPath, extname(placeholderPath));
	if (existsSync(REAL_ASSETS_DIR)) {
		const real = readdirSync(REAL_ASSETS_DIR).find((f) => basename(f, extname(f)) === name);
		if (real) return join(REAL_ASSETS_DIR, real);
	}
	const generated = join(ROOT, 'public', placeholderPath);
	return existsSync(generated) ? generated : null;
}

function imageSize(file) {
	if (extname(file) === '.svg') {
		const svg = readFileSync(file, 'utf8');
		const w = svg.match(/\bwidth="(\d+(?:\.\d+)?)"/);
		const h = svg.match(/\bheight="(\d+(?:\.\d+)?)"/);
		return w && h ? `${Math.round(w[1])}x${Math.round(h[1])}` : '0x0';
	}
	const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
	const [w, h] = [...out.matchAll(/pixel(?:Width|Height): (\d+)/g)].map((m) => m[1]);
	return `${w}x${h}`;
}

async function uploadAsset(placeholderPath, file, alt) {
	const signed = await api('POST', '/assets/', { filename: basename(file), size: imageSize(file), alt });
	const form = new FormData();
	for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
	form.append('file', new Blob([readFileSync(file)]), basename(file));
	const s3 = await fetch(signed.post_url, { method: 'POST', body: form });
	if (!s3.ok) throw new Error(`S3 upload failed for ${file}: ${s3.status}`);
	await api('GET', `/assets/${signed.id}/finish_upload`);
	const filename = signed.pretty_url?.startsWith('//') ? `https:${signed.pretty_url}` : `https://a.storyblok.com/${signed.fields.key}`;
	assetMap[placeholderPath] = { id: signed.id, filename };
	writeFileSync(ASSET_MAP_FILE, JSON.stringify(assetMap, null, '\t') + '\n');
	console.log(`uploaded ${basename(file)} → ${signed.id}`);
}

/** A rich text image node pointing at a placeholder: `{ type: 'image', attrs: { src: '/placeholders/…' } }`. */
function isRichTextImage(node) {
	return node.type === 'image' && typeof node.attrs?.src === 'string' && node.attrs.src.startsWith(PLACEHOLDER_PREFIX);
}

function collectAssetRefs(node, refs = new Map()) {
	if (Array.isArray(node)) node.forEach((n) => collectAssetRefs(n, refs));
	else if (node && typeof node === 'object') {
		if (typeof node.filename === 'string' && node.filename.startsWith(PLACEHOLDER_PREFIX)) refs.set(node.filename, node.alt || '');
		if (isRichTextImage(node)) refs.set(node.attrs.src, node.attrs.alt || '');
		Object.values(node).forEach((v) => collectAssetRefs(v, refs));
	}
	return refs;
}

async function pushAssets() {
	const refs = new Map();
	for (const file of storyFiles()) collectAssetRefs(JSON.parse(readFileSync(file, 'utf8')).content, refs);
	for (const [placeholderPath, alt] of refs) {
		if (assetMap[placeholderPath]) continue;
		const file = resolveAssetFile(placeholderPath);
		if (!file) {
			console.warn(`skip ${placeholderPath}: no file in storyblok/assets or public/placeholders (run pnpm placeholders)`);
			continue;
		}
		await uploadAsset(placeholderPath, file, alt);
	}
}

/* ---------- stories ---------- */

function storyFiles() {
	return readdirSync(STORIES_DIR)
		.filter((f) => f.endsWith('.json'))
		.map((f) => join(STORIES_DIR, f));
}

async function listAllStories() {
	const stories = [];
	for (let page = 1; ; page++) {
		const { stories: batch } = await api('GET', `/stories/?per_page=100&page=${page}`);
		stories.push(...batch);
		if (batch.length < 100) break;
	}
	return stories;
}

const missingAssets = new Set();
const unresolvedLinks = new Set();

/** Rewrite seed shapes (placeholder assets, slug links) into Management API field values. */
function toStoryblok(node, bySlug) {
	if (Array.isArray(node)) return node.map((n) => toStoryblok(n, bySlug));
	if (!node || typeof node !== 'object') return node;
	if (typeof node.filename === 'string' && !node.component) {
		if (!node.filename.startsWith(PLACEHOLDER_PREFIX)) return { ...node, fieldtype: 'asset' };
		const hit = assetMap[node.filename];
		if (!hit) {
			missingAssets.add(node.filename);
			return node;
		}
		return { fieldtype: 'asset', id: hit.id, filename: hit.filename, alt: node.alt || '', title: node.title || '' };
	}
	if (isRichTextImage(node)) {
		const hit = assetMap[node.attrs.src];
		if (!hit) {
			missingAssets.add(node.attrs.src);
			return node;
		}
		return { ...node, attrs: { ...node.attrs, src: hit.filename, id: hit.id } };
	}
	// Rich text link marks carry `href`; multilink fields never do.
	if (node.linktype && node.href !== undefined && !node.component) {
		if (node.linktype !== 'story') return node;
		const slug = node.href.replace(/^\/|\/$/g, '');
		const target = bySlug.get(slug);
		if (!target) unresolvedLinks.add(slug);
		return { ...node, href: `/${slug}`, uuid: target?.uuid ?? node.uuid };
	}
	if (node.linktype && !node.component) {
		if (node.linktype === 'story') {
			const slug = (node.cached_url || '').replace(/\/$/, '');
			const target = bySlug.get(slug);
			if (!target) unresolvedLinks.add(slug);
			return { fieldtype: 'multilink', linktype: 'story', id: target?.uuid ?? '', url: '', cached_url: slug, anchor: node.anchor, target: node.target };
		}
		if (node.linktype === 'email') return { fieldtype: 'multilink', linktype: 'email', email: node.email, url: '', cached_url: node.email };
		return { fieldtype: 'multilink', linktype: 'url', url: node.url, cached_url: node.url, target: node.target };
	}
	return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, toStoryblok(v, bySlug)]));
}

/** A folder and its start page share a slug, so folders are keyed with a trailing slash. */
function storyKey(fullSlug, isFolder) {
	return isFolder ? fullSlug.replace(/\/?$/, '/') : fullSlug.replace(/\/$/, '');
}

/** Folders first, then start pages, then everything else, so parents exist before children. */
function orderForPush(defs) {
	const rank = (d) => (d.is_folder ? 0 : d.is_startpage ? 1 : 2);
	return [...defs].sort((a, b) => rank(a) - rank(b) || a.full_slug.localeCompare(b.full_slug));
}

async function pushStories(files) {
	const targets = files.length ? files : storyFiles();
	const defs = orderForPush(targets.map((file) => ({ file, ...JSON.parse(readFileSync(file, 'utf8')) })));
	const existing = await listAllStories();
	const bySlug = new Map(existing.map((s) => [storyKey(s.full_slug, s.is_folder), s]));

	for (const def of defs) {
		const fullSlug = def.full_slug.replace(/^\/|\/$/g, '');
		const parts = fullSlug.split('/');
		const isStart = Boolean(def.is_startpage);
		const slug = parts[parts.length - 1];
		// A start page lives inside the folder that carries its own slug.
		const folderSlug = isStart ? fullSlug : parts.slice(0, -1).join('/');
		const parent = folderSlug ? bySlug.get(storyKey(folderSlug, true)) : null;
		if (folderSlug && !parent) throw new Error(`${def.file}: folder "${folderSlug}" does not exist yet`);

		const story = {
			name: def.name,
			slug,
			parent_id: parent?.id ?? 0,
			is_folder: Boolean(def.is_folder),
			is_startpage: isStart,
			content: def.is_folder ? undefined : toStoryblok(def.content, bySlug),
		};
		if (missingAssets.size) throw new Error(`${def.file}: run "pnpm storyblok:assets" first, no upload for ${[...missingAssets].join(', ')}`);

		const key = storyKey(fullSlug, def.is_folder);
		const current = bySlug.get(key);
		const saved = current ? await api('PUT', `/stories/${current.id}`, { story }) : await api('POST', '/stories/', { story });
		bySlug.set(key, saved.story);
		console.log(`${current ? 'updated' : 'created'} ${fullSlug}${def.is_folder ? '/' : ''}`);
	}
	if (unresolvedLinks.size) {
		console.log(`Links to ${[...unresolvedLinks].join(', ')} were saved by slug only. Run "pnpm storyblok:stories" once more to attach their story ids.`);
	}
}

/* ---------- cli ---------- */

const [cmd, ...args] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (cmd === 'components') await pushComponents();
else if (cmd === 'assets') await pushAssets();
else if (cmd === 'stories') await pushStories(args);
else console.log('usage: push.mjs components [--dry-run] | assets | stories [file ...]');
