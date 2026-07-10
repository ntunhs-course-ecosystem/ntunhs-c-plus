import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	output: 'export',
	// GitHub Pages project site 時需 basePath / assetPrefix（依 repo 名稱設定）
	images: { unoptimized: true },
};

export default nextConfig;
