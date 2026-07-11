'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ThemeToggle } from '@/components/layout/theme-toggle';
import { isSiteNavItemActive, siteNavItems } from '@/lib/site-nav';
import { withBasePath } from '@/lib/site-path';
import { cn } from '@/lib/utils';

type SiteHeaderProps = {
	className?: string;
};

export function SiteHeader({ className }: SiteHeaderProps) {
	const pathname = usePathname();

	return (
		<header
			className={cn(
				'sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80',
				className,
			)}
		>
			<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 md:gap-4 md:px-6">
				<Link href="/" className="flex min-w-0 shrink-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
					<Image
						src={withBasePath('/ntunhs-c-plus-logo.webp')}
						alt="NTUNHS C+"
						width={32}
						height={32}
						className="size-8 shrink-0 rounded-lg object-contain"
						priority
					/>
					<div className="min-w-0">
						<p className="truncate text-sm font-semibold leading-none">北護課程搜尋</p>
						<p className="truncate text-xs text-muted-foreground">NTUNHS C+</p>
					</div>
				</Link>

				<nav aria-label="全站導覽" className="flex items-center gap-1">
					{siteNavItems.map((item) => {
						const isActive = isSiteNavItemActive(pathname, item.href);

						return (
							<Link
								key={item.href}
								href={item.href}
								aria-current={isActive ? 'page' : undefined}
								className={cn(
									'rounded-md px-2.5 py-1.5 text-sm transition-colors md:px-3',
									isActive
										? 'bg-accent font-medium text-accent-foreground'
										: 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
								)}
							>
								{item.label}
							</Link>
						);
					})}
				</nav>

				<div className="flex-1" />

				<ThemeToggle />
			</div>
		</header>
	);
}
