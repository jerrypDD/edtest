import { formatDate, parseDate } from './date';
import type { EmploymentType, JobPositionContent, Story } from './types';

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
	'full-time': 'Full-time',
	'part-time': 'Part-time',
	temporary: 'Temporary',
	internship: 'Internship',
};

function isEmploymentType(value: unknown): value is EmploymentType {
	return typeof value === 'string' && value in EMPLOYMENT_TYPE_LABELS;
}

/** A position stays open until its deadline passes; one without a deadline stays open. */
export function isOpen(content: JobPositionContent, now: Date): boolean {
	const deadline = parseDate(content.deadline);
	return !deadline || deadline.getTime() >= now.getTime();
}

/** Earliest deadline first, positions without a deadline last, ties by name. */
function byDeadlineThenName(a: Story<JobPositionContent>, b: Story<JobPositionContent>): number {
	const da = parseDate(a.content.deadline)?.getTime() ?? Number.POSITIVE_INFINITY;
	const db = parseDate(b.content.deadline)?.getTime() ?? Number.POSITIVE_INFINITY;
	return da - db || a.name.localeCompare(b.name);
}

export function openPositions(stories: Story<JobPositionContent>[], now = new Date()): Story<JobPositionContent>[] {
	return stories.filter((s) => isOpen(s.content, now)).sort(byDeadlineThenName);
}

/** The meta row under a position's title: department · location · type · deadline. */
export function jobMeta(content: JobPositionContent): string[] {
	return [
		content.department,
		content.location,
		isEmploymentType(content.employment_type) ? EMPLOYMENT_TYPE_LABELS[content.employment_type] : undefined,
		content.deadline ? `Apply by ${formatDate(content.deadline)}` : undefined,
	].filter((item): item is string => Boolean(item));
}
