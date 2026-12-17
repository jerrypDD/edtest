import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { StoryblokPreview } from '@storyblok/react/rsc';
import type { Story } from '@storyblok/react';
import { DEFAULT_SITE_NAME } from '@/components/layout/SiteHeader';
import { renderContent } from '@/lib/actions';
import { fetchSettings, fetchStory } from '@/lib/content';
import { env } from '@/lib/env';
import { imageSrc } from '@/lib/image';
import { ROUTABLE_CONTENT_TYPES, StoryblokBlock } from '@/lib/storyblok';
import type { PageContent, PressReleaseContent } from '@/lib/types';

type Props = { params: Promise<{ slug?: string[] }> };

function slugFrom(parts: string[] | undefined): string {
	return (parts ?? []).join('/') || 'home';
}

async function loadRoutableStory(parts: string[] | undefined) {
	const story = await fetchStory<PageContent | PressReleaseContent>(slugFrom(parts));
	if (!story || !ROUTABLE_CONTENT_TYPES.has(story.content.component)) return null;
	return story;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const [story, settings] = await Promise.all([loadRoutableStory(slug), fetchSettings()]);
	if (!story) return { title: 'Page not found' };
	const siteName = settings?.content.site_name || DEFAULT_SITE_NAME;
	const content = story.content;
	const isPress = content.component === 'press_release';
	const title = (isPress ? (content as PressReleaseContent).title : (content as PageContent).seo_title) || story.name;
	const description = isPress ? (content as PressReleaseContent).seo_description || (content as PressReleaseContent).summary : (content as PageContent).seo_description;
	const image = isPress ? (content as PressReleaseContent).image : (content as PageContent).og_image;
	const ogImage = imageSrc(image, 1200, 630);
	return {
		title: slugFrom(slug) === 'home' ? { absolute: `${siteName} | ${title}` } : title,
		description,
		openGraph: { title, description, siteName, images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined },
	};
}

/** Awaits the story inside Suspense so the shell prerenders and the content streams in. */
async function StoryContent({ params }: Props) {
	const { slug } = await params;
	const story = await loadRoutableStory(slug);
	if (!story) notFound();
	if (env.version === 'draft') {
		return <StoryblokPreview story={story as unknown as Story} renderContent={renderContent} bridgeOptions={{ resolveLinks: 'url' }} />;
	}
	return <StoryblokBlock block={story.content} />;
}

export default function Page({ params }: Props) {
	return (
		<Suspense fallback={<div className="section" aria-busy="true" />}>
			<StoryContent params={params} />
		</Suspense>
	);
}
