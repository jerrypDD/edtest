import styles from './JobMeta.module.css';

/** Department · location · employment type · deadline, as produced by `jobMeta()`. */
export function JobMeta({ items, className }: { items: string[]; className?: string }) {
	if (!items.length) return null;
	return (
		<ul className={[styles.meta, className].filter(Boolean).join(' ')}>
			{items.map((item) => (
				<li key={item}>{item}</li>
			))}
		</ul>
	);
}
