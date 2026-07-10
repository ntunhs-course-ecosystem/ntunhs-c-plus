import { forwardRef } from 'react';
import {
	DRAFT_SCHEDULE_CELL_CLASS,
	DRAFT_SCHEDULE_PERIOD_COUNT,
	DRAFT_SCHEDULE_WEEKDAY_LABELS,
} from '@/lib/draft-schedule-layout';
import { cn } from '@/lib/utils';

type DraftSchedulePaneProps = {
	className?: string;
};

export const DraftSchedulePane = forwardRef<HTMLElement, DraftSchedulePaneProps>(function DraftSchedulePane(
	{ className },
	ref,
) {
	return (
		<section
			ref={ref}
			className={cn('flex w-full flex-col rounded-xl border border-border bg-card md:min-w-0 md:flex-1', className)}
			aria-label="預排課表"
		>
			<header className="shrink-0 border-b border-border px-4 py-3">
				<h2 className="text-sm font-semibold">預排課表</h2>
				<p className="text-xs text-muted-foreground">Draft Class Schedule</p>
			</header>
			<div className="p-4">
				<div className="grid grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] gap-1 text-center text-xs text-muted-foreground">
					<div aria-hidden />
					{DRAFT_SCHEDULE_WEEKDAY_LABELS.map((label) => (
						<div key={label} className="py-1 font-medium">
							{label}
						</div>
					))}
					{Array.from({ length: DRAFT_SCHEDULE_PERIOD_COUNT }, (_, rowIndex) => (
						<div key={rowIndex} className="contents">
							<div className="flex items-center justify-center py-2 text-[0.65rem]">{rowIndex + 1}</div>
							{DRAFT_SCHEDULE_WEEKDAY_LABELS.map((label) => (
								<div
									key={`${rowIndex}-${label}`}
									className={cn(
										DRAFT_SCHEDULE_CELL_CLASS,
										'rounded-md border border-dashed border-border bg-muted/20',
									)}
									aria-hidden
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</section>
	);
});
