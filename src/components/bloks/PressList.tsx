import Link from 'next/link';
import { Suspense } from 'react';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { readAnimation } from '@/lib/animation';
import { isExternalHref, linkHref, linkTarget } from '@/lib/link';
import { fetchPressItems } from '@/lib/mfn';
import { feedIdOf } from '@/lib/press';
import type { PressListBlock } from '@/lib/types';
import PressFeed, { PressItems } from './PressFeed';
import styles from './PressList.module.css';

const DEFAULT_PAGE_SIZE = 10;

/** Storyblok number fields arrive as strings, and as "" when untouched. */
function pageSizeOf(block: PressListBlock): number {
	const size = Number(block.page_size);
	return Number.isInteger(size) && size > 0 ? size : DEFAULT_PAGE_SIZE;
}

/** Lists the MFN press feed. The whole feed is loaded here; PressFeed filters and pages it in the browser. */
export default async function PressList({ block, editable }: StoryblokBlockComponentProps<PressListBlock>) {
	const settings = readAnimation(block);
	const pageSize = pageSizeOf(block);
	const items = await fetchPressItems(feedIdOf(block));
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
				{/* useSearchParams needs a Suspense boundary; the unfiltered first page stands in while it resolves. */}
				<Suspense fallback={<PressItems items={items.slice(0, pageSize)} settings={settings} pageSize={pageSize} />}>
					<PressFeed items={items} settings={settings} pageSize={pageSize} showSearch={block.show_search !== false} showFilters={block.show_filters !== false} />
				</Suspense>
			</div>
		</section>
	);
}
