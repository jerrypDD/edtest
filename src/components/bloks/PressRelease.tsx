import Link from 'next/link';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import { formatDate } from '@/lib/date';
import type { PressReleaseContent } from '@/lib/types';
import styles from './PressRelease.module.css';

export default function PressRelease({ block, editable }: StoryblokBlockComponentProps<PressReleaseContent>) {
	const settings = readAnimation(block);
	return (
		<article {...editable} className={`section ${styles.article}`}>
			<div className="container container--narrow">
				<Reveal settings={settings} className={styles.header}>
					<Link href="/press" className={styles.back}>
						← All press releases
					</Link>
					{block.date ? (
						<time dateTime={block.date} className={styles.date}>
							{formatDate(block.date)}
						</time>
					) : null}
					<h1 className={styles.title}>{block.title}</h1>
					{block.summary ? <p className={styles.summary}>{block.summary}</p> : null}
				</Reveal>
				<Reveal settings={settings} index={1}>
					<Picture asset={block.image} widths={[768, 1200, 1600]} sizes="(max-width: 820px) 100vw, 780px" aspect={1.6} className={styles.image} />
					<RichText document={block.body} />
				</Reveal>
			</div>
		</article>
	);
}
