import type { Metadata } from 'next';
import { StoryblokPreview } from '@storyblok/react/rsc';
import type { Story } from '@storyblok/react';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader, { DEFAULT_SITE_NAME } from '@/components/layout/SiteHeader';
import { renderFooter, renderHeader } from '@/lib/actions';
import { fetchSettings } from '@/lib/content';
import { env } from '@/lib/env';
import { fontSans } from './fonts';
import './globals.css';

/** Header and footer need the settings story, so the layout blocks on it rather than streaming. */
export const instant = false;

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

/**
 * Starts the scroll reveal as soon as the HTML is parsed, long before the
 * bundle hydrates, so content never waits for JavaScript. The `data-js` flag
 * is what globals.css keys the hidden state on, so without JavaScript nothing
 * is hidden. Reveal.tsx takes over the same elements after hydration.
 */
const REVEAL_BOOTSTRAP = `(function(){var d=document.documentElement;d.setAttribute('data-js','');if(!('IntersectionObserver' in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.setAttribute('data-revealed','');io.unobserve(e.target)}})},{rootMargin:'0px 0px -5% 0px'});document.querySelectorAll('[data-reveal]').forEach(function(el){io.observe(el)})})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang="en" className={fontSans.variable}>
			<body>
				<Header />
				<main id="main">{children}</main>
				<Footer />
				<script dangerouslySetInnerHTML={{ __html: REVEAL_BOOTSTRAP }} />
			</body>
		</html>
	);
}
