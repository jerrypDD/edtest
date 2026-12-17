import Link from 'next/link';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { JobMeta } from '@/components/ui/JobMeta';
import { Picture } from '@/components/ui/Picture';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import { jobMeta } from '@/lib/jobs';
import { linkHref, linkTarget } from '@/lib/link';
import type { JobPositionContent } from '@/lib/types';
import styles from './JobPosition.module.css';

const DEFAULT_APPLY_LABEL = 'Apply now';

export default function JobPosition({ block, editable }: StoryblokBlockComponentProps<JobPositionContent>) {
	const settings = readAnimation(block);
	const apply = { href: linkHref(block.apply_link), target: linkTarget(block.apply_link), label: block.apply_label || DEFAULT_APPLY_LABEL };
	const backLink = (
		<Link href="/careers" className={styles.back}>
			← All open positions
		</Link>
	);
	return (
		<article {...editable}>
			<header className={`section section--tinted ${styles.band}`}>
				<div className="container container--narrow">
					<Reveal settings={settings} className={styles.header}>
						{backLink}
						<h1 className={styles.title}>{block.title}</h1>
						<JobMeta items={jobMeta(block)} />
						{block.summary ? <p className={styles.summary}>{block.summary}</p> : null}
						<Button {...apply} className={styles.applyButton} />
					</Reveal>
				</div>
			</header>
			<div className="section">
				<div className="container container--narrow">
					<Reveal settings={settings} index={1}>
						<Picture asset={block.image} widths={[768, 1200, 1600]} sizes="(max-width: 820px) 100vw, 780px" aspect={1.6} className={styles.image} />
						<RichText document={block.body} />
						<footer className={styles.footer}>
							<Button {...apply} />
							{backLink}
						</footer>
					</Reveal>
				</div>
			</div>
		</article>
	);
}
