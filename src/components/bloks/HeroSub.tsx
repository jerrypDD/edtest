import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import type { Overlay, SectionBlock } from '@/lib/types';
import styles from './Hero.module.css';

type Block = SectionBlock<{ heading?: string; image?: StoryblokAsset; overlay?: Overlay }>;

export default function HeroSub({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const imageSettings = { ...settings, name: settings.name === 'none' ? settings.name : ('scale' as const), duration: settings.duration * 2 };
	return (
		<section {...editable} data-hero className={`${styles.hero} ${styles.sub}`}>
			<Reveal settings={imageSettings} className={styles.media} aria-hidden="true">
				<Picture asset={block.image} priority sizes="100vw" className={styles.image} />
			</Reveal>
			<div className={styles.overlay} data-overlay={block.overlay || 'soft'} />
			<div className={`container ${styles.content} ${styles.subContent}`}>
				{block.heading ? (
					<Reveal as="h1" settings={settings} className={styles.subHeading}>
						{block.heading}
					</Reveal>
				) : null}
			</div>
		</section>
	);
}
