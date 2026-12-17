import { Suspense } from 'react';
import type { StoryblokBlockComponentProps } from '@storyblok/react';
import Reveal from '@/components/motion/Reveal';
import { readAnimation } from '@/lib/animation';
import { fetchJobPositions } from '@/lib/content';
import { jobMeta } from '@/lib/jobs';
import type { JobPositionContent, SectionBlock, Story } from '@/lib/types';
import JobFilters from './JobFilters';
import styles from './JobList.module.css';
import JobRows, { type JobRow } from './JobRows';

type Block = SectionBlock<{ heading?: string; intro?: string; empty_text?: string; show_filters?: boolean }>;

const DEFAULT_EMPTY_TEXT = 'There are no open positions right now.';

function toRow(story: Story<JobPositionContent>): JobRow {
	return {
		uuid: story.uuid,
		href: `/${story.full_slug}`,
		title: story.content.title || story.name,
		department: story.content.department ?? '',
		location: story.content.location ?? '',
		meta: jobMeta(story.content),
		summary: story.content.summary ?? '',
	};
}

function distinct(values: string[]): string[] {
	return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/** Lists the open job_position stories in the "careers" folder. */
export default async function JobList({ block, editable }: StoryblokBlockComponentProps<Block>) {
	const settings = readAnimation(block);
	const jobs = (await fetchJobPositions()).map(toRow);
	const departments = distinct(jobs.map((job) => job.department));
	const locations = distinct(jobs.map((job) => job.location));
	const filterable = block.show_filters !== false && (departments.length > 1 || locations.length > 1);
	return (
		<section {...editable} className="section">
			<div className="container container--narrow">
				{block.heading || block.intro ? (
					<Reveal settings={settings} className={styles.header}>
						{block.heading ? <h2 className="heading-2">{block.heading}</h2> : null}
						{block.intro ? <p className={styles.intro}>{block.intro}</p> : null}
					</Reveal>
				) : null}
				{jobs.length === 0 ? (
					<p className={styles.empty}>{block.empty_text || DEFAULT_EMPTY_TEXT}</p>
				) : filterable ? (
					<Suspense fallback={<JobRows jobs={jobs} settings={settings} />}>
						<JobFilters jobs={jobs} departments={departments} locations={locations} settings={settings} />
					</Suspense>
				) : (
					<JobRows jobs={jobs} settings={settings} />
				)}
			</div>
		</section>
	);
}
