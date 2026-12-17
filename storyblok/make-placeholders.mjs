#!/usr/bin/env node
/**
 * Generates placeholder SVGs into public/placeholders. Each file carries the
 * name the stories reference; drop a real file with the same base name into
 * storyblok/assets and `pnpm storyblok:assets` uploads that one instead.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'placeholders');
mkdirSync(OUT, { recursive: true });

const PALETTES = [
	['#9a4e4e', '#e47979'],
	['#633333', '#9a4e4e'],
	['#bb5f5f', '#fff5f2'],
	['#757677', '#d5dbde'],
	['#e47979', '#fff5f2'],
];

function hash(s) {
	let h = 0;
	for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
	return h;
}

function svg(name, w, h, label, { icon = false } = {}) {
	const seed = hash(name);
	const [a, b] = PALETTES[seed % PALETTES.length];
	const circles = Array.from({ length: 3 }, (_, i) => {
		const cx = ((seed >> (i * 5)) % 100) / 100;
		const cy = ((seed >> (i * 7 + 3)) % 100) / 100;
		const r = Math.max(w, h) * (0.18 + ((seed >> (i * 3)) % 20) / 100);
		return `<circle cx="${(cx * w).toFixed(0)}" cy="${(cy * h).toFixed(0)}" r="${r.toFixed(0)}" fill="#fff" fill-opacity="0.12"/>`;
	}).join('');
	const fontSize = Math.round(Math.min(w, h) * (icon ? 0.3 : 0.06));
	const text = icon
		? `<text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, sans-serif" font-size="${fontSize}" fill="#fff">${label}</text>`
		: `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, sans-serif" font-size="${fontSize}" fill="#fff" fill-opacity="0.85">${label}</text>`;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>${circles}${text}
</svg>
`;
}

const files = [];
const add = (name, w, h, label, opts) => files.push([name, svg(name, w, h, label, opts)]);

for (const page of ['home', 'about', 'organisation', 'companies', 'sustainability', 'press']) add(`hero-${page}`, 1920, 1080, `Hero image · ${page}`);
for (const name of ['home-future', 'home-sustainability', 'about-mission', 'about-vision']) add(name, 1200, 1200, `Image · ${name}`);
for (const company of ['lekolar', 'heutink', 'baert', 'tts', 'eduviva-international', 'panduro', 'pulebo']) add(`company-${company}`, 800, 800, company);
for (let i = 1; i <= 13; i++) add(`person-${String(i).padStart(2, '0')}`, 600, 750, `Portrait ${i}`);
for (const icon of ['ownership', 'collaboration', 'joy', 'planet', 'society', 'people']) add(`icon-${icon}`, 160, 160, icon[0].toUpperCase(), { icon: true });
add('esg-model', 1600, 900, 'ESG model diagram');
for (let i = 1; i <= 4; i++) add(`press-${String(i).padStart(2, '0')}`, 1200, 750, `Press image ${i}`);

for (const [name, content] of files) writeFileSync(join(OUT, `${name}.svg`), content);
console.log(`wrote ${files.length} placeholders to public/placeholders`);
