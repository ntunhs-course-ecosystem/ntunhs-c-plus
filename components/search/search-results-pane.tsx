import { cn } from '@/lib/utils';

type SearchResultsPaneProps = {
	className?: string;
};

export function SearchResultsPane({ className }: SearchResultsPaneProps) {
	return (
		<section
			className={cn('flex min-h-80 w-full flex-col rounded-xl border border-border bg-card md:w-[30%] md:shrink-0', className)}
			aria-label="搜尋結果"
		>
			<header className="border-b border-border px-4 py-3">
				<h2 className="text-sm font-semibold">搜尋結果</h2>
				<p className="text-xs text-muted-foreground">Search Results</p>
			</header>
			<div className="flex flex-1 flex-col gap-3 p-4">
				{Array.from({ length: 4 }, (_, index) => (
					<div
						key={index}
						className="h-16 rounded-lg border border-dashed border-border bg-muted/20"
						aria-hidden
					/>
				))}
				<p className="mt-auto text-center text-xs text-muted-foreground">課程列表 placeholder</p>
			</div>
		</section>
	);
}
