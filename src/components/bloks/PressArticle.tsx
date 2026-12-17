import Link from 'next/link';
import Reveal from '@/components/motion/Reveal';
import { ANIMATION_DEFAULTS } from '@/lib/animation';
import { formatDate } from '@/lib/date';
import type { PressItem } from '@/lib/press-items';
import styles from './PressArticle.module.css';

/** One release from the MFN feed. The body is the client's own html, rendered as it comes. */
export default function PressArticle({ item }: { item: PressItem }) {
	return (
		<article className={`section ${styles.article}`}>
			<div className="container container--narrow">
				<Reveal settings={ANIMATION_DEFAULTS} className={styles.header}>
					<Link href="/press" className={styles.back}>
						← All press releases
					</Link>
					<time dateTime={item.date} className={styles.date}>
						{formatDate(item.date)}
					</time>
					<h1 className={styles.title}>{item.title}</h1>
					{item.summary ? <p className={styles.summary}>{item.summary}</p> : null}
				</Reveal>
				<Reveal settings={ANIMATION_DEFAULTS} index={1}>
					<div className={`prose ${styles.body}`} lang={item.lang} dangerouslySetInnerHTML={{ __html: item.html }} />
					{item.attachments.length ? (
						<section className={styles.attachments} aria-labelledby="press-attachments">
							<h2 id="press-attachments" className={styles.attachmentsHeading}>
								Attachments
							</h2>
							<ul className={styles.attachmentList}>
								{item.attachments.map((attachment) => (
									<li key={attachment.url}>
										<a href={attachment.url} target="_blank" rel="noopener" className={styles.attachment}>
											{attachment.name}
										</a>
									</li>
								))}
							</ul>
						</section>
					) : null}
				</Reveal>
			</div>
		</article>
	);
}
