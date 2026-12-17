import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import type { Background, SectionBlock } from '@/lib/types';
import styles from './CardGrid.module.css';

interface IconCard {
	_uid: string;
	icon?: StoryblokAsset;
	heading?: string;
	text?: string;
}

type Block = SectionBlock<{ heading?: string; intro?: string; cards?: IconCard[]; background?: Background }>;

export default function CardGrid({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const tinted = block.background !== 'plain';
	return (
		<section {...editable} className={`section ${tinted ? 'section--tinted' : ''}`}>
			<div className="container">
				{block.heading || block.intro ? (
					<Reveal settings={settings} className={styles.header}>
						{block.heading ? <h2 className="heading-2">{block.heading}</h2> : null}
						{block.intro ? <p className={styles.intro}>{block.intro}</p> : null}
					</Reveal>
				) : null}
				<div className={styles.grid}>
					{block.cards?.map((card, index) => (
						<Reveal key={card._uid} as="article" settings={settings} index={index + 1} className={styles.card}>
							<Picture asset={card.icon} widths={[160]} sizes="80px" className={styles.icon} />
							{card.heading ? <h3 className={styles.cardHeading}>{card.heading}</h3> : null}
							{card.text ? <p className={styles.cardText}>{card.text}</p> : null}
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
