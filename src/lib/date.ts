/** Storyblok datetime fields are "YYYY-MM-DD HH:mm"; render them as e.g. "17 December 2026". */
export function formatDate(value: string | undefined, locale = 'en-GB'): string {
	if (!value) return '';
	const date = new Date(value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
