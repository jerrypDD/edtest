#!/usr/bin/env node
/**
 * Writes the seed stories to storyblok/stories/*.json. The copy and images
 * are the live site's (eduvivagroup.com); the press releases come from the
 * MFN feed at runtime. Re-run after editing this file: `node storyblok/seed.mjs`.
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
const italic = (text) => textNode(text, [{ type: 'italic' }]);
const a = (text, href, linktype = 'url') => textNode(text, [{ type: 'link', attrs: { href, linktype, target: linktype === 'url' ? '_blank' : null } }]);
const h = (level, text) => ({ type: 'heading', attrs: { level }, content: [textNode(text)] });
const image = (name, alt) => ({ type: 'image', attrs: { src: `/placeholders/${name}.svg`, alt } });
const doc = (...content) => ({ type: 'doc', content });
const ul = (...items) => ({ type: 'bullet_list', content: items.map((text) => ({ type: 'list_item', content: [p(text)] })) });

const button = (label, link, variant = 'primary') => ({ component: 'button', _uid: uid('btn'), label, link, variant });
const navLink = (label, link, icon) => ({ component: 'nav_link', _uid: uid('nav'), label, link, ...(icon ? { icon } : {}) });
const blok = (component, fields) => ({ component, _uid: uid(component), ...fields });
const page = (name, slug, body, seo = {}) => ({ name, full_slug: slug, content: { component: 'page', body, ...seo } });

/* ---------- shared copy ---------- */

const EMAIL = 'info@eduviva.com';
/** Eduviva Group AB at MFN; mirrors DEFAULT_FEED_ID in src/lib/mfn.ts. */
const MFN_FEED_ID = '77f7278b-29eb-40ff-81c8-c554efe48e61';

const COMPANIES = [
	{
		name: 'Lekolar',
		key: 'lekolar',
		button: ['Visit Lekolar', toUrl('https://www.lekolar.se/', '_blank')],
		body: 'Lekolar, headquartered in Osby, Sweden, is the Nordic market leader in learning materials and learning spaces for educators. With heritage in Brio, Lekolar became an independent company in 2004. The company currently offers more than 40,000 products across two main business areas. The “Learn, Create & Play” business area providing educational material whereas “Learning Spaces” offers furniture for educational environments as well as playground equipment and outdoor products.',
	},
	{
		name: 'Heutink',
		key: 'heutink',
		button: ['Visit Heutink', toUrl('https://www.heutink.nl/', '_blank')],
		body: 'Heutink, headquartered in Nijverdal, Netherland, was founded in 1911 and is the Dutch market leader in learning materials and learning spaces for educators. Through its subsidiaries and well known brands like Educo and Nienhuis Montessori, the company offers a comprehensive range of educational tools and resources to the domestic market as well as internationally with sales in over 80 countries.',
	},
	{
		name: 'Baert',
		key: 'baert',
		button: ['Visit Baert', toUrl('https://www.baert.com/', '_blank')],
		body: 'Baert and its associated brands like Interoffice & Hageland Educatief, is a leading Belgian provider of educational products, learning materials, and furniture for schools and childcare environments. With more than a century of experience, Baert supports educators with high-quality solutions that inspire learning, creativity, and development. Headquartered in Ternat, Belgium, the company has built a strong position in the education sector through its broad offering, deep expertise, and close customer relationships.',
	},
	{
		name: 'TTS Group',
		key: 'tts',
		button: ['Visit TTS', toUrl('https://www.tts-group.co.uk/', '_blank')],
		body: 'TTS Group, headquartered in Nottinghamshire, England was founded in 1985 and is a leading provider of educational resources and learning environments for schools, nurseries, and early years settings. Through its strong portfolio of own developed products, TTS offers a comprehensive range of products, services and expertise that support teaching, learning and child development. Serving educators across the UK and internationally, TTS is committed to innovation, quality and helping create inspiring environments where children can learn, develop and thrive.',
	},
	{
		name: 'Eduviva International',
		key: 'eduviva-international',
		button: ['Contact', toEmail(EMAIL)],
		body: "Eduviva International is the group's dedicated international business, uniting the strengths of TTS, Heutink International and Playbox to serve educational and retail markets around the world. With exports to over 100 countries, Eduviva International provides a comprehensive range of art & craft, learning materials, educational resources and classroom solutions, helping retailers & educators to create inspiring, engaging and effective learning environments either at home or in the classroom. Backed by decades of expertise and a portfolio of renowned brands, the business is committed to spark the passion to create and the joy to learn globally.",
	},
	{
		name: 'Panduro',
		key: 'panduro',
		button: ['Visit Panduro', toUrl('https://panduro.com/', '_blank')],
		body: 'Panduro, headquartered in Malmö, Sweden, was founded when members of the Panduro family began manufacturing souvenirs and jewelry in post-war Denmark. The business expanded and began selling hobby materials to the public sector. In 1955 the first store was opened in Copenhagen, Denmark. Today, Panduro and its Benelux subsidiary Pipoos are market leaders of arts & crafts material with more than 100 stores and online sales across seven markets.',
	},
	{
		name: 'Pulebo',
		key: 'pulebo',
		button: ['Contact', toEmail(EMAIL)],
		body: 'Our subsidiary Pulebo, based in Hangzhou, China is responsible for the Group’s sourcing in Asia. Through its sophisticated network of suppliers, Pulebo offers direct sourcing opportunities across Asia for all Business Units of the Group. The organization consist of a team of more than 25 people specialized in supply chain management, carrying out tasks throughout the full value chain such as risk assessments, quality control and freight consolidation which offers great value to all units of the group.',
	},
];

const NAV = [
	['About us', 'about-us'],
	['Organisation', 'organisation'],
	['Our companies', 'our-companies'],
	['Sustainability', 'sustainability'],
	['Press', 'press'],
	['Careers', 'careers'],
];

const person = (name, role, bio) =>
	blok('person', {
		photo: img(`person-${name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-')}`, name),
		name,
		role,
		bio: doc(p(bio)),
	});

const hero = (heading, imageName) => blok('hero_sub', { heading, image: img(`hero-${imageName}`, ''), overlay: 'none' });
const intro = (text) => blok('intro_text', { text, align: 'center' });

const GROUP_MANAGEMENT = [
	person(
		'David Persson',
		'Eduviva Group CEO',
		'David has been the CEO of the Group since 2015. He has previous experience from various senior positions including roles as CFO for Capio Sweden and Eltel Group, as a private equity investor for 3i, as a Management Consultant for the Boston Consulting Group and The Parthenon Group.',
	),
	person(
		'Max Bokander',
		'Eduviva Group CFO',
		'Max has been the CFO of the Group since 2026. He has previous experience from various senior finance positions including roles as CFO for Midsona (publ), Vice President Finance & Business Control at Trelleborg Group and senior positions at ST-Ericsson, Skanska and Tetra Pak.',
	),
	person(
		'Mattias Johansson',
		'Lekolar MD',
		'Mattias has been the Managing Director of Lekolar since 2023 and has had several roles in the company e.g., Country Manager and Business Area Manager. He has previous experience as Strategy Consultant for Accenture and from the energy and utility sector, working with financial trading, M&A, strategy and business development.',
	),
	person('Marcel Heuver', 'Heutink MD', 'Coming Soon'),
	person(
		'Celiné Maréchal',
		'Baert MD',
		'Céline has been the Managing Director of Baert since October 2026. She joined the company in 2024 to lead the handover of customers and products following the takeover of Maréchal BV, and subsequently served as Head of Purchase and member of the management team. Previously, she ran the family-owned wholesaler Maréchal BV together with her family for 15 years, with responsibility for purchasing, sales, logistics, e-commerce and HR. She started her career as an accountant.',
	),
	person(
		'Richard Wildgoose',
		'TTS MD | Eduviva Int. & HoB MD',
		'Richard is the Managing Director at TTS and Eduviva Group for House of Brands, B2B and International since 2026. He has extensive experience in the education sector, both in the UK and Internationally, having held senior positions as Managing Director at Commercial Services Group and International Director at RM Plc.',
	),
	person(
		'Philip Mossinger',
		'Panduro MD',
		'Philip has been the Managing Director of Panduro since 2024. He has previous experience from various senior marketing positions at CDON, as well as business development within the e-commerce and software engineering industry. Most recently, he served as CMO and Vice President at Panduro.',
	),
	person(
		'Jinny Wang',
		'Pulebo MD & Head of Purchasing Asia',
		'Jinny has been the Managing Director of Pulebo Hangzhou since 2018 and acts as the Group head of sourcing in Asia. She has extensive experience in supply chain management, including strategic procurement and optimization, trade compliance, quality and risk management and multicultural negotiation. Before joining, she was the CEO of Bergdala Glasbruk.',
	),
	person(
		'Hanna Bremander',
		'Eduviva Group CSO (Parental Leave)',
		'Hanna holds the position of Chief Sustainability Officer at Eduviva Group. She previously held the role of Nordic Sustainability Manager at Lekolar. She has over 10 years of experience in sustainability and ESG reporting, with a focus on regulatory compliance, sustainability strategy implementation, and sustainable product development.',
	),
	person(
		'Scarlett Roa',
		'Eduviva Group CSRO (Interim)',
		'Scarlett Roa is Interim Chief Sustainability & Risk Officer at Eduviva Group, where she also leads the Group’s work on product compliance & safety. She holds a Master of Laws and brings more than 20 years of experience in GRC, sustainability, and business development. Her previous senior roles include CSO positions at Svenska Spel, Gunnebo, and Samhall.',
	),
];

const EXTENDED_TEAM = [
	person(
		'Rickard Kemfors',
		'Playbox MD',
		'Rickard has been the CEO of Playbox since September 2025. He brings more than 25 years of experience in the Retail and Craft industry, mainly as CEO of Panduro Group. His career also includes roles as financial manager in Swedish and Danish companies. In addition, Rickard serves as a board member for various organizations.',
	),
	person(
		'David Oscarsson',
		'Business Development Manager',
		'David has been the M&A and Business Development Manager for the group since 2023. He has previous experience from various industries working as a management consultant for EY focusing on business transformation projects.',
	),
];

const BOARD = [
	person(
		'Catarina Fagerholm',
		'Chairman of the Board',
		'Catarina has extensive experience from the consumer goods and retail industry as well as construction and healthcare operations. She has had several senior positions within multiple companies, most recently as CEO of Instru Optiikka and previously as CEO of BSH Kodinkoneet Ltd. Currently, Catarina is also a board member of Attendo, Nobia, Byggmax, and CapMan.',
	),
	person(
		'Daniel de Jonge',
		'Board Member',
		'Daniel has extensive experience from the consumer goods and retail industry. He has had several senior positions, most recently as board member and Chief Commercial Officer at Heutink, and previously as Managing Director for key European markets at Heineken. In addition to his strong commercial track record, Daniel has a proven ability to build high-performing teams in both B2B and B2C sectors.',
	),
	person(
		'Mimmi Hedelin',
		'Board Member',
		'Mimmi is Senior Investment Director at Nalka since 2019. She has previous experience as management consultant, different roles within M&A, strategy and business development from large corporate and as entrepreneur and CEO of a renewable energy company, and most recently as Investment Manager at Industrifonden with several board positions. Currently, Mimmi is also a board member of Certego.',
	),
	person(
		'Mats Jönsson',
		'Board Member',
		'Mats has extensive experience from the construction and facility services sectors. He has had several senior positions within multiple companies, most recently as CEO and Group President at Coor Service Management and previously as Business Unit Director at Skanska Services. Currently, Mats is also the chairman of Bonava and board member in NCC and Assemblin Caverion Group.',
	),
	person(
		'Fredrik Karlsson',
		'Board Member',
		'Fredrik has extensive experience from the private equity and business services sector. He has had several senior positions within multiple companies, most recently as Partner and Manager of 3i global sector team and previously as Director within corporate finance at Volvo. Currently, Fredrik is also a board member of Capillary Flow and Norva24.',
	),
	person(
		'Max Odqvist',
		'Board Member',
		'Max is an Investment Manager at Nalka since 2022. Max holds previous experience from leading the company Capillary, but also various short-term roles at e.g. Mölnlycke Health Care. Currently, Max also serves on the Board of Nalka portfolio company Uniwater.',
	),
	person(
		'Per Strömberg',
		'Board Member',
		'Per has extensive experience from the consumer goods and retail industry. He has had several senior positions within multiple companies, most recently as CEO of ICA Gruppen and previously as CEO of Lantmännen ekonomisk förening. Currently, Per is also a board member of Nordea and Ica Gruppen.',
	),
];

const RIGHTS =
	'You have the right to request from Eduviva access to personal data stored about you and to have these corrected if they are incorrect. Under certain conditions, you can request that personal data be deleted, that the processing of the personal data is limited and, under certain conditions, you have the right to object to processing. In some cases, you can request that certain data be transferred in machine-readable condition to another personal data controller.';
const AUTOMATIC_PROCESSING = 'Personal data that may appear about you in e-mail messages, web traffic, saved documents, etc. will necessarily be processed automatically in our IT systems.';
const emailLink = () => a(EMAIL, EMAIL, 'email');

/* ---------- stories ---------- */

const stories = [
	{
		name: 'Site settings',
		full_slug: 'settings',
		content: {
			component: 'site_settings',
			site_name: 'Eduviva Group',
			logo: img('logo', 'Eduviva Group'),
			logo_inverted: img('logo-inverted', 'Eduviva Group'),
			nav_links: NAV.map(([label, slug]) => navLink(label, toStory(slug))),
			footer_columns: [blok('footer_column', { heading: '', links: NAV.map(([label, slug]) => navLink(label, toStory(slug))) })],
			email: EMAIL,
			phone: '+46 479 198 00',
			contact_lines: 'Eduviva Group AB\nBox 170\n283 23 Osby\nSweden',
			social_links: [navLink('LinkedIn', toUrl('https://www.linkedin.com/company/eduviva-group-ab', '_blank'), 'linkedin')],
			legal_links: [navLink('Privacy Policy', toStory('privacy-policy')), navLink('Cookies', toStory('cookies'))],
			copyright: '© 2024 Eduviva Group',
		},
	},

	page(
		'Home',
		'home',
		[
			blok('hero_home', { heading: 'Joyful learning and passionate creativity', image: img('hero-home'), overlay: 'none' }),
			intro(
				'Eduviva Group is a leading European player in the educational and arts & crafts sectors. Our business units are clear market leaders across the Nordic and Benelux countries.',
			),
			blok('text_image', {
				heading: 'Here for the future',
				body: doc(
					p(
						'"We have obtained our market leading position together and we are firmly committed to our mission ',
						italic('to spark the passion to create and the joy to learn'),
						'. However, our achievements to date are easily eclipsed by the opportunities that lie ahead of us. I look forward to our continued journey towards a blossoming future."',
					),
					p(bold('David Persson'), ', Eduviva Group CEO'),
				),
				buttons: [button('Read more', toStory('about-us'))],
				image: img('home-future'),
				image_side: 'right',
				background: 'tinted',
			}),
			blok('logo_grid', {
				heading: 'Our companies',
				items: COMPANIES.map(({ name, key }) => blok('logo_item', { image: img(`company-${key}-tile`, name), label: '', link: toStory('our-companies') })),
				buttons: [button('Read more', toStory('our-companies'))],
			}),
			blok('text_image', {
				heading: 'Committed to sustainability',
				body: doc(
					p(
						'We are committed to understanding the full impact of our actions and products so we can make informed decisions and act accordingly. While we are proud of what we have accomplished so far, our journey doesn’t end here. We are continuously working to enhance and advance our sustainability efforts.',
					),
				),
				buttons: [button('Read more', toStory('sustainability'))],
				image: img('home-sustainability'),
				image_side: 'left',
				background: 'tinted',
			}),
		],
		{
			seo_title: 'Home',
			seo_description:
				'Eduviva, headquartered in Osby, Sweden, is a leading European player in the education, arts, and crafts sectors. Its subsidiaries—Lekolar, Heutink, Panduro, and Playbox—are market leaders in their respective markets across the Nordics and Benelux countries.',
		},
	),

	page(
		'About us',
		'about-us',
		[
			hero('About us', 'about'),
			intro(
				"The name Eduviva connotes 'education' and the Latin word 'viva', reflecting our core business, which aims to inspire playful learning and passionate creativity.",
			),
			blok('rich_text', {
				body: doc(
					p(
						'Eduviva Group, a leading actor in the educational and arts & crafts sectors, provides solutions for creative and playful learning to educators and consumers. Over the past decade we have grown organically and via strategic acquisitions and expanded from the Nordics into continental Europe.',
					),
					p(
						'By combining a decentralised structure with a group wide collaboration model, we promote entrepreneurial responsibility and innovation, whilst maximising economies of scale and thus creating a strong platform for continuous growth. Additionally, through our decentralised model, we honour the extensive history and strong positions of our business units and the context of the group provides them with even better opportunities to thrive individually.',
					),
					p(
						'The role of our central organisation is to support the businesses in coordination of cross-unit collaboration projects and continuously develop the group’s overall business via acquisitions and strategic, long-term improvements to achieve the vision of becoming the largest, most important source of inspirational and sustainable solutions for creative and playful learning.',
					),
					p(
						'Eduviva Group consist of four business units with most of its business centred around the Nordic and Benelux countries with sales office in America as well as production and sourcing capabilities in Asia. In total, the group has more than 2 000 co-workers worldwide.',
					),
				),
				columns: 'two',
				max_width: 'wide',
				background: 'tinted',
			}),
			blok('text_image', {
				heading: 'Mission',
				body: doc(
					p(bold('To spark the passion to create and joy to learn, for everyone to thrive and blossom.')),
					p(
						'We aim to inspire a lifelong love of learning and creativity, empowering individuals to reach their fullest potential. This acts as a meaningful incentive for everyone working in our group.',
					),
				),
				image: img('about-mission'),
				image_side: 'right',
				background: 'plain',
			}),
			blok('text_image', {
				heading: 'Vision',
				body: doc(
					p(bold('To be Europe’s largest, most important source of inspirational and sustainable solutions for creative and playful learning.')),
					p(
						'We believe that optimal learning and creativity are achieved in a safe and inspiring environment, and we want to provide everyone with the opportunity to blossom in such an environment.',
					),
				),
				image: img('about-vision'),
				image_side: 'left',
				background: 'plain',
			}),
			blok('card_grid', {
				heading: 'Values',
				intro: 'The group has three core values influencing all our actions. They are reflected by our business units, supplemented with their company-specific values.',
				cards: [
					blok('icon_card', {
						icon: img('icon-entrepreneurship', ''),
						heading: 'Entrepreneurship',
						text: 'We utilise the power of decentralised responsibility. By having the mandate to solve everyday problems and accountability for result, we encourage continuous improvement, cultivating a corporate culture that both attracts and retains talent.',
					}),
					blok('icon_card', {
						icon: img('icon-team-play', ''),
						heading: 'Team play',
						text: 'We believe we are stronger together and we are not afraid to ask for help – be so from colleagues in the team, across business units and borders. By working together, we can unlock our collective capabilities and maximise our collaboration benefits and strengths.',
					}),
					blok('icon_card', {
						icon: img('icon-have-fun', ''),
						heading: 'Have fun',
						text: 'We are convinced that people perform better in a positive, joyful work environment and we strive for a safe, supportive corporate culture in which initiative is expected, mistakes are tolerated, and learning emphasised.',
					}),
				],
				background: 'tinted',
			}),
		],
		{
			seo_title: 'Vision & Mission',
			seo_description:
				'Eduviva refers to the English word for "education" and the Latin word for "living." It subtly hints at our core business, which aims to inspire lifelong learning and passionate creativity. The group was previously named Lekolar Group.',
		},
	),

	page(
		'Organisation',
		'organisation',
		[
			hero('Organisation', 'organisation'),
			intro('Meet the management team. Together they shape the overall strategic direction, promote collaboration and drive growth across Eduviva Group.'),
			blok('team_section', { heading: 'Group Management', members: GROUP_MANAGEMENT, background: 'tinted' }),
			blok('team_section', { heading: 'Extended Team', members: EXTENDED_TEAM, background: 'plain' }),
			blok('team_section', { heading: 'Board of Directors', members: BOARD, background: 'tinted' }),
		],
		{ seo_title: 'Organisation', seo_description: 'Meet Eduvivas team, management and board members.' },
	),

	page(
		'Our companies',
		'our-companies',
		[
			hero('Our companies', 'companies'),
			intro(
				'The Eduviva Group consists of seven business units; Lekolar, Heutink, Baert, TTS, Eduviva International, Panduro and Pulebo. Together we have more than 2 000 co-workers worldwide.',
			),
			blok('company_list', {
				companies: COMPANIES.map(({ name, key, body, button: [label, link] }) =>
					blok('company', { name, logo: img(`company-${key}`, name), body: doc(p(body)), buttons: [button(label, link)] }),
				),
			}),
		],
		{
			seo_title: 'Our companies',
			seo_description: 'Our companies—Lekolar, Heutink, Panduro, and Playbox—are market leaders in their respective markets across the Nordics and Benelux countries.',
		},
	),

	page(
		'Sustainability',
		'sustainability',
		[
			hero('Sustainability', 'sustainability'),
			intro('Sustainability is fundamental to our operations. It’s about creating safe, high-quality and sustainable products and learning environments.'),
			blok('card_grid', {
				heading: '',
				intro: 'Eduviva Group’s sustainability work is based on three overarching areas and reflects our ambition for a fair and sustainable value chain and passionate co-workers.',
				cards: [
					blok('icon_card', {
						icon: img('icon-blossoming-planet', ''),
						heading: 'Blossoming planet',
						text: 'We strive for circularity and ensuring a sustainable practice, taking responsibility for our environmental footprint and to reducing our emissions.',
					}),
					blok('icon_card', {
						icon: img('icon-blossoming-society', ''),
						heading: 'Blossoming society',
						text: 'We strive to create a better society by conducting ethical and responsible business throughout our value chain and by making direct social impact via our presence around the globe.',
					}),
					blok('icon_card', {
						icon: img('icon-blossoming-co-workers', ''),
						heading: 'Blossoming co-workers',
						text: 'Our co-workers are our greatest asset, and we enable them to thrive as individuals and collectively by empowerment and a tolerant learning environment.',
					}),
				],
				background: 'tinted',
			}),
			blok('rich_text', {
				body: doc(
					h(4, 'Eduviva ESG model'),
					image('esg-model', 'Eduviva ESG model'),
					p('For more information about our sustainability journey, please see:'),
					p(
						a(
							'Hållbarhetsrapport Eduviva Group 2025',
							'https://cdn.prod.website-files.com/6729f8f92520358e08dd1973/69e75c117a4a2f6b4630fb5f_Eduviva%20Group%20H%C3%A5llbarhetsrapport%202025%20SE.pdf',
						),
					),
					p(
						a(
							'Sustainability Report Eduviva Group 2025',
							'https://cdn.prod.website-files.com/6729f8f92520358e08dd1973/69e75c11f27077440543d711_Eduviva%20Group%20Sustainability%20report%202025%20ENG.pdf',
						),
					),
				),
				columns: 'one',
				max_width: 'wide',
				background: 'plain',
			}),
		],
		{
			seo_title: 'Sustainability',
			seo_description:
				'At Eduviva, we’ve been working on sustainability for many years. Sustainability work is much more than a hygiene factor for us and we do significantly more than the law requires.',
		},
	),

	{ name: 'Press', full_slug: 'press', is_folder: true },
	{
		name: 'Press releases',
		full_slug: 'press/',
		is_startpage: true,
		content: {
			component: 'page',
			seo_title: 'Press releases',
			seo_description: 'Read the latest press releases from Eduviva.',
			body: [
				hero('Press releases', 'press'),
				blok('press_list', {
					heading: '',
					intro: '',
					feed_id: MFN_FEED_ID,
					show_search: true,
					show_filters: true,
					page_size: '10',
					subscribe_label: 'Subscribe to upcoming press releases.',
					subscribe_link: toUrl('https://lekolar-new-web.webflow.io/subscribe', '_blank'),
				}),
			],
		},
	},

	{ name: 'Careers', full_slug: 'careers', is_folder: true },
	{
		name: 'Careers',
		full_slug: 'careers/',
		is_startpage: true,
		content: {
			component: 'page',
			seo_title: 'Careers',
			seo_description: 'Open positions across the Eduviva group.',
			body: [
				hero('Careers', 'organisation'),
				intro(
					'Eduviva brings together companies that share a belief in joyful learning and creative play. If you want to help shape how children learn and grow, we would love to hear from you.',
				),
				blok('job_list', {
					heading: 'Open positions',
					intro: '',
					empty_text: 'There are no open positions right now.',
					show_filters: true,
				}),
			],
		},
	},
	...[
		{
			slug: 'key-account-manager-lekolar',
			title: 'Key Account Manager, Public Sector',
			department: 'Sales',
			location: 'Osby, Sweden',
			employment_type: 'full-time',
			deadline: '2027-01-31 23:59',
			summary:
				'Own and grow our relationships with municipalities and school groups across southern Sweden, as part of the Lekolar sales team.',
			body: doc(
				p(
					'Lekolar is the Nordic market leader in products for preschools and schools, and part of Eduviva Group. We are looking for a Key Account Manager who wants to build long-term partnerships with the public sector and help more children get access to inspiring learning environments.',
				),
				h(4, 'What you will do'),
				ul(
					'Manage and develop a portfolio of municipal and school group accounts in Skåne, Blekinge and Småland.',
					'Lead tender responses together with our bid team and follow up on framework agreements.',
					'Present our learning environment concepts to principals, procurement officers and educators.',
					'Work closely with product, logistics and customer service to deliver on what we promise.',
				),
				h(4, 'Who you are'),
				ul(
					'Three or more years in B2B sales, ideally towards the public sector or education.',
					'Comfortable with public procurement and framework agreements.',
					'Fluent in Swedish and confident in English.',
					'Driving licence and willingness to travel within the region two to three days a week.',
				),
				h(4, 'What we offer'),
				p(
					'A permanent, full-time position based at our head office in Osby, with flexible working and a company car. You join a team of twelve account managers and report to the Sales Director Sweden. Collective agreement, occupational pension and wellness allowance apply.',
				),
				h(4, 'How to apply'),
				p(
					'Send your CV and a short cover letter by 31 January 2027. We interview on a rolling basis, so apply early. Questions about the role can be directed to the Sales Director Sweden via the contact address below.',
				),
			),
		},
		{
			slug: 'supply-chain-planner-heutink',
			title: 'Supply Chain Planner',
			department: 'Supply Chain',
			location: 'Nijverdal, Netherlands',
			employment_type: 'full-time',
			deadline: '2027-02-15 23:59',
			summary:
				'Plan purchasing and stock for our European distribution centre so that schools and retailers always find what they need.',
			body: doc(
				p(
					'Heutink supplies educational materials and furniture to schools and childcare across the Netherlands and Belgium, and runs one of the largest distribution centres in Eduviva Group. As Supply Chain Planner you keep availability high and working capital under control.',
				),
				h(4, 'What you will do'),
				ul(
					'Create purchase orders and replenishment plans for around 4,000 stock-keeping units.',
					'Monitor supplier lead times and delivery performance and act on deviations.',
					'Forecast seasonal demand together with sales and marketing, especially ahead of the school year.',
					'Improve planning parameters and reporting in our ERP system.',
				),
				h(4, 'Who you are'),
				ul(
					'A degree in logistics, supply chain or business, or equivalent experience.',
					'Two or more years in planning or purchasing in wholesale or retail.',
					'Strong with data: Excel at an advanced level, experience with ERP and BI tools.',
					'Fluent in Dutch and English.',
				),
				h(4, 'What we offer'),
				p(
					'A full-time position, 38 hours a week, at our site in Nijverdal with the option to work from home two days a week. Salary according to the Dutch wholesale collective agreement, 25 holiday days, pension scheme and a travel allowance.',
				),
				h(4, 'How to apply'),
				p('Apply with your CV by 15 February 2027. The first interview takes place in Nijverdal, the second online with the Supply Chain Manager and the HR Business Partner.'),
			),
		},
		{
			slug: 'store-manager-panduro-malmo',
			title: 'Store Manager, Panduro Malmö',
			department: 'Retail',
			location: 'Malmö, Sweden',
			employment_type: 'full-time',
			deadline: '2027-01-24 23:59',
			summary: 'Lead the team and the daily operation of our Panduro store in central Malmö, and make it the most inspiring creative store in the city.',
			body: doc(
				p(
					'Panduro is Scandinavia’s leading hobby and craft chain, with stores across Sweden, Denmark and Norway, and part of Eduviva Group. Our store in Malmö is one of our largest, with a team of eight and a loyal customer base of crafters, teachers and families.',
				),
				h(4, 'What you will do'),
				ul(
					'Run the store day to day: staffing, scheduling, sales follow-up and stock.',
					'Coach and develop a team of eight sales associates.',
					'Plan the store’s workshops and seasonal campaigns together with our marketing team.',
					'Ensure a store that is well merchandised, tidy and inspiring every single day.',
				),
				h(4, 'Who you are'),
				ul(
					'Experience leading a retail team, preferably as store or assistant store manager.',
					'A genuine interest in crafts and creativity, and the ability to pass it on.',
					'Structured, commercial and calm when it is busy.',
					'Fluent in Swedish; other Nordic languages are a plus.',
				),
				h(4, 'What we offer'),
				p(
					'A permanent full-time position with a fixed monthly salary plus store bonus. Working hours vary between weekdays and weekends. Staff discount, collective agreement and wellness allowance apply.',
				),
				h(4, 'How to apply'),
				p('Send your application by 24 January 2027. Start date by agreement, ideally in March.'),
			),
		},
		{
			slug: 'junior-product-designer-tts',
			title: 'Junior Product Designer',
			department: 'Product Development',
			location: 'Nottingham, United Kingdom',
			employment_type: 'temporary',
			deadline: '2027-03-01 23:59',
			summary: 'A 12-month placement in the TTS product team, designing hands-on educational resources used by primary schools across the UK and internationally.',
			body: doc(
				p(
					'TTS designs and makes educational resources for early years and primary schools and joined Eduviva Group in 2026. Our product team in Nottingham develops over 400 new products a year, from outdoor play equipment to classroom maths manipulatives.',
				),
				h(4, 'What you will do'),
				ul(
					'Turn briefs from our education specialists into concepts, sketches and 3D models.',
					'Prepare technical specifications and artwork for our manufacturing partners.',
					'Join school visits and user testing sessions and feed what you learn back into the design.',
					'Support the senior designers with sample reviews and packaging.',
				),
				h(4, 'Who you are'),
				ul(
					'A recent graduate in product or industrial design, or in your placement year.',
					'Confident with SolidWorks or similar CAD software and Adobe Creative Suite.',
					'Curious about how children learn and play.',
					'Eligible to work in the UK.',
				),
				h(4, 'What we offer'),
				p(
					'A 12-month fixed-term contract starting September 2027, salary £24,000, 25 days holiday plus bank holidays and a hybrid pattern of three office days a week. Many of our placement designers have gone on to permanent roles with us.',
				),
				h(4, 'How to apply'),
				p('Apply by 1 March 2027 with your CV and a portfolio of up to ten pages.'),
			),
		},
	].map(({ slug, title, department, location, employment_type, deadline, summary, body }) => ({
		name: title,
		full_slug: `careers/${slug}`,
		published_at: '2026-12-17T08:00:00.000Z',
		content: {
			component: 'job_position',
			title,
			department,
			location,
			employment_type,
			deadline,
			summary,
			body,
			apply_link: toEmail(EMAIL),
			apply_label: 'Apply now',
			seo_description: summary,
		},
	})),

	page(
		'Privacy Policy',
		'privacy-policy',
		[
			blok('rich_text', {
				heading: 'Privacy Policy',
				body: doc(
					h(4, 'General Data Protection Regulation, GDPR'),
					p(
						'Below is information about how Eduviva handles personal data for you as a customer, supplier and for you who are looking for work with us. Scroll down to the section that applies to your role.',
					),
					h(4, 'Information on the processing of personal data'),
					h(5, 'Contact persons for CUSTOMER'),
					p(
						'Due to the fact that your employer ("Customer") entered into an agreement for the purchase of products from Eduviva AB ("Eduviva") and in connection with that provided your contact details to Eduviva, Eduviva will process personal data about you and is thus responsible for the data.',
					),
					p(
						'We will process personal data about you in order to be able to get in touch with the Customer and otherwise fulfill our obligations according to the agreement with the Customer. We will further process your personal data in order to send out marketing material etc. addressed to the Customer. We base this treatment on a balance of interests. The personal data that is processed is contact information such as name, email address and telephone number. The data is processed by relevant individuals within our sales and marketing organisation but also to the extent that our contacts relate to invoicing or the like by individuals within our finance department. You can contact Linda Sandin at ',
						emailLink(),
						' for any questions about the treatment.',
					),
					p(AUTOMATIC_PROCESSING),
					p('We will save your personal data during the time that you act as contact person for the Customer vis-à-vis us.'),
					p(RIGHTS),
					p('If you feel that we do not process your personal data correctly, you can file a complaint with the Data Protection Authority.'),
					h(4, 'Information on the processing of personal data'),
					h(5, 'Contact persons for SUPPLIER'),
					p(
						'Due to the fact that your employer (the "Supplier") entered into an agreement on deliveries to Eduviva AB ("Eduviva") and in connection with that provided your contact details to Eduviva, Eduviva will process personal data about you and is thus responsible for the data.',
					),
					p(
						'We will process personal data about you in order to be able to get in touch with the Supplier and otherwise fulfill our obligations according to the agreement with the Supplier. We will further process your personal data in order to send out marketing material etc. addressed to the Supplier. We base this treatment on a balance of interests. The personal data that is processed is contact information such as name, email address and telephone number. The data is processed by relevant individuals within our purchasing organisation but also to the extent that our contacts relate to invoicing or the like by individuals within our finance department. You can contact ',
						emailLink(),
						' for any questions regarding the treatment.',
					),
					p(AUTOMATIC_PROCESSING),
					p('We will save your personal data during the time that you act as contact person for the Supplier vis-à-vis us.'),
					p(RIGHTS),
					p('If you feel that we do not process your personal data correctly, you can file a complaint with the Swedish Data Protection Authority.'),
					h(4, 'Information on the processing of personal data'),
					h(5, 'For You as a JOB APPLICANT'),
					p(
						'Due to the fact that you submitted an application for service to Eduviva AB ("Eduviva"), Eduviva will process personal data about you and is thus the personal data controller for the data.',
					),
					p(
						'When you have submitted an application to us, we will process personal data about you in order to be able to assess your qualifications and to be able to contact you. We base this processing on a balancing of interests where our assessment is that our legitimate interest in carrying out the current processing of personal data outweighs your possible interests in the processing not taking place. The personal data that is processed is name, social security number, email address, telephone number and other information that you included in your application (such as grades, information about previous employment, etc.). The data is processed by our HR department and other relevant employees within Eduviva who participate in recruitment. You can contact the HR department at ',
						emailLink(),
						' if you have any questions about the treatment.',
					),
					p(AUTOMATIC_PROCESSING),
					p(
						'In the event that your application relates to an ongoing employment process, we will save your personal data during the process and 3 months thereafter. In the event that you have sent us an application that does not relate to an ongoing employment process, we will save the data for 6 months.',
					),
					p(RIGHTS),
					p('If you feel that we do not process your personal data correctly, you can file a complaint with the Swedish Data Protection Authority.'),
				),
				columns: 'one',
				max_width: 'narrow',
				background: 'plain',
			}),
		],
		{ seo_title: 'Privacy Policy', seo_description: 'Read our privacy policy.' },
	),

	page(
		'Cookies',
		'cookies',
		[
			blok('rich_text', {
				heading: 'Cookies',
				body: doc(
					p(
						'We use cookies to personalise content and ads, to provide social media features and to analyse our traffic. We also share information about your use of our site with our social media, advertising and analytics partners who may combine it with other information that you’ve provided to them or that they’ve collected from your use of their services.',
					),
					h(4, 'General cookies'),
					p("Cookies are small text files that can be used by websites to make a user's experience more efficient."),
					p(
						'The law states that we can store cookies on your device if they are strictly necessary for the operation of this site. For all other types of cookies we need your permission.',
					),
					p('This site uses different types of cookies. Some cookies are placed by third party services that appear on our pages.'),
					p('You can at any time change or withdraw your consent from the Cookie Declaration on our website.'),
					p('Learn more about who we are, how you can contact us and how we process personal data in our Privacy Policy.'),
					p('Learn more about who we are, how you can contact us and how we process personal data in our ', a('Privacy Policy', 'privacy-policy', 'story'), '.'),
					p('Please state your consent ID and date when you contact us regarding your consent.'),
					h(4, 'Necessary cookies'),
					p(
						'Necessary cookies help make a website usable by enabling basic functions like page navigation and access to secure areas of the website. The website cannot function properly without these cookies.',
					),
					h(4, 'Statistics cookies'),
					p('Statistic cookies help website owners to understand how visitors interact with websites by collecting and reporting information anonymously.'),
					h(4, 'Preference cookies'),
					p(
						'Preference cookies enable a website to remember information that changes the way the website behaves or looks, like your preferred language or the region that you are in.',
					),
					h(4, 'Marketing cookies'),
					p(
						'Marketing cookies are used to track visitors across websites. The intention is to display ads that are relevant and engaging for the individual user and thereby more valuable for publishers and third party advertisers.',
					),
					h(4, 'Unclassified cookies'),
					p('Unclassified cookies are cookies that we are in the process of classifying, together with the providers of individual cookies.'),
				),
				columns: 'one',
				max_width: 'narrow',
				background: 'plain',
			}),
		],
		{ seo_title: 'Cookies', seo_description: 'Read our privacy policy.' },
	),
];

for (const story of stories) {
	const file = story.full_slug.replace(/\/$/, '/index').replace(/\//g, '__') + '.json';
	writeFileSync(join(OUT, file), JSON.stringify(story, null, '\t') + '\n');
}
console.log(`wrote ${stories.length} stories to storyblok/stories`);
