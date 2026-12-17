import Link from 'next/link';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { Picture } from '@/components/ui/Picture';
import { readAnimation } from '@/lib/animation';
import type { StoryblokAsset } from '@/lib/image';
import { isExternalHref, linkHref, linkTarget, type StoryblokLink } from '@/lib/link';
import { StoryblokBlock } from '@/lib/storyblok';
import type { ButtonBlock, SectionBlock } from '@/lib/types';
import styles from './LogoGrid.module.css';

interface LogoItem {
	_uid: string;
	image?: StoryblokAsset;
	label?: string;
	link?: StoryblokLink;
}

type Block = SectionBlock<{ heading?: string; items?: LogoItem[]; buttons?: ButtonBlock[] }>;

function Tile({ item }: { item: LogoItem }) {
	const picture = <Picture asset={item.image} widths={[200, 400]} sizes="200px" className={styles.image} />;
	const href = linkHref(item.link);
	if (!href) {
		return (
			<figure className={styles.tile}>
				{picture}
				{item.label ? <figcaption className={styles.label}>{item.label}</figcaption> : null}
			</figure>
		);
	}
	const target = linkTarget(item.link);
	const inner = (
		<>
			{picture}
			{item.label ? <span className={styles.label}>{item.label}</span> : null}
		</>
	);
	return isExternalHref(href) ? (
		<a href={href} target={target} rel={target ? 'noopener' : undefined} className={styles.tile}>
			{inner}
		</a>
	) : (
		<Link href={href} target={target} className={styles.tile}>
			{inner}
		</Link>
	);
}

export default function LogoGrid({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	return (
		<section {...editable} className="section">
			<div className="container">
				{block.heading ? (
					<Reveal as="h2" settings={settings} className={`heading-2 ${styles.heading}`}>
						{block.heading}
					</Reveal>
				) : null}
				<div className={styles.grid}>
					{block.items?.map((item, index) => (
						<Reveal key={item._uid} settings={settings} index={index + 1}>
							<Tile item={item} />
						</Reveal>
					))}
				</div>
				{block.buttons?.length ? (
					<Reveal settings={settings} index={(block.items?.length ?? 0) + 1} className={styles.buttons}>
						{block.buttons.map((button) => (
							<StoryblokBlock key={button._uid} block={button} />
						))}
					</Reveal>
				) : null}
			</div>
		</section>
	);
}
