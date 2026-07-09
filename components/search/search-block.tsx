'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type SearchBlockProps = {
	className?: string;
};

export function SearchBlock({ className }: SearchBlockProps) {
	const [expanded, setExpanded] = useState(false);

	function toggleExpanded() {
		setExpanded((value) => !value);
	}

	return (
		<section className={cn('rounded-xl border border-border bg-card', className)} aria-label="課程篩選">
			<div className="flex items-center gap-2 p-3 md:p-4">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="min-w-0 flex-1 justify-start gap-2 px-2 font-normal"
					aria-expanded={expanded}
					aria-controls="search-block-panel"
					onClick={toggleExpanded}
				>
					<span className="truncate text-sm text-muted-foreground">篩選條件（骨架佔位）</span>
				</Button>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-expanded={expanded}
					aria-controls="search-block-panel"
					onClick={toggleExpanded}
				>
					{expanded ? '收合' : '展開'}
				</Button>
			</div>

			{expanded ? (
				<div id="search-block-panel" className="border-t border-border px-3 py-4 md:px-4">
					<div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
						<p>熱／冷維度篩選欄位將於此區實作</p>
					</div>
				</div>
			) : null}
		</section>
	);
}
