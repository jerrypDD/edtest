import { Inter } from 'next/font/google';

/**
 * Inter stands in for the brand's licensed sans. To use the licensed files,
 * replace this with `localFont` from `next/font/local` pointing at the font
 * files and keep the `--font-inter` variable name, which tokens.css reads.
 */
export const fontSans = Inter({
	subsets: ['latin'],
	weight: ['300', '400', '500'],
	variable: '--font-inter',
	display: 'swap',
});
