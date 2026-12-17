import { hasImage, imageSrc, imageSrcSet, type StoryblokAsset } from '@/lib/image';

interface Props {
	asset?: StoryblokAsset;
	/** Candidate widths for the srcset, largest last. */
	widths?: number[];
	sizes?: string;
	/** width / height, applied to every candidate so the service crops consistently. */
	aspect?: number;
	className?: string;
	priority?: boolean;
}

const DEFAULT_WIDTHS = [480, 768, 1200, 1600, 2000];

export function Picture({ asset, widths = DEFAULT_WIDTHS, sizes = '100vw', aspect, className, priority = false }: Props) {
	if (!hasImage(asset)) return null;
	const largest = widths[widths.length - 1];
	const srcSet = imageSrcSet(asset, widths, aspect);
	return (
		// eslint-disable-next-line @next/next/no-img-element -- Storyblok's image service does the resizing
		<img
			src={imageSrc(asset, largest, aspect ? Math.round(largest / aspect) : 0)}
			srcSet={srcSet}
			sizes={srcSet ? sizes : undefined}
			alt={asset.alt ?? ''}
			className={className}
			loading={priority ? 'eager' : 'lazy'}
			fetchPriority={priority ? 'high' : undefined}
			decoding="async"
		/>
	);
}
