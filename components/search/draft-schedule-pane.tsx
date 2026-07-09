import { cn } from '@/lib/utils';

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'] as const;
const PERIOD_ROWS = 6;

type DraftSchedulePaneProps = {
	className?: string;
};

export function DraftSchedulePane({ className }: DraftSchedulePaneProps) {
	return (
		<section
			className={cn('flex min-h-80 w-full flex-1 flex-col rounded-xl border border-border bg-card', className)}
			aria-label="預排課表"
		>
			<header className="border-b border-border px-4 py-3">
				<h2 className="text-sm font-semibold">預排課表</h2>
				<p className="text-xs text-muted-foreground">Draft Class Schedule</p>
			</header>
			<div className="flex flex-1 flex-col gap-3 p-4">
				<div className="grid grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] gap-1 text-center text-xs text-muted-foreground">
					<div aria-hidden />
					{WEEKDAY_LABELS.map((label) => (
						<div key={label} className="py-1 font-medium">
							{label}
						</div>
					))}
					{Array.from({ length: PERIOD_ROWS }, (_, rowIndex) => (
						<div key={rowIndex} className="contents">
							<div className="flex items-center justify-center py-2 text-[0.65rem]">{rowIndex + 1}</div>
							{WEEKDAY_LABELS.map((label) => (
								<div
									key={`${rowIndex}-${label}`}
									className="min-h-10 rounded-md border border-dashed border-border bg-muted/20"
									aria-hidden
								/>
							))}
						</div>
					))}
				</div>
				<p className="text-center text-xs text-muted-foreground">週課表 grid placeholder</p>
			</div>
		</section>
	);
}
