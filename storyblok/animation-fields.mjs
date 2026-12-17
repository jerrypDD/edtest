/**
 * Animation fields shared by every animated section. Mirrors
 * src/lib/animation.ts (names, easings and defaults must stay in sync).
 */
const option = (name, value) => ({ name, value });

export const animationFields = {
	animation: {
		type: 'option',
		display_name: 'Animation',
		default_value: 'fade-up',
		description: 'How the section appears when it scrolls into view.',
		options: [
			option('None', 'none'),
			option('Fade', 'fade'),
			option('Fade up', 'fade-up'),
			option('Fade down', 'fade-down'),
			option('Fade in from left', 'fade-left'),
			option('Fade in from right', 'fade-right'),
			option('Scale in', 'scale'),
		],
	},
	animation_duration: { type: 'number', display_name: 'Duration (ms)', default_value: '700', description: 'Default 700.' },
	animation_delay: { type: 'number', display_name: 'Delay (ms)', default_value: '0' },
	animation_easing: {
		type: 'option',
		display_name: 'Easing',
		default_value: 'smooth',
		options: [option('Smooth', 'smooth'), option('Ease out', 'ease-out'), option('Linear', 'linear')],
	},
	animation_stagger: {
		type: 'number',
		display_name: 'Stagger between items (ms)',
		default_value: '80',
		description: 'Extra delay added per item in grids and lists. Default 80.',
	},
	animation_threshold: {
		type: 'number',
		display_name: 'Visible share before it starts (0–1)',
		default_value: '0.15',
		description: '0.15 starts when 15% of the section is visible.',
	},
	animation_repeat: { type: 'boolean', display_name: 'Replay every time it scrolls into view', default_value: false },
};

export const animationTab = {
	'tab-animation': { type: 'tab', display_name: 'Animation', keys: Object.keys(animationFields) },
};
