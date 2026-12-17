import { cacheLife, cacheTag, revalidateTag } from 'next/cache';
import { toPressItem, type FeedItem, type PressItem } from './press-items';

/** Eduviva Group AB's entity id at MFN; the `feed_id` field on a press_list block overrides it. */
export const DEFAULT_FEED_ID = '77f7278b-29eb-40ff-81c8-c554efe48e61';
/** Tag on the cached feed read; `revalidatePressFeed()` drops it. */
const FEED_TAG = 'mfn';
const FEED_HOST = 'https://feed.mfn.se';

interface FeedResponse {
	items: FeedItem[];
}

function feedUrl(feedId: string): string {
	const params = new URLSearchParams({ '.author.entity_id': feedId, limit: '100', offset: '0' });
	// Repeated key: cached attachment urls and a summary cut at 250 characters.
	params.append('mutate', 'cached-attachments');
	params.append('mutate', 'add-summary-cut-250');
	return `${FEED_HOST}/compat/feed/all/a.json?${params}`;
}

/**
 * Every release of the feed, newest first. The feed sends `Cache-Control:
 * no-store`, so this is the only cache in front of it: a minute, dropped by
 * the publish webhook along with the Storyblok content.
 */
export async function fetchPressItems(feedId: string): Promise<PressItem[]> {
	'use cache';
	cacheLife('minutes');
	cacheTag(FEED_TAG);
	const res = await fetch(feedUrl(feedId));
	if (!res.ok) throw new Error(`MFN feed ${feedId} → ${res.status}`);
	const { items } = (await res.json()) as FeedResponse;
	return items.map(toPressItem).sort((a, b) => b.date.localeCompare(a.date));
}

export async function findPressItem(feedId: string, slug: string): Promise<PressItem | null> {
	return (await fetchPressItems(feedId)).find((item) => item.slug === slug) ?? null;
}

export function revalidatePressFeed(): void {
	revalidateTag(FEED_TAG, { expire: 0 });
}
