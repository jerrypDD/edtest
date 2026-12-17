import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StoryblokPreview } from '@storyblok/react/rsc';
import type { Story } from '@storyblok/react';
import PressArticle from '@/components/bloks/PressArticle';
import { DEFAULT_SITE_NAME } from '@/components/layout/SiteHeader';
import { renderContent } from '@/lib/actions';
import { fetchSettings, fetchStory } from '@/lib/content';
import { env } from '@/lib/env';
import { imageSrc } from '@/lib/image';
import { findPressItem } from '@/lib/mfn';
import { pressReleaseSlug, sitePressFeedId } from '@/lib/press';
import type { PressItem } from '@/lib/press-items';
import { ROUTABLE_CONTENT_TYPES, StoryblokBlock } from '@/lib/storyblok';
import type { JobPositionContent, PageContent } from '@/lib/types';

type Props = { params: Promise<{ slug?: string[] }> };

function slugFrom(parts: string[] | undefined): string {
	return (parts ?? []).join('/') || 'home';
}

async function loadRoutableStory(parts: string[] | undefined) {
	const story = await fetchStory<PageContent | JobPositionContent>(slugFrom(parts));
	if (!story || !ROUTABLE_CONTENT_TYPES.has(story.content.component)) return null;
	return story;
}

/** A press release url (`press/<slug>`) is served from the MFN feed when no story claims it. */
async function loadPressItem(parts: string[] | undefined): Promise<PressItem | null> {
	const slug = pressReleaseSlug(parts ?? []);
	if (!slug) return null;
	return findPressItem(await sitePressFeedId(), slug);
}

async function loadRoute(parts: string[] | undefined) {
	const story = await loadRoutableStory(parts);
	if (story) return { story, item: null };
	return { story: null, item: await loadPressItem(parts) };
}

/** Pages carry SEO fields; a job position derives them from its content. */
function seoOf(content: PageContent | JobPositionContent) {
	if (content.component === 'page') {
		const page = content as PageContent;
		return { title: page.seo_title, description: page.seo_description, image: page.og_image };
	}
	const job = content as JobPositionContent;
	return { title: job.title, description: job.seo_description || job.summary, image: job.image };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const [{ story, item }, settings] = await Promise.all([loadRoute(slug), fetchSettings()]);
	const siteName = settings?.content.site_name || DEFAULT_SITE_NAME;
	if (item) {
		return {
			title: item.title,
			description: item.summary,
			openGraph: { title: item.title, description: item.summary, siteName, type: 'article', publishedTime: item.date },
		};
	}
	if (!story) return { title: 'Page not found' };
	const seo = seoOf(story.content);
	const title = seo.title || story.name;
	const description = seo.description;
	const ogImage = imageSrc(seo.image, 1200, 630);
	return {
		title: slugFrom(slug) === 'home' ? { absolute: `${siteName} | ${title}` } : title,
		description,
		openGraph: { title, description, siteName, images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined },
	};
}

/**
 * The route blocks until the story is loaded instead of streaming it into a
 * prerendered shell, so the page arrives complete and nothing shifts.
 */
export const instant = false;

export default async function Page({ params }: Props) {
	const { slug } = await params;
	const { story, item } = await loadRoute(slug);
	if (item) return <PressArticle item={item} />;
	if (!story) notFound();
	if (env.version === 'draft') {
		return <StoryblokPreview story={story as unknown as Story} renderContent={renderContent} bridgeOptions={{ resolveLinks: 'url' }} />;
	}
	return <StoryblokBlock block={story.content} />;
}
