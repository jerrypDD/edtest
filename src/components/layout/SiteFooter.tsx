import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { isExternalHref, linkHref, linkTarget } from '@/lib/link';
import type { NavLinkBlock, SiteSettings } from '@/lib/types';
import { siteName } from './SiteHeader';
import styles from './SiteFooter.module.css';

function FooterLink({ item, className }: { item: NavLinkBlock; className?: string }) {
	const href = linkHref(item.link);
	if (!href || !item.label) return null;
	const target = linkTarget(item.link);
	return isExternalHref(href) ? (
		<a href={href} target={target} rel={target ? 'noopener' : undefined} className={className}>
			{item.label}
		</a>
	) : (
		<Link href={href} target={target} className={className}>
			{item.label}
		</Link>
	);
}

function LinkedInIcon() {
	return (
		<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" fill="currentColor">
			<path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" />
		</svg>
	);
}

/** The clock is unstable during prerendering; the year is cached and refreshed daily. */
async function currentYear(): Promise<number> {
	'use cache';
	cacheLife('days');
	return new Date().getFullYear();
}

export default async function SiteFooter({ settings }: { settings: SiteSettings | null }) {
	const name = siteName(settings);
	const copyright = settings?.copyright || `© ${await currentYear()} ${name}`;
	const contactLines = (settings?.contact_lines ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
	return (
		<footer className={styles.footer}>
			<div className="container">
				<div className={styles.grid}>
					<div className={styles.brandCol}>
						{settings?.logo?.filename ? (
							// eslint-disable-next-line @next/next/no-img-element -- small svg logo
							<img src={settings.logo.filename} alt={name} className={styles.logo} />
						) : (
							<span className={styles.wordmark}>{name}</span>
						)}
						{settings?.social_links?.length ? (
							<div className={styles.social}>
								{settings.social_links.map((item) => {
									const href = linkHref(item.link);
									if (!href) return null;
									return (
										<a key={item._uid} href={href} target="_blank" rel="noopener" aria-label={item.label} className={styles.socialLink}>
											{item.icon === 'linkedin' ? <LinkedInIcon /> : item.label}
										</a>
									);
								})}
							</div>
						) : null}
					</div>
					{settings?.footer_columns?.map((column) => (
						<div key={column._uid} className={styles.col}>
							{column.heading ? <h2 className={styles.colHeading}>{column.heading}</h2> : null}
							{column.links?.map((item) => <FooterLink key={item._uid} item={item} className={styles.link} />)}
						</div>
					))}
					<div className={styles.col}>
						{settings?.email ? (
							<a href={`mailto:${settings.email}`} className={styles.link}>
								{settings.email}
							</a>
						) : null}
						{settings?.phone ? <span className={styles.link}>{settings.phone}</span> : null}
						{contactLines.length ? (
							<address className={styles.address}>
								{contactLines.map((line, i) => (
									<span key={i}>{line}</span>
								))}
							</address>
						) : null}
					</div>
				</div>
				<div className={styles.bottom}>
					<span className={styles.copyright}>{copyright}</span>
					<div className={styles.legal}>
						{settings?.legal_links?.map((item) => <FooterLink key={item._uid} item={item} className={styles.link} />)}
					</div>
				</div>
			</div>
		</footer>
	);
}
