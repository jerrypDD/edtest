import { animationFields, animationTab } from './animation-fields.mjs';

const BRAND = '#9a4e4e';
/** Eduviva Group AB at MFN; mirrors DEFAULT_FEED_ID in src/lib/mfn.ts. */
const DEFAULT_FEED_ID = '77f7278b-29eb-40ff-81c8-c554efe48e61';

const text = (display_name, extra = {}) => ({ type: 'text', display_name, ...extra });
const textarea = (display_name, extra = {}) => ({ type: 'textarea', display_name, ...extra });
const richtext = (display_name, extra = {}) => ({ type: 'richtext', display_name, ...extra });
const asset = (display_name, extra = {}) => ({ type: 'asset', display_name, filetypes: ['images'], ...extra });
const link = (display_name, extra = {}) => ({ type: 'multilink', display_name, ...extra });
const number = (display_name, extra = {}) => ({ type: 'number', display_name, ...extra });
const boolean = (display_name, extra = {}) => ({ type: 'boolean', display_name, ...extra });
const datetime = (display_name, extra = {}) => ({ type: 'datetime', display_name, ...extra });
const option = (display_name, options, default_value, extra = {}) => ({
	type: 'option',
	display_name,
	default_value,
	options: options.map(([value, name]) => ({ value, name })),
	...extra,
});
const bloks = (display_name, component_whitelist, extra = {}) => ({ type: 'bloks', display_name, restrict_components: true, component_whitelist, ...extra });
const tab = (display_name, keys) => ({ type: 'tab', display_name, keys });

const BACKGROUND = ['background', option('Background', [['plain', 'Plain'], ['tinted', 'Tinted']], 'plain')];
const OVERLAY = ['overlay', option('Image overlay', [['none', 'None'], ['soft', 'Soft'], ['strong', 'Strong']], 'none')];

const nestable = (name, display_name, schema, extra = {}) => ({ name, display_name, is_root: false, is_nestable: true, schema, ...extra });
const section = (name, display_name, schema, extra = {}) =>
	nestable(name, display_name, { ...schema, ...animationFields, ...animationTab }, { color: BRAND, ...extra });
const root = (name, display_name, schema, extra = {}) => ({ name, display_name, is_root: true, is_nestable: false, schema, ...extra });

export const SECTIONS = ['hero_home', 'hero_sub', 'intro_text', 'text_image', 'rich_text', 'logo_grid', 'card_grid', 'company_list', 'team_section', 'press_list', 'job_list'];

export const components = [
	/* ---------- content types ---------- */
	root('page', 'Page', {
		body: bloks('Body', SECTIONS),
		seo_title: text('SEO title', { description: 'Defaults to the story name.' }),
		seo_description: textarea('SEO description'),
		og_image: asset('Share image'),
		'tab-seo': tab('SEO', ['seo_title', 'seo_description', 'og_image']),
	}),
	root('job_position', 'Job position', {
		title: text('Title', { required: true }),
		department: text('Department'),
		location: text('Location'),
		employment_type: option('Employment type', [['full-time', 'Full-time'], ['part-time', 'Part-time'], ['temporary', 'Temporary'], ['internship', 'Internship']], 'full-time'),
		deadline: datetime('Application deadline', { description: 'The position is listed until this date passes.' }),
		summary: textarea('Summary'),
		body: richtext('Body'),
		apply_link: link('Apply link', { description: 'A URL or an email address.' }),
		apply_label: text('Apply button label', { default_value: 'Apply now' }),
		image: asset('Image'),
		seo_description: textarea('SEO description', { description: 'Defaults to the summary.' }),
		...animationFields,
		...animationTab,
		'tab-seo': tab('SEO', ['seo_description']),
	}),
	root(
		'site_settings',
		'Site settings',
		{
			site_name: text('Site name'),
			logo: asset('Logo', { description: 'Dark logo for light backgrounds. Leave empty to show the site name as text.' }),
			logo_inverted: asset('Logo (inverted)', { description: 'White logo shown over hero images.' }),
			nav_links: bloks('Header navigation', ['nav_link']),
			footer_columns: bloks('Footer link columns', ['footer_column']),
			email: text('Email'),
			phone: text('Phone'),
			contact_lines: textarea('Address', { description: 'One line per row.' }),
			social_links: bloks('Social links', ['nav_link']),
			legal_links: bloks('Legal links', ['nav_link']),
			copyright: text('Copyright line'),
			'tab-header': tab('Header', ['site_name', 'logo', 'logo_inverted', 'nav_links']),
			'tab-footer': tab('Footer', ['footer_columns', 'email', 'phone', 'contact_lines', 'social_links', 'legal_links', 'copyright']),
		},
		{ color: '#232323' },
	),

	/* ---------- sections ---------- */
	section('hero_home', 'Hero (home)', { heading: text('Heading'), image: asset('Background image'), [OVERLAY[0]]: OVERLAY[1] }),
	section('hero_sub', 'Hero (sub page)', { heading: text('Heading'), image: asset('Background image'), [OVERLAY[0]]: OVERLAY[1] }),
	section('intro_text', 'Intro text', {
		text: textarea('Text'),
		align: option('Alignment', [['center', 'Center'], ['left', 'Left']], 'center'),
	}),
	section('text_image', 'Text + image', {
		heading: text('Heading'),
		body: richtext('Body'),
		buttons: bloks('Buttons', ['button'], { maximum: 2 }),
		image: asset('Image'),
		image_side: option('Image side', [['right', 'Right'], ['left', 'Left']], 'right'),
		[BACKGROUND[0]]: BACKGROUND[1],
	}),
	section('rich_text', 'Rich text', {
		heading: text('Page heading', { description: 'Rendered as the H1 for text pages such as Privacy policy.' }),
		body: richtext('Body'),
		columns: option('Columns', [['one', 'One'], ['two', 'Two']], 'one'),
		max_width: option('Width', [['narrow', 'Narrow'], ['wide', 'Wide']], 'narrow'),
		[BACKGROUND[0]]: BACKGROUND[1],
	}),
	section('logo_grid', 'Logo grid', { heading: text('Heading'), items: bloks('Items', ['logo_item']), buttons: bloks('Buttons', ['button'], { maximum: 2 }) }),
	section('card_grid', 'Card grid', {
		heading: text('Heading'),
		intro: textarea('Intro'),
		cards: bloks('Cards', ['icon_card']),
		[BACKGROUND[0]]: option('Background', [['tinted', 'Tinted'], ['plain', 'Plain']], 'tinted'),
	}),
	section('company_list', 'Company list', { companies: bloks('Companies', ['company']) }),
	section('team_section', 'Team section', { heading: text('Heading'), members: bloks('Members', ['person']), [BACKGROUND[0]]: BACKGROUND[1] }),
	section('press_list', 'Press list', {
		heading: text('Heading'),
		intro: textarea('Intro'),
		feed_id: text('MFN feed id', { default_value: DEFAULT_FEED_ID, description: 'The entity id of the company at feed.mfn.se.' }),
		show_search: boolean('Show search', { default_value: true }),
		show_filters: boolean('Show filters', { default_value: true, description: 'Language, year and type.' }),
		page_size: number('Items per page', { default_value: '10', description: '"Show more" loads another page.' }),
		subscribe_label: text('Subscribe link label'),
		subscribe_link: link('Subscribe link'),
	}),
	section('job_list', 'Job list', {
		heading: text('Heading'),
		intro: textarea('Intro'),
		empty_text: text('Text when there are no positions', { default_value: 'There are no open positions right now.' }),
		show_filters: boolean('Show department and location filters', { default_value: true }),
	}),

	/* ---------- nested items ---------- */
	nestable('button', 'Button', {
		label: text('Label', { required: true }),
		link: link('Link', { required: true }),
		variant: option('Style', [['primary', 'Primary'], ['secondary', 'Secondary']], 'primary'),
	}),
	nestable('nav_link', 'Link', {
		label: text('Label', { required: true }),
		link: link('Link', { required: true }),
		icon: option('Icon', [['none', 'None'], ['linkedin', 'LinkedIn']], 'none'),
	}),
	nestable('footer_column', 'Footer column', { heading: text('Heading'), links: bloks('Links', ['nav_link']) }),
	nestable('logo_item', 'Logo', { image: asset('Image'), label: text('Label'), link: link('Link') }),
	nestable('icon_card', 'Card', { icon: asset('Icon'), heading: text('Heading'), text: textarea('Text') }),
	nestable('company', 'Company', { name: text('Name'), logo: asset('Logo'), body: richtext('Description'), buttons: bloks('Buttons', ['button'], { maximum: 2 }) }),
	nestable('person', 'Person', { photo: asset('Photo'), name: text('Name', { required: true }), role: text('Role'), bio: richtext('Bio') }),
];
