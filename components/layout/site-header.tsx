import Image from 'next/image';

import { ThemeToggle } from '@/components/layout/theme-toggle';
import { cn } from '@/lib/utils';
import { withBasePath } from '@/lib/site-path';

type SiteHeaderProps = {
	className?: string;
};

export function SiteHeader({ className }: SiteHeaderProps) {
	return (
		<header
			className={cn(
				'sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80',
				className,
			)}
		>
			<div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 md:px-6">
				<Image
					src={withBasePath('/ntunhs-c-plus-logo.webp')}
					alt="NTUNHS C+"
					width={32}
					height={32}
					className="size-8 shrink-0 rounded-lg object-contain"
					priority
				/>
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-semibold leading-none">北護課程搜尋</p>
					<p className="truncate text-xs text-muted-foreground">NTUNHS C+</p>
				</div>
				<ThemeToggle />
			</div>
		</header>
	);
}
