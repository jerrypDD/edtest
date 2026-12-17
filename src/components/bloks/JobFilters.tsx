'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { AnimationSettings } from '@/lib/animation';
import styles from './JobList.module.css';
import JobRows, { type JobRow } from './JobRows';

interface Props {
	jobs: JobRow[];
	departments: string[];
	locations: string[];
	settings: AnimationSettings;
}

function FilterSelect({ name, label, options, value, onChange }: { name: string; label: string; options: string[]; value: string; onChange: (value: string) => void }) {
	if (options.length < 2) return null;
	return (
		<label className={styles.field}>
			{label}
			<select name={name} value={value} onChange={(event) => onChange(event.target.value)} className={`control control--select ${styles.select}`}>
				<option value="">All</option>
				{options.map((option) => (
					<option key={option} value={option}>
						{option}
					</option>
				))}
			</select>
		</label>
	);
}

/** Department and location filters whose state lives in the URL (?department=…&location=…). */
export default function JobFilters({ jobs, departments, locations, settings }: Props) {
	const router = useRouter();
	const pathname = usePathname();
	const params = useSearchParams();
	const department = params.get('department') ?? '';
	const location = params.get('location') ?? '';

	const update = (key: string, value: string) => {
		const next = new URLSearchParams(params);
		if (value) next.set(key, value);
		else next.delete(key);
		router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
	};

	const visible = jobs.filter((job) => (!department || job.department === department) && (!location || job.location === location));
	return (
		<>
			<div className={styles.filters}>
				<FilterSelect name="department" label="Department" options={departments} value={department} onChange={(v) => update('department', v)} />
				<FilterSelect name="location" label="Location" options={locations} value={location} onChange={(v) => update('location', v)} />
			</div>
			{visible.length ? <JobRows jobs={visible} settings={settings} /> : <p className={styles.empty}>No positions match your selection.</p>}
		</>
	);
}
