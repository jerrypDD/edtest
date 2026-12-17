import type { StoryblokBlockComponentProps, StoryblokRichTextDoc } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import type { Background, SectionBlock } from '@/lib/types';
import styles from './RichTextSection.module.css';

type Block = SectionBlock<{
	heading?: string;
	body?: StoryblokRichTextDoc;
	columns?: 'one' | 'two';
	max_width?: 'narrow' | 'wide';
	background?: Background;
}>;

export default function RichTextSection({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const tinted = block.background === 'tinted';
	const narrow = block.max_width !== 'wide';
	return (
		<section {...editable} className={`section ${tinted ? 'section--tinted' : ''}`}>
			<div className={`container ${narrow ? 'container--narrow' : ''}`}>
				<Reveal settings={readAnimation(block)}>
					{block.heading ? <h1 className={`heading-2 ${styles.heading}`}>{block.heading}</h1> : null}
					<RichText document={block.body} className={styles.body} data-columns={block.columns || 'one'} />
				</Reveal>
			</div>
		</section>
	);
}
