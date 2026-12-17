#!/usr/bin/env node
/**
 * Writes the seed stories to storyblok/stories/*.json. The copy is placeholder
 * text and the images are generated placeholders; editors replace both in
 * Storyblok. Re-run after editing this file: `node storyblok/seed.mjs`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'stories');
mkdirSync(OUT, { recursive: true });

/* ---------- field helpers ---------- */

let counter = 0;
const uid = (prefix) => `${prefix}-${String(++counter).padStart(3, '0')}`;
const img = (name, alt = '') => ({ filename: `/placeholders/${name}.svg`, alt });
const toStory = (slug) => ({ linktype: 'story', cached_url: slug });
const toUrl = (url, target) => ({ linktype: 'url', url, target });
const toEmail = (email) => ({ linktype: 'email', email });

const textNode = (text, marks = []) => ({ type: 'text', text, ...(marks.length ? { marks } : {}) });
const p = (...parts) => ({ type: 'paragraph', content: parts.map((x) => (typeof x === 'string' ? textNode(x) : x)) });
const bold = (text) => textNode(text, [{ type: 'bold' }]);
const a = (text, href, linktype = 'url') => textNode(text, [{ type: 'link', attrs: { href, linktype, target: linktype === 'url' ? '_blank' : null } }]);
const h = (level, text) => ({ type: 'heading', attrs: { level }, content: [textNode(text)] });
const image = (name, alt) => ({ type: 'image', attrs: { src: `/placeholders/${name}.svg`, alt } });
const doc = (...content) => ({ type: 'doc', content });

const button = (label, link, variant = 'primary') => ({ component: 'button', _uid: uid('btn'), label, link, variant });
const navLink = (label, link, icon) => ({ component: 'nav_link', _uid: uid('nav'), label, link, ...(icon ? { icon } : {}) });
const blok = (component, fields) => ({ component, _uid: uid(component), ...fields });
const page = (name, slug, body, seo = {}) => ({ name, full_slug: slug, content: { component: 'page', body, ...seo } });

/* ---------- shared copy ---------- */

const LOREM = 'This is placeholder copy. Replace it in Storyblok with the final text for this section.';
const LOREM_LONG =
	'This paragraph stands in for the final text. It describes the organisation, where it operates and what it offers, and is long enough to show how a block of body copy sits in the layout.';

const COMPANIES = [
	['Lekolar', 'lekolar', 'https://www.lekolar.se/'],
	['Heutink', 'heutink', 'https://www.heutink.nl/'],
	['Baert', 'baert', 'https://www.baert.com/'],
	['TTS Group', 'tts', 'https://www.tts-group.co.uk/'],
	['Eduviva International', 'eduviva-international', null],
	['Panduro', 'panduro', 'https://panduro.com/'],
	['Pulebo', 'pulebo', null],
];

const NAV = [
	['About us', 'about-us'],
	['Organisation', 'organisation'],
	['Our companies', 'our-companies'],
	['Sustainability', 'sustainability'],
	['Press', 'press'],
];

const person = (index, role, lines = 1) =>
	blok('person', {
		photo: img(`person-${String(index).padStart(2, '0')}`, `Portrait placeholder ${index}`),
		name: `Firstname Lastname ${index}`,
		role,
		bio: doc(p(`Short biography placeholder for the ${role}. ${lines > 1 ? LOREM_LONG : LOREM}`)),
	});

const hero = (heading, imageName) => blok('hero_sub', { heading, image: img(`hero-${imageName}`, ''), overlay: 'soft' });
const intro = (text) => blok('intro_text', { text, align: 'center' });

/* ---------- stories ---------- */

const stories = [
	{
		name: 'Site settings',
		full_slug: 'settings',
		content: {
			component: 'site_settings',
			site_name: 'Eduviva Group',
			logo: null,
			logo_inverted: null,
			nav_links: NAV.map(([label, slug]) => navLink(label, toStory(slug))),
			footer_columns: [blok('footer_column', { heading: '', links: NAV.map(([label, slug]) => navLink(label, toStory(slug))) })],
			email: 'info@example.com',
			phone: '+46 000 000 00',
			contact_lines: 'Company name AB\nBox 000\n000 00 City\nSweden',
			social_links: [navLink('LinkedIn', toUrl('https://www.linkedin.com/', '_blank'), 'linkedin')],
			legal_links: [navLink('Privacy Policy', toStory('privacy-policy')), navLink('Cookies', toStory('cookies'))],
			copyright: '© 2026 Eduviva Group',
		},
	},

	page(
		'Home',
		'home',
		[
			blok('hero_home', { heading: 'Where learning and creativity grow together', image: img('hero-home'), overlay: 'soft' }),
			intro('A group of education and creative-materials companies serving educators and consumers across Northern Europe. Placeholder intro copy.'),
			blok('text_image', {
				heading: 'Built for what comes next',
				body: doc(p(`“${LOREM_LONG}”`), p(bold('Firstname Lastname'), ', Group CEO')),
				buttons: [button('Read more', toStory('about-us'))],
				image: img('home-future'),
				image_side: 'right',
				background: 'tinted',
			}),
			blok('logo_grid', {
				heading: 'Our companies',
				items: COMPANIES.map(([name, key]) => blok('logo_item', { image: img(`company-${key}`, name), label: '', link: toStory('our-companies') })),
				buttons: [button('Read more', toStory('our-companies'))],
			}),
			blok('text_image', {
				heading: 'Committed to sustainability',
				body: doc(p(LOREM_LONG)),
				buttons: [button('Read more', toStory('sustainability'))],
				image: img('home-sustainability'),
				image_side: 'left',
				background: 'tinted',
			}),
		],
		{ seo_title: 'Home', seo_description: 'Placeholder meta description for the home page.' },
	),

	page(
		'About us',
		'about-us',
		[
			hero('About us', 'about'),
			intro('Placeholder: one sentence on what the name stands for and what the group sets out to do.'),
			blok('rich_text', { body: doc(p(LOREM_LONG), p(LOREM_LONG), p(LOREM_LONG), p(LOREM_LONG)), columns: 'two', max_width: 'wide', background: 'tinted' }),
			blok('text_image', {
				heading: 'Mission',
				body: doc(p(bold('A one-line mission statement placeholder.')), p(LOREM)),
				image: img('about-mission'),
				image_side: 'right',
				background: 'plain',
			}),
			blok('text_image', {
				heading: 'Vision',
				body: doc(p(bold('A one-line vision statement placeholder.')), p(LOREM)),
				image: img('about-vision'),
				image_side: 'left',
				background: 'plain',
			}),
			blok('card_grid', {
				heading: 'Values',
				intro: 'Three core values guide how the group works. Placeholder intro.',
				cards: [
					blok('icon_card', { icon: img('icon-ownership', ''), heading: 'Ownership', text: LOREM_LONG }),
					blok('icon_card', { icon: img('icon-collaboration', ''), heading: 'Collaboration', text: LOREM_LONG }),
					blok('icon_card', { icon: img('icon-joy', ''), heading: 'Joy', text: LOREM_LONG }),
				],
				background: 'tinted',
			}),
		],
		{ seo_title: 'Vision & Mission', seo_description: 'Placeholder meta description for the about page.' },
	),

	page(
		'Organisation',
		'organisation',
		[
			hero('Organisation', 'organisation'),
			intro('Meet the people who lead the group. Placeholder intro copy.'),
			blok('team_section', {
				heading: 'Group management',
				members: [person(1, 'Group CEO', 2), person(2, 'Group CFO'), person(3, 'Managing Director'), person(4, 'Managing Director'), person(5, 'Managing Director'), person(6, 'Chief Sustainability Officer')],
				background: 'tinted',
			}),
			blok('team_section', { heading: 'Extended team', members: [person(7, 'Managing Director'), person(8, 'Business Development Manager')], background: 'plain' }),
			blok('team_section', {
				heading: 'Board of directors',
				members: [person(9, 'Chair of the Board'), person(10, 'Board Member'), person(11, 'Board Member'), person(12, 'Board Member'), person(13, 'Board Member')],
				background: 'tinted',
			}),
		],
		{ seo_title: 'Organisation', seo_description: 'Placeholder meta description for the organisation page.' },
	),

	page(
		'Our companies',
		'our-companies',
		[
			hero('Our companies', 'companies'),
			intro('The group consists of seven business units. Placeholder intro copy.'),
			blok('company_list', {
				companies: COMPANIES.map(([name, key, url]) =>
					blok('company', {
						name,
						logo: img(`company-${key}`, name),
						body: doc(p(`${name}: ${LOREM_LONG}`)),
						buttons: [url ? button(`Visit ${name}`, toUrl(url, '_blank')) : button('Contact', toEmail('info@example.com'))],
					}),
				),
			}),
		],
		{ seo_title: 'Our companies', seo_description: 'Placeholder meta description for the companies page.' },
	),

	page(
		'Sustainability',
		'sustainability',
		[
			hero('Sustainability', 'sustainability'),
			intro('Sustainability is fundamental to how the group operates. Placeholder intro copy.'),
			blok('card_grid', {
				heading: '',
				intro: 'The sustainability work rests on three areas. Placeholder intro.',
				cards: [
					blok('icon_card', { icon: img('icon-planet', ''), heading: 'Planet', text: LOREM_LONG }),
					blok('icon_card', { icon: img('icon-society', ''), heading: 'Society', text: LOREM_LONG }),
					blok('icon_card', { icon: img('icon-people', ''), heading: 'People', text: LOREM_LONG }),
				],
				background: 'tinted',
			}),
			blok('rich_text', {
				body: doc(h(4, 'ESG model'), image('esg-model', 'ESG model placeholder'), p('For more information, see:'), p(a('Sustainability report (placeholder link)', '#')), p(a('Hållbarhetsrapport (placeholder link)', '#'))),
				columns: 'one',
				max_width: 'wide',
				background: 'plain',
			}),
		],
		{ seo_title: 'Sustainability', seo_description: 'Placeholder meta description for the sustainability page.' },
	),

	{ name: 'Press', full_slug: 'press', is_folder: true },
	{
		name: 'Press releases',
		full_slug: 'press/',
		is_startpage: true,
		content: {
			component: 'page',
			seo_title: 'Press releases',
			seo_description: 'Placeholder meta description for the press page.',
			body: [
				hero('Press releases', 'press'),
				blok('press_list', {
					heading: '',
					intro: 'Latest press releases. This list will be fed by an external press API later.',
					limit: '10',
					subscribe_label: 'Subscribe to upcoming press releases',
					subscribe_link: toUrl('#'),
				}),
			],
		},
	},
	...[
		['2026-11-20', 'Press release headline placeholder one'],
		['2026-09-04', 'Press release headline placeholder two'],
		['2026-05-15', 'Press release headline placeholder three'],
		['2026-02-02', 'Press release headline placeholder four'],
	].map(([date, title], i) => ({
		name: title,
		full_slug: `press/placeholder-${i + 1}`,
		published_at: `${date}T08:00:00.000Z`,
		content: {
			component: 'press_release',
			title,
			date: `${date} 08:00`,
			summary: 'One-paragraph summary placeholder for this press release.',
			image: img(`press-${String(i + 1).padStart(2, '0')}`),
			body: doc(p(LOREM_LONG), p(LOREM_LONG), h(4, 'For further information'), p('Contact placeholder, ', a('info@example.com', 'info@example.com', 'email'))),
		},
	})),

	page(
		'Privacy Policy',
		'privacy-policy',
		[
			blok('rich_text', {
				heading: 'Privacy Policy',
				body: doc(h(4, 'General Data Protection Regulation'), p(LOREM_LONG), h(5, 'Contact persons for customers'), p(LOREM_LONG), h(5, 'Contact persons for suppliers'), p(LOREM_LONG), h(5, 'Job applicants'), p(LOREM_LONG)),
				columns: 'one',
				max_width: 'narrow',
				background: 'plain',
			}),
		],
		{ seo_title: 'Privacy Policy' },
	),

	page(
		'Cookies',
		'cookies',
		[
			blok('rich_text', {
				heading: 'Cookies',
				body: doc(p(LOREM_LONG), h(4, 'Necessary cookies'), p(LOREM), h(4, 'Statistics cookies'), p(LOREM), h(4, 'Preference cookies'), p(LOREM), h(4, 'Marketing cookies'), p(LOREM), p('Read more in our ', a('Privacy Policy', 'privacy-policy', 'story'), '.')),
				columns: 'one',
				max_width: 'narrow',
				background: 'plain',
			}),
		],
		{ seo_title: 'Cookies' },
	),
];

for (const story of stories) {
	const file = story.full_slug.replace(/\/$/, '/index').replace(/\//g, '__') + '.json';
	writeFileSync(join(OUT, file), JSON.stringify(story, null, '\t') + '\n');
}
console.log(`wrote ${stories.length} stories to storyblok/stories`);
