import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { isStoryblokWebhook } from '../src/lib/webhook';

const SECRET = 'top-secret';
const BODY = '{"action":"published","story_id":1}';

function post(url: string, headers: Record<string, string> = {}) {
	return new Request(url, { method: 'POST', headers, body: BODY });
}

describe('isStoryblokWebhook', () => {
	it('accepts a body signed with the secret', () => {
		const signature = createHmac('sha1', SECRET).update(BODY).digest('hex');
		expect(isStoryblokWebhook(post('http://x/api/revalidate', { 'webhook-signature': signature }), BODY, SECRET)).toBe(true);
	});

	it('rejects a signature made with another secret', () => {
		const signature = createHmac('sha1', 'other').update(BODY).digest('hex');
		expect(isStoryblokWebhook(post('http://x/api/revalidate', { 'webhook-signature': signature }), BODY, SECRET)).toBe(false);
	});

	it('accepts the secret as a query parameter', () => {
		expect(isStoryblokWebhook(post(`http://x/api/revalidate?secret=${SECRET}`), BODY, SECRET)).toBe(true);
		expect(isStoryblokWebhook(post('http://x/api/revalidate?secret=wrong'), BODY, SECRET)).toBe(false);
	});

	it('rejects everything when no secret is configured', () => {
		expect(isStoryblokWebhook(post('http://x/api/revalidate?secret='), BODY, '')).toBe(false);
	});
});
