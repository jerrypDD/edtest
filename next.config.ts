import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	cacheComponents: true,
	partialPrefetching: true,
	images: {
		remotePatterns: [{ protocol: 'https', hostname: 'a.storyblok.com' }],
	},
};

export default nextConfig;
