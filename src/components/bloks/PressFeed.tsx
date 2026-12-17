'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import Reveal from '@/components/motion/Reveal';
import buttonStyles from '@/components/ui/Button.module.css';
import type { AnimationSettings } from '@/lib/animation';
import { formatDate } from '@/lib/date';
import { filterPressItems, pressYears, type PressFilter, type PressItem } from '@/lib/press-items';
import styles from './PressList.module.css';

interface ListProps {
	items: PressItem[];
	settings: AnimationSettings;
	/** Items stagger within their page, so a later page animates like the first. */
	pageSize: number;
}

export function PressItems({ items, settings, pageSize }: ListProps) {
	if (items.length === 0) return <p className={styles.empty}>No press releases match.</p>;
	return (
		<ol className={styles.list}>
			{items.map((item, index) => (
				<Reveal key={item.id} as="li" settings={settings} index={(index % pageSize) + 1} className={styles.item}>
					<div className={styles.meta}>
						<time dateTime={item.date} className={styles.date}>
							{formatDate(item.date)}
						</time>
						<span className={styles.badge} lang={item.lang}>
							{item.lang}
						</span>
					</div>
					<h3 className={styles.title}>
						<Link href={`/press/${item.slug}`}>{item.title}</Link>
					</h3>
					{item.summary ? <p className={styles.summary}>{item.summary}</p> : null}
				</Reveal>
			))}
		</ol>
	);
}

/** Query-string keys, so a filtered list has a shareable url. */
const PARAM_KEYS: Record<keyof PressFilter, string> = { query: 'q', lang: 'lang', year: 'year', type: 'type' };

function filterFromParams(params: URLSearchParams): PressFilter {
	return { query: params.get('q') ?? '', lang: params.get('lang') ?? '', year: params.get('year') ?? '', type: params.get('type') ?? '' };
}

function writeFilterToUrl(filter: PressFilter) {
	const params = new URLSearchParams();
	for (const [key, param] of Object.entries(PARAM_KEYS) as [keyof PressFilter, string][]) {
		if (filter[key]) params.set(param, filter[key]);
	}
	const query = params.toString();
	window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

interface Props extends ListProps {
	showSearch: boolean;
	showFilters: boolean;
}

/**
 * Search, filters and paging over the full feed, all in the browser. The
 * filter lives in the url (`q`, `lang`, `year`, `type`) and is written with
 * `history.replaceState`, which the router picks up without a server round
 * trip per keystroke.
 */
export default function PressFeed({ items, settings, pageSize, showSearch, showFilters }: Props) {
	const params = useSearchParams();
	const [filter, setFilter] = useState<PressFilter>(() => filterFromParams(params));
	const [limit, setLimit] = useState(pageSize);
	const matches = filterPressItems(items, filter);

	function update(patch: PressFilter) {
		const next = { ...filter, ...patch };
		setFilter(next);
		setLimit(pageSize);
		writeFilterToUrl(next);
	}

	return (
		<>
			{showSearch || showFilters ? (
				<form role="search" className={styles.toolbar} onSubmit={(event) => event.preventDefault()}>
					{showSearch ? (
						<input
							type="search"
							name="q"
							value={filter.query}
							onChange={(event) => update({ query: event.target.value })}
							placeholder="Search press releases"
							aria-label="Search press releases"
							className={`control ${styles.search}`}
						/>
					) : null}
					{showFilters ? (
						<>
							<select
								name="lang"
								value={filter.lang}
								onChange={(event) => update({ lang: event.target.value })}
								aria-label="Language"
								className={`control control--select ${styles.select}`}
							>
								<option value="">All languages</option>
								<option value="en">English</option>
								<option value="sv">Svenska</option>
							</select>
							<select
								name="year"
								value={filter.year}
								onChange={(event) => update({ year: event.target.value })}
								aria-label="Year"
								className={`control control--select ${styles.select}`}
							>
								<option value="">All years</option>
								{pressYears(items).map((year) => (
									<option key={year} value={year}>
										{year}
									</option>
								))}
							</select>
							<select
								name="type"
								value={filter.type}
								onChange={(event) => update({ type: event.target.value })}
								aria-label="Type"
								className={`control control--select ${styles.select}`}
							>
								<option value="">All types</option>
								<option value="ir">Regulatory</option>
								<option value="pr">Press release</option>
							</select>
						</>
					) : null}
				</form>
			) : null}
			<PressItems items={matches.slice(0, limit)} settings={settings} pageSize={pageSize} />
			{matches.length > limit ? (
				<p className={styles.more}>
					<button type="button" onClick={() => setLimit(limit + pageSize)} className={`${buttonStyles.button} ${buttonStyles.secondary}`}>
						Show more
					</button>
				</p>
			) : null}
		</>
	);
}
