import type { StoryblokBlockData, StoryblokRichTextDoc } from '@storyblok/react';
import type { AnimationFields } from './animation';
import type { StoryblokAsset } from './image';
import type { StoryblokLink } from './link';

export interface Story<C = StoryblokBlockData> {
	id: number;
	uuid: string;
	name: string;
	slug: string;
	full_slug: string;
	content: C;
	published_at: string | null;
	first_published_at: string | null;
	created_at: string;
}

export type Background = 'plain' | 'tinted';
export type Overlay = 'none' | 'soft' | 'strong';

export interface ButtonBlock extends StoryblokBlockData {
	label?: string;
	link?: StoryblokLink;
	variant?: 'primary' | 'secondary';
}

export interface NavLinkBlock extends StoryblokBlockData {
	label?: string;
	link?: StoryblokLink;
	icon?: 'none' | 'linkedin';
}

export interface FooterColumnBlock extends StoryblokBlockData {
	heading?: string;
	links?: NavLinkBlock[];
}

export interface SiteSettings extends StoryblokBlockData {
	site_name?: string;
	logo?: StoryblokAsset;
	logo_inverted?: StoryblokAsset;
	nav_links?: NavLinkBlock[];
	footer_columns?: FooterColumnBlock[];
	contact_lines?: string;
	email?: string;
	phone?: string;
	social_links?: NavLinkBlock[];
	legal_links?: NavLinkBlock[];
	copyright?: string;
}

export interface PageContent extends StoryblokBlockData {
	seo_title?: string;
	seo_description?: string;
	og_image?: StoryblokAsset;
	body?: StoryblokBlockData[];
}

export type EmploymentType = 'full-time' | 'part-time' | 'temporary' | 'internship';

export interface JobPositionContent extends StoryblokBlockData, AnimationFields {
	title?: string;
	department?: string;
	location?: string;
	employment_type?: EmploymentType;
	/** Storyblok datetime, "YYYY-MM-DD HH:mm". */
	deadline?: string;
	summary?: string;
	body?: StoryblokRichTextDoc;
	apply_link?: StoryblokLink;
	apply_label?: string;
	image?: StoryblokAsset;
	seo_description?: string;
}

export type SectionBlock<T extends object> = StoryblokBlockData & AnimationFields & T;

export type PressListBlock = SectionBlock<{
	heading?: string;
	intro?: string;
	/** MFN entity id of the feed; empty means the site default. */
	feed_id?: string;
	show_search?: boolean;
	show_filters?: boolean;
	page_size?: string | number;
	subscribe_label?: string;
	subscribe_link?: StoryblokLink;
}>;
