/** 與 next.config basePath 同步，供 metadata / 靜態資源路徑組裝 / Keep in sync with next.config basePath */
export const siteBasePath = '/ntunhs-c-plus' as const;

export function withBasePath(path: string): string {
	const normalized = path.startsWith('/') ? path : `/${path}`;
	return `${siteBasePath}${normalized}`;
}
