import localFont from 'next/font/local';

/** Neue Haas Grotesk Display, the brand sans: Light 300 and Roman 400 with their italics. */
export const fontSans = localFont({
	src: [
		{ path: './fonts/NeueHaasDisplay-Light.ttf', weight: '300', style: 'normal' },
		{ path: './fonts/NeueHaasDisplay-LightItalic.ttf', weight: '300', style: 'italic' },
		{ path: './fonts/NeueHaasDisplay-Roman.ttf', weight: '400', style: 'normal' },
		{ path: './fonts/NeueHaasDisplay-RomanItalic.ttf', weight: '400', style: 'italic' },
	],
	variable: '--font-neue-haas',
	display: 'swap',
});
