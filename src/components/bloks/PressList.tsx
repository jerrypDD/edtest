import Link from 'next/link';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { readAnimation } from '@/lib/animation';
import { fetchPressReleases } from '@/lib/content';
import { formatDate } from '@/lib/date';
import { isExternalHref, linkHref, linkTarget, type StoryblokLink } from '@/lib/link';
import type { SectionBlock } from '@/lib/types';
import styles from './PressList.module.css';

type Block = SectionBlock<{
	heading?: string;
	intro?: string;
	limit?: string | number;
	subscribe_label?: string;
	subscribe_link?: StoryblokLink;
}>;

const DEFAULT_LIMIT = 10;

/**
 * Lists the press_release stories in the "press" folder. The real feed will
 * come from an external press API later; this block is where it plugs in.
 */
export default async function PressList({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const limit = Number(block.limit) > 0 ? Number(block.limit) : DEFAULT_LIMIT;
	const releases = await fetchPressReleases(limit);
	const subscribeHref = linkHref(block.subscribe_link);
	const subscribeTarget = linkTarget(block.subscribe_link);
	return (
		<section {...editable} className="section">
			<div className="container container--narrow">
				{block.heading || block.intro || (subscribeHref && block.subscribe_label) ? (
					<Reveal settings={settings} className={styles.header}>
						{block.heading ? <h2 className="heading-2">{block.heading}</h2> : null}
						{block.intro ? <p className={styles.intro}>{block.intro}</p> : null}
						{subscribeHref && block.subscribe_label ? (
							isExternalHref(subscribeHref) ? (
								<a href={subscribeHref} target={subscribeTarget} rel={subscribeTarget ? 'noopener' : undefined} className={styles.subscribe}>
									{block.subscribe_label}
								</a>
							) : (
								<Link href={subscribeHref} className={styles.subscribe}>
									{block.subscribe_label}
								</Link>
							)
						) : null}
					</Reveal>
				) : null}
				<ol className={styles.list}>
					{releases.map((release, index) => (
						<Reveal key={release.uuid} as="li" settings={settings} index={index + 1} className={styles.item}>
							<time dateTime={release.content.date} className={styles.date}>
								{formatDate(release.content.date)}
							</time>
							<h3 className={styles.title}>
								<Link href={`/${release.full_slug}`}>{release.content.title || release.name}</Link>
							</h3>
							{release.content.summary ? <p className={styles.summary}>{release.content.summary}</p> : null}
						</Reveal>
					))}
				</ol>
				{releases.length === 0 ? <p className={styles.empty}>No press releases yet.</p> : null}
			</div>
		</section>
	);
}
