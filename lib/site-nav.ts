export type SiteNavItem = {
	href: string;
	label: string;
};

/** 全站 Header 導覽項目 / Site-wide header navigation items */
export const siteNavItems: readonly SiteNavItem[] = [
	{ href: '/', label: '課程查詢' },
	{ href: '/privacy-policy', label: '免責聲明' },
] as const;

export function isSiteNavItemActive(pathname: string, href: string): boolean {
	if (href === '/') {
		return pathname === '/' || pathname === '';
	}

	return pathname === href || pathname.startsWith(`${href}/`);
}
