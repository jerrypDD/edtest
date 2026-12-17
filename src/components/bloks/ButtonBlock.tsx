import type { StoryblokBlockComponentProps } from '@storyblok/react';
import { Button } from '@/components/ui/Button';
import { linkHref, linkTarget } from '@/lib/link';
import type { ButtonBlock as ButtonFields } from '@/lib/types';

export default function ButtonBlock({ block, editable }: StoryblokBlockComponentProps<ButtonFields>) {
	return <Button {...editable} href={linkHref(block.link)} target={linkTarget(block.link)} label={block.label} variant={block.variant} />;
}
