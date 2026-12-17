'use client';

import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import styles from './TeamSection.module.css';

interface Props {
	name: string;
	role?: string;
	photo: ReactNode;
	bio: ReactNode;
}

export default function TeamMember({ name, role, photo, bio }: Props) {
	const [open, setOpen] = useState(false);
	const panelId = useId();
	return (
		<>
			<div className={styles.photo}>{photo}</div>
			<button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
				<span className={styles.identity}>
					<span className={styles.name}>{name}</span>
					{role ? <span className={styles.role}>{role}</span> : null}
				</span>
				<span className={styles.chevron} aria-hidden="true" />
			</button>
			<div id={panelId} className={styles.panel} data-open={open || undefined}>
				<div className={styles.panelInner}>{bio}</div>
			</div>
		</>
	);
}
