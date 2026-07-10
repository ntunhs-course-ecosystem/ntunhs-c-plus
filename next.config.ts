import type { NextConfig } from 'next';

/** GitHub Pages project site：ntunhs-course-ecosystem.github.io/ntunhs-c-plus */
const basePath = '/ntunhs-c-plus';

const nextConfig: NextConfig = {
	output: 'export',
	basePath,
	assetPrefix: basePath,
	images: { unoptimized: true },
};

export default nextConfig;
