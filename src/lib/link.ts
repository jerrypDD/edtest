/**
 * Storyblok multilink field as delivered by the Content API. For
 * `linktype: 'story'` the API leaves `url` empty and puts the target's
 * full slug in `cached_url`; with `resolve_links` it also attaches `story`.
 */
export interface StoryblokLink {
	linktype?: 'story' | 'url' | 'email' | 'asset';
	url?: string;
	cached_url?: string;
	email?: string;
	target?: string;
	anchor?: string;
	story?: { full_slug?: string; url?: string };
}

export function linkHref(link: StoryblokLink | undefined | null): string | undefined {
	if (!link) return undefined;
	if (link.linktype === 'story') {
		const slug = link.story?.full_slug ?? link.cached_url ?? '';
		if (!slug) return undefined;
		const path = `/${slug === 'home' ? '' : slug}`.replace(/\/+$/, '') || '/';
		return link.anchor ? `${path}#${link.anchor}` : path;
	}
	if (link.linktype === 'email') return link.email ? `mailto:${link.email}` : undefined;
	return link.url || link.cached_url || undefined;
}

export function linkTarget(link: StoryblokLink | undefined | null): '_blank' | undefined {
	return link?.target === '_blank' ? '_blank' : undefined;
}

export function isExternalHref(href: string): boolean {
	return /^(https?:|mailto:|tel:)/.test(href);
}
