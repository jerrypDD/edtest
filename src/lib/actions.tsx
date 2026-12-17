'use server';

import type { LivePreviewStory } from '@storyblok/react';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader from '@/components/layout/SiteHeader';
import { env } from './env';
import { StoryblokBlock } from './storyblok';
import type { SiteSettings } from './types';

/**
 * Server Actions the Visual Editor calls with the live story on every change.
 * They are public endpoints, so they refuse to run outside draft rendering.
 */
function assertDraft() {
	if (env.version !== 'draft') throw new Error('Live editing is only available when STORYBLOK_VERSION=draft.');
}

export async function renderContent(story: LivePreviewStory) {
	assertDraft();
	return <StoryblokBlock block={story.content} />;
}

export async function renderHeader(story: LivePreviewStory) {
	assertDraft();
	return <SiteHeader settings={(story.content as SiteSettings | undefined) ?? null} />;
}

export async function renderFooter(story: LivePreviewStory) {
	assertDraft();
	return <SiteFooter settings={(story.content as SiteSettings | undefined) ?? null} />;
}
