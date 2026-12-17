import type { StoryblokBlockComponentProps, StoryblokRichTextDoc } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import { StoryblokBlock } from '@/lib/storyblok';
import type { Background, ButtonBlock, SectionBlock } from '@/lib/types';
import styles from './TextImage.module.css';

type Block = SectionBlock<{
	heading?: string;
	body?: StoryblokRichTextDoc;
	buttons?: ButtonBlock[];
	image?: StoryblokAsset;
	image_side?: 'right' | 'left';
	background?: Background;
}>;

export default function TextImage({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const tinted = block.background === 'tinted';
	return (
		<section {...editable} className={`section ${tinted ? 'section--tinted' : ''} ${styles.section}`}>
			<div className={`container ${styles.grid}`} data-side={block.image_side || 'right'}>
				<Reveal settings={settings} className={styles.text}>
					{block.heading ? <h2 className="heading-2">{block.heading}</h2> : null}
					<RichText document={block.body} className={styles.body} />
					{block.buttons?.length ? (
						<div className={styles.buttons}>
							{block.buttons.map((button) => (
								<StoryblokBlock key={button._uid} block={button} />
							))}
						</div>
					) : null}
				</Reveal>
				<Reveal settings={settings} index={1} className={styles.media}>
					<Picture asset={block.image} widths={[480, 768, 1000, 1400]} sizes="(max-width: 767px) 100vw, 50vw" className={styles.image} />
				</Reveal>
			</div>
		</section>
	);
}
