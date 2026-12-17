import type { StoryblokBlockComponentProps, StoryblokRichTextDoc } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { RichText } from '@/components/ui/RichText';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import { StoryblokBlock } from '@/lib/storyblok';
import type { ButtonBlock, SectionBlock } from '@/lib/types';
import styles from './CompanyList.module.css';

interface Company {
	_uid: string;
	name?: string;
	logo?: StoryblokAsset;
	body?: StoryblokRichTextDoc;
	buttons?: ButtonBlock[];
}

type Block = SectionBlock<{ companies?: Company[] }>;

export default function CompanyList({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	return (
		<section {...editable} className={`section ${styles.section}`}>
			<div className="container">
				<div className={styles.list}>
					{block.companies?.map((company, index) => (
						<Reveal key={company._uid} as="article" settings={settings} index={index} className={styles.row}>
							<div className={styles.logo}>
								<Picture asset={company.logo} widths={[200, 400]} sizes="200px" aspect={1} className={styles.logoImage} />
							</div>
							<div className={styles.body}>
								{company.name ? <h2 className={styles.name}>{company.name}</h2> : null}
								<RichText document={company.body} />
								{company.buttons?.length ? (
									<div className={styles.buttons}>
										{company.buttons.map((button) => (
											<StoryblokBlock key={button._uid} block={button} />
										))}
									</div>
								) : null}
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
