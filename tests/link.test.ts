import { describe, expect, it } from 'vitest';
import { isExternalHref, linkHref, linkTarget } from '../src/lib/link';

describe('linkHref', () => {
	it('uses cached_url for story links, since the API leaves url empty', () => {
		expect(linkHref({ linktype: 'story', url: '', cached_url: 'festival' })).toBe('/festival');
	});

	it('prefers the resolved story slug over cached_url', () => {
		expect(linkHref({ linktype: 'story', cached_url: 'old', story: { full_slug: 'new/page' } })).toBe('/new/page');
	});

	it('maps the home story to /', () => {
		expect(linkHref({ linktype: 'story', cached_url: 'home' })).toBe('/');
	});

	it('strips a trailing slash from folder start pages', () => {
		expect(linkHref({ linktype: 'story', cached_url: 'press/' })).toBe('/press');
	});

	it('appends an anchor', () => {
		expect(linkHref({ linktype: 'story', cached_url: 'about-us', anchor: 'values' })).toBe('/about-us#values');
	});

	it('returns undefined for a story link without a target', () => {
		expect(linkHref({ linktype: 'story', cached_url: '' })).toBeUndefined();
	});

	it('passes external urls through', () => {
		expect(linkHref({ linktype: 'url', url: 'https://example.com', cached_url: 'https://example.com' })).toBe('https://example.com');
	});

	it('builds mailto links', () => {
		expect(linkHref({ linktype: 'email', email: 'hello@example.com' })).toBe('mailto:hello@example.com');
	});

	it('handles missing links', () => {
		expect(linkHref(undefined)).toBeUndefined();
		expect(linkHref(null)).toBeUndefined();
	});
});

describe('linkTarget', () => {
	it('only returns _blank', () => {
		expect(linkTarget({ linktype: 'url', url: 'x', target: '_blank' })).toBe('_blank');
		expect(linkTarget({ linktype: 'url', url: 'x', target: '_self' })).toBeUndefined();
		expect(linkTarget(undefined)).toBeUndefined();
	});
});

describe('isExternalHref', () => {
	it('detects protocols', () => {
		expect(isExternalHref('https://a.b')).toBe(true);
		expect(isExternalHref('mailto:a@b')).toBe(true);
		expect(isExternalHref('/about-us')).toBe(false);
	});
});
