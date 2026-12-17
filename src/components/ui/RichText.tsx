import Link from 'next/link';
import {
	StoryblokRichText,
	type StoryblokReactRichTextComponentMap,
	type StoryblokReactRichTextProps,
	type StoryblokRichTextDoc,
} from '@storyblok/react';
import { isExternalHref, linkHref } from '@/lib/link';

function RichTextLink({ attrs, children }: StoryblokReactRichTextProps<'link'>) {
	const target = attrs?.target === '_blank' ? '_blank' : undefined;
	const href =
		attrs?.linktype === 'story'
			? linkHref({ linktype: 'story', cached_url: attrs.href ?? '', anchor: attrs.anchor ?? undefined })
			: attrs?.linktype === 'email'
				? `mailto:${attrs.href}`
				: attrs?.href;
	if (!href) return <>{children}</>;
	if (isExternalHref(href)) {
		return (
			<a href={href} target={target} rel={target ? 'noopener' : undefined}>
				{children}
			</a>
		);
	}
	return (
		<Link href={href} target={target}>
			{children}
		</Link>
	);
}

const components: StoryblokReactRichTextComponentMap = { link: RichTextLink };

interface Props {
	document?: StoryblokRichTextDoc;
	className?: string;
}

export function RichText({ document, className }: Props) {
	if (!document?.content?.length) return null;
	return (
		<div className={['prose', className].filter(Boolean).join(' ')}>
			<StoryblokRichText document={document} components={components} />
		</div>
	);
}
