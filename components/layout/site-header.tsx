import { cn } from '@/lib/utils';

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
				<div
					aria-hidden
					className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
				>
					C+
				</div>
				<div className="min-w-0">
					<p className="truncate text-sm font-semibold leading-none">北護課程搜尋</p>
					<p className="truncate text-xs text-muted-foreground">NTUNHS C+</p>
				</div>
			</div>
		</header>
	);
}
