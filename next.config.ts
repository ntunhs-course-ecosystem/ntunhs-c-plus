import type { NextConfig } from 'next';

import { siteBasePath as basePath } from './lib/site-path';

/** GitHub Pages project site：ntunhs-course-ecosystem.github.io/ntunhs-c-plus */

const nextConfig: NextConfig = {
	output: 'export',
	basePath,
	assetPrefix: basePath,
	images: { unoptimized: true },
};

export default nextConfig;
