import { linkHref, linkTarget } from '@/lib/link';
import type { SiteSettings } from '@/lib/types';
import HeaderNav, { type HeaderLink } from './HeaderNav';

export const DEFAULT_SITE_NAME = 'Eduviva Group';

export function siteName(settings: SiteSettings | null): string {
	return settings?.site_name || DEFAULT_SITE_NAME;
}

export default function SiteHeader({ settings }: { settings: SiteSettings | null }) {
	const links: HeaderLink[] = (settings?.nav_links ?? [])
		.map((item) => ({ label: item.label ?? '', href: linkHref(item.link) ?? '', target: linkTarget(item.link) }))
		.filter((l) => l.label && l.href);
	return (
		<HeaderNav
			siteName={siteName(settings)}
			logo={settings?.logo?.filename || undefined}
			logoInverted={settings?.logo_inverted?.filename || undefined}
			links={links}
		/>
	);
}
