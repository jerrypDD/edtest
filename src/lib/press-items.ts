/** The press release model the MFN feed is normalised to, and the pure operations on it (safe to use in the browser). */

export type PressLang = 'sv' | 'en';
/** `ir` is a regulatory announcement, `pr` an ordinary press release. */
export type PressType = 'ir' | 'pr';

export interface PressAttachment {
	name: string;
	url: string;
}

export interface PressItem {
	id: string;
	slug: string;
	title: string;
	/** ISO 8601 */
	date: string;
	lang: PressLang;
	type: PressType;
	tags: string[];
	summary: string;
	/** The release body; the preamble and attachment list the feed repeats inside it are removed. */
	html: string;
	attachments: PressAttachment[];
	/** The release on feed.mfn.se */
	sourceUrl: string;
}

export interface PressFilter {
	query?: string;
	lang?: string;
	year?: string;
	type?: string;
}

/** The parts of a feed item this site reads. */
export interface FeedItem {
	news_id: string;
	url: string;
	properties: { lang: PressLang; type: PressType; tags?: string[] };
	content: {
		title: string;
		slug: string;
		publish_date: string;
		preamble?: string;
		html: string;
		attachments?: { file_title?: string; url: string }[];
	};
}

const PREAMBLE_DIV = /<div class="mfn-preamble">[\s\S]*?<\/div>\s*/;
const ATTACHMENTS_DIV = /<div class="mfn-footer mfn-attachment[^"]*">[\s\S]*?<\/div>\s*/;

export function toPressItem(item: FeedItem): PressItem {
	const { content, properties } = item;
	return {
		id: item.news_id,
		slug: content.slug,
		title: content.title,
		date: content.publish_date,
		lang: properties.lang,
		type: properties.type,
		tags: properties.tags ?? [],
		summary: content.preamble ?? '',
		html: content.html.replace(PREAMBLE_DIV, '').replace(ATTACHMENTS_DIV, '').trim(),
		attachments: (content.attachments ?? []).map((a) => ({ name: a.file_title || a.url.split('/').pop() || a.url, url: a.url })),
		sourceUrl: item.url,
	};
}

export function pressYear(item: PressItem): string {
	return item.date.slice(0, 4);
}

/** Distinct years with a release, newest first. */
export function pressYears(items: PressItem[]): string[] {
	return [...new Set(items.map(pressYear))].sort((a, b) => b.localeCompare(a));
}

/** Empty filter values match everything; the query matches title and summary regardless of case. */
export function filterPressItems(items: PressItem[], { query = '', lang = '', year = '', type = '' }: PressFilter): PressItem[] {
	const needle = query.trim().toLocaleLowerCase();
	return items.filter(
		(item) =>
			(!needle || `${item.title}\n${item.summary}`.toLocaleLowerCase().includes(needle)) &&
			(!lang || item.lang === lang) &&
			(!year || pressYear(item) === year) &&
			(!type || item.type === type),
	);
}
