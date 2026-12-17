'use client';

import { useEffect, useRef, type HTMLAttributes, type JSX, type ReactNode } from 'react';
import { revealStyle, type AnimationSettings } from '@/lib/animation';

type Props = HTMLAttributes<HTMLElement> & {
	settings: AnimationSettings;
	/** Position in a grid or list; multiplies the stagger. */
	index?: number;
	as?: keyof JSX.IntrinsicElements;
	children?: ReactNode;
};

/**
 * The only scroll animation primitive. Renders hidden (see the
 * `[data-reveal]` rules in globals.css) and flips to `data-revealed` when the
 * element enters the viewport.
 */
export default function Reveal({ settings, index = 0, as = 'div', style, children, ...rest }: Props) {
	const Tag = as as 'div';
	const ref = useRef<HTMLDivElement>(null);
	const { name, threshold, once } = settings;

	useEffect(() => {
		const el = ref.current;
		if (!el || name === 'none') return;

		// A tall section can never be `threshold` visible on a short screen, so
		// cap the requirement at 80% of the viewport height.
		const maxVisible = (window.innerHeight * 0.8) / Math.max(el.offsetHeight, 1);
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					el.setAttribute('data-revealed', '');
					if (once) observer.disconnect();
				} else if (!once) {
					el.removeAttribute('data-revealed');
				}
			},
			{ threshold: Math.min(threshold, maxVisible), rootMargin: '0px 0px -5% 0px' },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [name, threshold, once]);

	if (name === 'none') {
		return (
			<Tag style={style} {...rest}>
				{children}
			</Tag>
		);
	}
	return (
		<Tag ref={ref} data-reveal={name} style={{ ...revealStyle(settings, index), ...style }} {...rest}>
			{children}
		</Tag>
	);
}
