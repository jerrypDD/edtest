export interface StoryblokAsset {
	id?: number | string;
	filename?: string;
	alt?: string;
	title?: string;
	focus?: string;
}

const STORYBLOK_ASSET = /^https:\/\/a\.storyblok\.com\/f\//;

/**
 * Build a resized URL through the Storyblok image service. Non-Storyblok
 * files (local placeholders, SVGs) are returned untouched.
 */
export function imageSrc(asset: StoryblokAsset | undefined, width: number, height = 0): string | undefined {
	const filename = asset?.filename;
	if (!filename) return undefined;
	if (!STORYBLOK_ASSET.test(filename) || filename.endsWith('.svg')) return filename;
	const focal = asset?.focus ? `/filters:focal(${asset.focus})` : '';
	return `${filename}/m/${width}x${height}${focal}`;
}

export function imageSrcSet(asset: StoryblokAsset | undefined, widths: number[], aspect?: number): string | undefined {
	const filename = asset?.filename;
	if (!filename || !STORYBLOK_ASSET.test(filename) || filename.endsWith('.svg')) return undefined;
	return widths.map((w) => `${imageSrc(asset, w, aspect ? Math.round(w / aspect) : 0)} ${w}w`).join(', ');
}

export function hasImage(asset: StoryblokAsset | undefined): asset is StoryblokAsset & { filename: string } {
	return Boolean(asset?.filename);
}
