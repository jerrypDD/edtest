import type { StoryblokBlockComponentProps } from '@storyblok/react';
import { StoryblokBlock } from '@/lib/storyblok';
import type { PageContent } from '@/lib/types';

export default function Page({ block, editable }: StoryblokBlockComponentProps<PageContent>) {
	return (
		<div {...editable}>
			{block.body?.map((nested) => (
				<StoryblokBlock key={nested._uid} block={nested} />
			))}
		</div>
	);
}
