import Link from 'next/link';
import Reveal from '@/components/motion/Reveal';
import { JobMeta } from '@/components/ui/JobMeta';
import type { AnimationSettings } from '@/lib/animation';
import styles from './JobList.module.css';

/** A position reduced to what a list row shows; plain data so it can cross to the client. */
export interface JobRow {
	uuid: string;
	href: string;
	title: string;
	department: string;
	location: string;
	meta: string[];
	summary: string;
}

interface Props {
	jobs: JobRow[];
	settings: AnimationSettings;
}

export default function JobRows({ jobs, settings }: Props) {
	return (
		<ol className={styles.list}>
			{jobs.map((job, index) => (
				<Reveal key={job.uuid} as="li" settings={settings} index={index + 1} className={styles.item}>
					<h3 className={styles.title}>
						<Link href={job.href}>{job.title}</Link>
					</h3>
					<JobMeta items={job.meta} />
					{job.summary ? <p className={styles.summary}>{job.summary}</p> : null}
					<Link href={job.href} className={styles.more} aria-label={`Read more about ${job.title}`}>
						Read more
					</Link>
				</Reveal>
			))}
		</ol>
	);
}
