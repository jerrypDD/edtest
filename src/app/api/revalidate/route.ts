import { revalidateContent } from '@/lib/content';
import { env } from '@/lib/env';
import { isStoryblokWebhook } from '@/lib/webhook';

/** Storyblok "story published/unpublished" webhook: drops the cached published content. */
export async function POST(request: Request) {
	const body = await request.text();
	if (!isStoryblokWebhook(request, body, env.revalidateSecret)) {
		return Response.json({ error: 'Invalid or missing webhook secret' }, { status: 401 });
	}
	await revalidateContent();
	return Response.json({ revalidated: true });
}
