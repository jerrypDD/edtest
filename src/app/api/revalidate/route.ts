import { revalidateContent } from '@/lib/content';
import { env } from '@/lib/env';
import { revalidatePressFeed } from '@/lib/mfn';
import { isStoryblokWebhook } from '@/lib/webhook';

/** Storyblok "story published/unpublished" webhook: drops the cached published content and the press feed. */
export async function POST(request: Request) {
	const body = await request.text();
	if (!isStoryblokWebhook(request, body, env.revalidateSecret)) {
		return Response.json({ error: 'Invalid or missing webhook secret' }, { status: 401 });
	}
	await revalidateContent();
	revalidatePressFeed();
	return Response.json({ revalidated: true });
}
