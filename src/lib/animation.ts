import type { CSSProperties } from 'react';

export const ANIMATION_NAMES = ['none', 'fade', 'fade-up', 'fade-down', 'fade-left', 'fade-right', 'scale'] as const;
export const ANIMATION_EASINGS = ['smooth', 'ease-out', 'linear'] as const;

export type AnimationName = (typeof ANIMATION_NAMES)[number];
export type AnimationEasing = (typeof ANIMATION_EASINGS)[number];

/** The fields every animated block carries in Storyblok (see storyblok/animation-fields.mjs). */
export interface AnimationFields {
	animation?: string;
	animation_duration?: string | number;
	animation_delay?: string | number;
	animation_easing?: string;
	animation_stagger?: string | number;
	animation_threshold?: string | number;
	animation_repeat?: boolean;
}

export interface AnimationSettings {
	name: AnimationName;
	/** milliseconds */
	duration: number;
	/** milliseconds */
	delay: number;
	easing: AnimationEasing;
	/** extra delay per item in grids and lists, milliseconds */
	stagger: number;
	/** share of the element that must be visible before it plays, 0–1 */
	threshold: number;
	/** play once, or every time the element scrolls into view */
	once: boolean;
}

export const ANIMATION_DEFAULTS: AnimationSettings = {
	name: 'fade-up',
	duration: 700,
	delay: 0,
	easing: 'smooth',
	stagger: 80,
	threshold: 0.15,
	once: true,
};

const EASING_CSS: Record<AnimationEasing, string> = {
	smooth: 'var(--ease-smooth)',
	'ease-out': 'var(--ease-out)',
	linear: 'var(--ease-linear)',
};

function isName(value: unknown): value is AnimationName {
	return typeof value === 'string' && (ANIMATION_NAMES as readonly string[]).includes(value);
}

function isEasing(value: unknown): value is AnimationEasing {
	return typeof value === 'string' && (ANIMATION_EASINGS as readonly string[]).includes(value);
}

/** Storyblok number fields arrive as strings, and as "" when untouched. */
function numberOr(value: string | number | undefined, fallback: number): number {
	if (value === undefined || value === null || value === '') return fallback;
	const parsed = typeof value === 'number' ? value : Number(value);
	return Number.isFinite(parsed) ? parsed : fallback;
}

export function readAnimation(block: AnimationFields): AnimationSettings {
	return {
		name: isName(block.animation) ? block.animation : ANIMATION_DEFAULTS.name,
		duration: Math.max(0, numberOr(block.animation_duration, ANIMATION_DEFAULTS.duration)),
		delay: Math.max(0, numberOr(block.animation_delay, ANIMATION_DEFAULTS.delay)),
		easing: isEasing(block.animation_easing) ? block.animation_easing : ANIMATION_DEFAULTS.easing,
		stagger: Math.max(0, numberOr(block.animation_stagger, ANIMATION_DEFAULTS.stagger)),
		threshold: Math.min(1, Math.max(0, numberOr(block.animation_threshold, ANIMATION_DEFAULTS.threshold))),
		once: !block.animation_repeat,
	};
}

/** CSS custom properties the reveal stylesheet reads; `index` adds the stagger. */
export function revealStyle(settings: AnimationSettings, index = 0): CSSProperties {
	return {
		'--reveal-duration': `${settings.duration}ms`,
		'--reveal-delay': `${settings.delay + index * settings.stagger}ms`,
		'--reveal-easing': EASING_CSS[settings.easing],
	} as CSSProperties;
}
