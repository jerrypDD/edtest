import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Storyblok signs a webhook body with the secret set on the webhook
 * (`webhook-signature`, HMAC-SHA1 hex). A `secret` query parameter is accepted
 * too, for calling the endpoint by hand.
 */
export function isStoryblokWebhook(request: Request, body: string, secret: string): boolean {
	if (!secret) return false;
	const signature = request.headers.get('webhook-signature');
	if (signature) return equalSecrets(signature, createHmac('sha1', secret).update(body).digest('hex'));
	const given = new URL(request.url).searchParams.get('secret');
	return given !== null && equalSecrets(given, secret);
}

function equalSecrets(a: string, b: string): boolean {
	const left = Buffer.from(a);
	const right = Buffer.from(b);
	return left.length === right.length && timingSafeEqual(left, right);
}
