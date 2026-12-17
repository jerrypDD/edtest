import { describe, expect, it } from 'vitest';
import { imageSrc, imageSrcSet } from '../src/lib/image';

const asset = { filename: 'https://a.storyblok.com/f/123/1920x1080/abc/hero.jpg' };

describe('imageSrc', () => {
	it('resizes through the image service', () => {
		expect(imageSrc(asset, 800)).toBe(`${asset.filename}/m/800x0`);
		expect(imageSrc(asset, 800, 600)).toBe(`${asset.filename}/m/800x600`);
	});

	it('keeps the focal point', () => {
		expect(imageSrc({ ...asset, focus: '100x50:200x150' }, 400)).toBe(`${asset.filename}/m/400x0/filters:focal(100x50:200x150)`);
	});

	it('leaves local files and svgs alone', () => {
		expect(imageSrc({ filename: '/placeholders/hero.svg' }, 800)).toBe('/placeholders/hero.svg');
		expect(imageSrc({ filename: 'https://a.storyblok.com/f/1/2/3/logo.svg' }, 800)).toBe('https://a.storyblok.com/f/1/2/3/logo.svg');
	});

	it('returns undefined without a file', () => {
		expect(imageSrc(undefined, 100)).toBeUndefined();
		expect(imageSrc({ filename: '' }, 100)).toBeUndefined();
	});
});

describe('imageSrcSet', () => {
	it('lists one candidate per width, keeping the aspect ratio', () => {
		expect(imageSrcSet(asset, [400, 800], 2)).toBe(`${asset.filename}/m/400x200 400w, ${asset.filename}/m/800x400 800w`);
	});

	it('is undefined for files the service cannot resize', () => {
		expect(imageSrcSet({ filename: '/placeholders/a.svg' }, [400])).toBeUndefined();
	});
});
