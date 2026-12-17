import Link from 'next/link';
import type { HTMLAttributes } from 'react';
import { isExternalHref } from '@/lib/link';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary';

interface Props extends HTMLAttributes<HTMLAnchorElement> {
	href?: string;
	label?: string;
	target?: '_blank';
	variant?: ButtonVariant;
}

export function Button({ href, label, target, variant = 'primary', className, ...rest }: Props) {
	if (!href || !label) return null;
	const cls = [styles.button, variant === 'secondary' ? styles.secondary : styles.primary, className].filter(Boolean).join(' ');
	if (isExternalHref(href)) {
		return (
			<a href={href} target={target} rel={target === '_blank' ? 'noopener' : undefined} className={cls} {...rest}>
				{label}
			</a>
		);
	}
	return (
		<Link href={href} target={target} className={cls} {...rest}>
			{label}
		</Link>
	);
}
