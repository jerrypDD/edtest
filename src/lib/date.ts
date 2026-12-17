const STORYBLOK_DATETIME = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;

/** Storyblok datetime fields are "YYYY-MM-DD HH:mm" in UTC (or "YYYY-MM-DD" when the time is disabled). */
export function parseDate(value: string | undefined): Date | null {
	if (!value) return null;
	const date = new Date(STORYBLOK_DATETIME.test(value) ? `${value.replace(' ', 'T')}:00Z` : value);
	return Number.isNaN(date.getTime()) ? null : date;
}

/** Render a Storyblok datetime as e.g. "17 December 2026". */
export function formatDate(value: string | undefined, locale = 'en-GB'): string {
	if (!value) return '';
	const date = parseDate(value);
	if (!date) return value;
	return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
