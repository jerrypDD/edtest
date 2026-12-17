import type { StoryblokBlockComponentProps, StoryblokRichTextDoc } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import type { Background, SectionBlock } from '@/lib/types';
import TeamMember from './TeamMember';
import styles from './TeamSection.module.css';

interface Person {
	_uid: string;
	photo?: StoryblokAsset;
	name?: string;
	role?: string;
	bio?: StoryblokRichTextDoc;
}

type Block = SectionBlock<{ heading?: string; members?: Person[]; background?: Background }>;

export default function TeamSection({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const tinted = block.background === 'tinted';
	return (
		<section {...editable} className={`section ${tinted ? 'section--tinted' : ''}`}>
			<div className="container">
				{block.heading ? (
					<Reveal as="h2" settings={settings} className={`heading-3 ${styles.heading}`}>
						{block.heading}
					</Reveal>
				) : null}
				<div className={styles.grid}>
					{block.members?.map((person, index) => (
						<Reveal key={person._uid} as="article" settings={settings} index={index + 1} className={styles.member}>
							<TeamMember
								name={person.name ?? ''}
								role={person.role}
								photo={<Picture asset={person.photo} widths={[300, 600]} sizes="(max-width: 767px) 50vw, 280px" aspect={0.8} className={styles.image} />}
								bio={<RichText document={person.bio} className={styles.bio} />}
							/>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
