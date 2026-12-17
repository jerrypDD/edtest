import { describe, expect, it } from 'vitest';
import { isOpen, jobMeta, openPositions } from '../src/lib/jobs';
import type { JobPositionContent, Story } from '../src/lib/types';

const NOW = new Date('2026-12-17T12:00:00Z');

function position(name: string, deadline?: string): Story<JobPositionContent> {
	return {
		id: 1,
		uuid: name,
		name,
		slug: name,
		full_slug: `careers/${name}`,
		content: { component: 'job_position', _uid: name, title: name, deadline },
		published_at: null,
		first_published_at: null,
		created_at: '',
	};
}

describe('isOpen', () => {
	it('is open until the deadline passes', () => {
		expect(isOpen({ component: 'job_position', _uid: 'a', deadline: '2026-12-17 12:00' }, NOW)).toBe(true);
		expect(isOpen({ component: 'job_position', _uid: 'a', deadline: '2026-12-17 11:59' }, NOW)).toBe(false);
	});

	it('stays open without a deadline', () => {
		expect(isOpen({ component: 'job_position', _uid: 'a' }, NOW)).toBe(true);
	});
});

describe('openPositions', () => {
	it('drops past deadlines and sorts by deadline, then name, open-ended last', () => {
		const result = openPositions([position('d'), position('b', '2027-03-01 23:59'), position('expired', '2026-01-01 00:00'), position('a', '2027-03-01 23:59'), position('c', '2027-01-15 23:59')], NOW);
		expect(result.map((s) => s.name)).toEqual(['c', 'a', 'b', 'd']);
	});
});

describe('jobMeta', () => {
	it('lists the filled-in fields in order', () => {
		expect(
			jobMeta({ component: 'job_position', _uid: 'a', department: 'Marketing', location: 'Osby, Sweden', employment_type: 'full-time', deadline: '2027-02-28 23:59' }),
		).toEqual(['Marketing', 'Osby, Sweden', 'Full-time', 'Apply by 28 February 2027']);
	});

	it('skips empty fields and unknown employment types', () => {
		expect(jobMeta({ component: 'job_position', _uid: 'a', location: 'Malmö, Sweden', employment_type: 'freelance' as never })).toEqual(['Malmö, Sweden']);
	});
});
