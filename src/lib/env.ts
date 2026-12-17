export type ContentVersion = 'draft' | 'published';
export type ContentSource = 'api' | 'local';
export type Region = 'eu' | 'us' | 'ap' | 'ca' | 'cn';

const REGIONS: readonly Region[] = ['eu', 'us', 'ap', 'ca', 'cn'];

function readRegion(value: string | undefined): Region {
	if (!value) return 'eu';
	if ((REGIONS as readonly string[]).includes(value)) return value as Region;
	throw new Error(`STORYBLOK_REGION must be one of ${REGIONS.join(', ')}, got "${value}"`);
}

/**
 * STORYBLOK_CONTENT_SOURCE=local renders the seed stories in storyblok/stories
 * instead of calling the API, so the site runs without a token.
 */
export const env = {
	accessToken: process.env.STORYBLOK_ACCESS_TOKEN ?? '',
	region: readRegion(process.env.STORYBLOK_REGION),
	version: (process.env.STORYBLOK_VERSION === 'published' ? 'published' : 'draft') as ContentVersion,
	source: (process.env.STORYBLOK_CONTENT_SOURCE === 'local' ? 'local' : 'api') as ContentSource,
	/** Shared with the Storyblok webhook that calls /api/revalidate after a publish. */
	revalidateSecret: process.env.STORYBLOK_REVALIDATE_SECRET ?? '',
};
