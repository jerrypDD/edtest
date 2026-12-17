import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { readAnimation } from '@/lib/animation';
import type { SectionBlock } from '@/lib/types';
import styles from './IntroText.module.css';

type Block = SectionBlock<{ text?: string; align?: 'center' | 'left' }>;

export default function IntroText({ block, editable }: StoryblokBlockComponentProps<Block>) {
	if (!block.text) return null;
	return (
		<section {...editable} className="section section--large">
			<div className="container container--narrow">
				<Reveal as="p" settings={readAnimation(block)} className={styles.text} data-align={block.align || 'center'}>
					{block.text}
				</Reveal>
			</div>
		</section>
	);
}
