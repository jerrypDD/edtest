import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StoryblokPreview } from '@storyblok/react/rsc';
import type { Story } from '@storyblok/react';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader, { DEFAULT_SITE_NAME } from '@/components/layout/SiteHeader';
import { renderFooter, renderHeader } from '@/lib/actions';
import { fetchSettings } from '@/lib/content';
import { env } from '@/lib/env';
import { fontSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
	metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
	title: { default: DEFAULT_SITE_NAME, template: `%s | ${DEFAULT_SITE_NAME}` },
};

async function Header() {
	const story = await fetchSettings();
	if (!story) return <SiteHeader settings={null} />;
	if (env.version === 'draft') return <StoryblokPreview story={story as unknown as Story} renderContent={renderHeader} />;
	return <SiteHeader settings={story.content} />;
}

async function Footer() {
	const story = await fetchSettings();
	if (!story) return <SiteFooter settings={null} />;
	if (env.version === 'draft') return <StoryblokPreview story={story as unknown as Story} renderContent={renderFooter} />;
	return <SiteFooter settings={story.content} />;
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang="en" className={fontSans.variable}>
			<body>
				<noscript>
					<style>{`[data-reveal]{opacity:1;transform:none}`}</style>
				</noscript>
				<Suspense fallback={<SiteHeader settings={null} />}>
					<Header />
				</Suspense>
				<main id="main">{children}</main>
				<Suspense fallback={null}>
					<Footer />
				</Suspense>
			</body>
		</html>
	);
}
