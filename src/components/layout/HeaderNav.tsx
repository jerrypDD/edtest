'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import styles from './SiteHeader.module.css';

export interface HeaderLink {
	label: string;
	href: string;
	target?: '_blank';
}

interface Props {
	siteName: string;
	logo?: string;
	logoInverted?: string;
	links: HeaderLink[];
}

const SCROLL_SOLID_AT = 24;

/** Reads the URL, so it streams in after the shell is prerendered. */
function NavLinks({ links, onNavigate }: { links: HeaderLink[]; onNavigate: () => void }) {
	const pathname = usePathname();
	return links.map((link) => (
		<Link
			key={link.href + link.label}
			href={link.href}
			target={link.target}
			className={styles.link}
			aria-current={pathname === link.href ? 'page' : undefined}
			onClick={onNavigate}
		>
			{link.label}
		</Link>
	));
}

function StaticNavLinks({ links, onNavigate }: { links: HeaderLink[]; onNavigate: () => void }) {
	return links.map((link) => (
		<Link key={link.href + link.label} href={link.href} target={link.target} className={styles.link} onClick={onNavigate}>
			{link.label}
		</Link>
	));
}

export default function HeaderNav({ siteName, logo, logoInverted, links }: Props) {
	const [scrolled, setScrolled] = useState(false);
	const [open, setOpen] = useState(false);

	useEffect(() => {
		const update = () => setScrolled(window.scrollY > SCROLL_SOLID_AT);
		update();
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	}, []);

	return (
		<header className={styles.header} data-scrolled={scrolled || undefined} data-open={open || undefined}>
			<div className={styles.bar}>
				<Link href="/" className={styles.brand} aria-label={siteName}>
					{logo ? (
						<>
							{/* eslint-disable-next-line @next/next/no-img-element -- small svg logos, no resizing */}
							<img src={logo} alt="" className={styles.logo} data-logo="default" />
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src={logoInverted ?? logo} alt="" className={styles.logo} data-logo="inverted" />
						</>
					) : (
						<span className={styles.wordmark}>{siteName}</span>
					)}
				</Link>
				<nav id="site-nav" className={styles.nav} aria-label="Main">
					<Suspense fallback={<StaticNavLinks links={links} onNavigate={() => setOpen(false)} />}>
						<NavLinks links={links} onNavigate={() => setOpen(false)} />
					</Suspense>
				</nav>
				<button
					type="button"
					className={styles.burger}
					aria-expanded={open}
					aria-controls="site-nav"
					aria-label={open ? 'Close menu' : 'Open menu'}
					onClick={() => setOpen((v) => !v)}
				>
					<span />
					<span />
					<span />
				</button>
			</div>
		</header>
	);
}
