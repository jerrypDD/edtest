import { fetchStory } from './content';
import { DEFAULT_FEED_ID } from './mfn';
import type { PageContent, PressListBlock } from './types';

/** The folder whose start page carries the press_list block and whose children are the releases. */
export const PRESS_SLUG = 'press';

export function feedIdOf(block: PressListBlock | undefined): string {
	return block?.feed_id?.trim() || DEFAULT_FEED_ID;
}

/** The feed configured on the press start page, so release pages read the same feed as the list. */
export async function sitePressFeedId(): Promise<string> {
	const story = await fetchStory<PageContent>(PRESS_SLUG);
	const block = story?.content.body?.find((b): b is PressListBlock => b.component === 'press_list');
	return feedIdOf(block);
}

/** `press/<slug>` → `<slug>`; anything else is not a release url. */
export function pressReleaseSlug(parts: string[]): string | null {
	return parts.length === 2 && parts[0] === PRESS_SLUG && parts[1] ? parts[1] : null;
}
