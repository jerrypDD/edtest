import { describe, expect, it } from 'vitest';
import { ANIMATION_DEFAULTS, readAnimation, revealStyle } from '../src/lib/animation';

describe('readAnimation', () => {
	it('returns the defaults for a block without animation fields', () => {
		expect(readAnimation({})).toEqual(ANIMATION_DEFAULTS);
	});

	it('treats untouched Storyblok fields ("" and false) as defaults', () => {
		expect(
			readAnimation({
				animation: '',
				animation_duration: '',
				animation_delay: '',
				animation_easing: '',
				animation_stagger: '',
				animation_threshold: '',
				animation_repeat: false,
			}),
		).toEqual(ANIMATION_DEFAULTS);
	});

	it('parses the string numbers Storyblok stores', () => {
		const settings = readAnimation({
			animation: 'scale',
			animation_duration: '1200',
			animation_delay: '150',
			animation_easing: 'linear',
			animation_stagger: '40',
			animation_threshold: '0.5',
			animation_repeat: true,
		});
		expect(settings).toEqual({ name: 'scale', duration: 1200, delay: 150, easing: 'linear', stagger: 40, threshold: 0.5, once: false });
	});

	it('ignores unknown names and easings', () => {
		expect(readAnimation({ animation: 'wobble', animation_easing: 'bouncy' })).toMatchObject({ name: 'fade-up', easing: 'smooth' });
	});

	it('clamps the threshold and negative timings', () => {
		expect(readAnimation({ animation_threshold: '3', animation_duration: '-5' })).toMatchObject({ threshold: 1, duration: 0 });
	});
});

describe('revealStyle', () => {
	it('adds the stagger per index', () => {
		const style = revealStyle({ ...ANIMATION_DEFAULTS, delay: 100, stagger: 50 }, 3) as Record<string, string>;
		expect(style['--reveal-delay']).toBe('250ms');
		expect(style['--reveal-duration']).toBe('700ms');
		expect(style['--reveal-easing']).toBe('var(--ease-smooth)');
	});
});
