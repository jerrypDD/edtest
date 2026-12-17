import { describe, expect, it } from 'vitest';
import { filterPressItems, pressYears, toPressItem, type FeedItem, type PressItem } from '../src/lib/press-items';

function item(overrides: Partial<PressItem>): PressItem {
	return {
		id: overrides.slug ?? 'id',
		slug: 'slug',
		title: 'Title',
		date: '2026-01-01T08:00:00Z',
		lang: 'en',
		type: 'ir',
		tags: [],
		summary: '',
		html: '',
		attachments: [],
		sourceUrl: '',
		...overrides,
	};
}

const items = [
	item({ slug: 'tts-en', title: 'Eduviva Group acquires TTS', date: '2026-09-29T15:45:00Z', lang: 'en', type: 'ir' }),
	item({ slug: 'tts-sv', title: 'Eduviva Group förvärvar TTS', date: '2026-09-29T15:45:00Z', lang: 'sv', type: 'ir' }),
	item({ slug: 'climate', title: 'Next step in sustainability', summary: 'Lekolar conducts a climate analysis', date: '2021-10-26T06:30:00Z', lang: 'en', type: 'pr' }),
];

describe('filterPressItems', () => {
	it('returns everything for an empty filter', () => {
		expect(filterPressItems(items, {})).toEqual(items);
		expect(filterPressItems(items, { query: '  ', lang: '', year: '', type: '' })).toEqual(items);
	});

	it('matches the query against title and summary regardless of case', () => {
		expect(filterPressItems(items, { query: 'tts' }).map((i) => i.slug)).toEqual(['tts-en', 'tts-sv']);
		expect(filterPressItems(items, { query: 'CLIMATE' }).map((i) => i.slug)).toEqual(['climate']);
		expect(filterPressItems(items, { query: 'nothing here' })).toEqual([]);
	});

	it('filters on language, year and type exactly', () => {
		expect(filterPressItems(items, { lang: 'sv' }).map((i) => i.slug)).toEqual(['tts-sv']);
		expect(filterPressItems(items, { year: '2021' }).map((i) => i.slug)).toEqual(['climate']);
		expect(filterPressItems(items, { year: '202' })).toEqual([]);
		expect(filterPressItems(items, { type: 'pr' }).map((i) => i.slug)).toEqual(['climate']);
	});

	it('combines the criteria', () => {
		expect(filterPressItems(items, { query: 'tts', lang: 'en', year: '2026', type: 'ir' }).map((i) => i.slug)).toEqual(['tts-en']);
		expect(filterPressItems(items, { query: 'tts', type: 'pr' })).toEqual([]);
	});
});

describe('pressYears', () => {
	it('lists each year once, newest first', () => {
		expect(pressYears(items)).toEqual(['2026', '2021']);
		expect(pressYears([])).toEqual([]);
	});
});

describe('toPressItem', () => {
	const raw: FeedItem = {
		news_id: 'n1',
		url: 'https://feed.mfn.se/item.html',
		properties: { lang: 'sv', type: 'pr' },
		content: {
			title: 'Rubrik',
			slug: 'rubrik',
			publish_date: '2026-06-04T07:25:00Z',
			preamble: 'Ingress...',
			html: '<div class="mfn-preamble"><p><strong>Ingress</strong></p></div>\n<div class="mfn-body"><p>Text</p></div>\n<div class="mfn-footer mfn-attachment mfn-attachment-general"><p><a href="x.pdf">x</a></p></div>',
			attachments: [{ file_title: 'Release', url: 'https://storage.mfn.se/a/release.pdf' }, { url: 'https://storage.mfn.se/b/photo.jpg' }],
		},
	};

	it('normalises the feed item', () => {
		expect(toPressItem(raw)).toEqual({
			id: 'n1',
			slug: 'rubrik',
			title: 'Rubrik',
			date: '2026-06-04T07:25:00Z',
			lang: 'sv',
			type: 'pr',
			tags: [],
			summary: 'Ingress...',
			html: '<div class="mfn-body"><p>Text</p></div>',
			attachments: [
				{ name: 'Release', url: 'https://storage.mfn.se/a/release.pdf' },
				{ name: 'photo.jpg', url: 'https://storage.mfn.se/b/photo.jpg' },
			],
			sourceUrl: 'https://feed.mfn.se/item.html',
		});
	});
});
