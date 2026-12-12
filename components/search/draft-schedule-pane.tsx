'use client';

import { forwardRef } from 'react';

import { PlusIcon } from '@/components/icons/plus-icon';
import { Button } from '@/components/ui/button';
import type { Course } from '@/lib/course-api';
import {
	DRAFT_SCHEDULE_CELL_CLASS,
	DRAFT_SCHEDULE_PERIOD_COUNT,
	DRAFT_SCHEDULE_PERIOD_TIME_LABELS,
	DRAFT_SCHEDULE_WEEKDAY_LABELS,
} from '@/lib/draft-schedule-layout';
import { getCoursesForScheduleCell } from '@/lib/schedule-conflict';
import type { ScheduleCell } from '@/lib/schedule-cell-search';
import { getCourseTypeStyle } from '@/lib/course-type-style';
import { cn } from '@/lib/utils';

type DraftSchedulePaneProps = {
	className?: string;
	courses: Course[];
	conflictIds: Set<number>;
	cellsClickable: boolean;
	onCellClick: (cell: ScheduleCell) => void;
	onRemoveCourse: (courseId: number) => void;
};

function CloseIcon({ className }: { className?: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden
		>
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</svg>
	);
}

function DraftScheduleSubtitle({ courseCount, conflictCount }: { courseCount: number; conflictCount: number }) {
	if (courseCount === 0) {
		return <span>從搜尋結果加入課程</span>;
	}

	return (
		<span>
			{courseCount} 門課
			{conflictCount > 0 ? (
				<>
					{' · '}
					<span className="text-destructive">{conflictCount} 門衝堂</span>
				</>
			) : null}
		</span>
	);
}

type DraftScheduleChipProps = {
	course: Course;
	isConflict: boolean;
	onRemove: () => void;
};

function DraftScheduleChip({ course, isConflict, onRemove }: DraftScheduleChipProps) {
	const courseTypeStyle = getCourseTypeStyle(course.courseType);

	return (
		<div
			className={cn(
				'relative rounded border px-1.5 py-1 text-left text-sm leading-snug',
				isConflict
					? cn(
							'border-l-2 border-destructive/40 bg-destructive/10 text-destructive',
							courseTypeStyle.accentBorderClassName,
						)
					: courseTypeStyle.chipClassName,
			)}
			title={`${course.courseName} · ${course.day} 第 ${course.startPeriod}–${course.endPeriod} 節`}
			onClick={(event) => event.stopPropagation()}
		>
			{/* Mobile：pt 預留 ✕ 點擊區，避免與課名首行重疊 */}
			<span className="block min-w-0 sm:pr-4 pt-5 wrap-break-word sm:pt-0">{course.courseName}</span>
			<Button
				type="button"
				variant="ghost"
				size="icon-xs"
				className={cn(
					'absolute right-0 top-0 shrink-0',
					'text-destructive/80 hover:text-destructive',
					'hover:bg-transparent dark:hover:bg-transparent',
				)}
				aria-label={`從預排課表移除 ${course.courseName}`}
				onClick={(event) => {
					event.stopPropagation();
					onRemove();
				}}
			>
				<CloseIcon className="size-3" />
			</Button>
		</div>
	);
}

export const DraftSchedulePane = forwardRef<HTMLElement, DraftSchedulePaneProps>(function DraftSchedulePane(
	{ className, courses, conflictIds, cellsClickable, onCellClick, onRemoveCourse },
	ref,
) {
	const conflictCount = conflictIds.size;

	return (
		<section
			ref={ref}
			className={cn('flex w-full flex-col rounded-xl border border-border bg-card md:min-w-0 md:flex-1', className)}
			aria-label="預排課表"
		>
			<header className="shrink-0 border-b border-border px-4 py-3">
				<h2 className="text-sm font-semibold">預排課表</h2>
				<p className="text-xs text-muted-foreground">
					<DraftScheduleSubtitle courseCount={courses.length} conflictCount={conflictCount} />
				</p>
			</header>
			<div className="p-4">
				<div className="grid grid-cols-[minmax(3.5rem,auto)_repeat(7,minmax(0,1fr))] gap-1 text-center text-xs text-muted-foreground">
					<div aria-hidden />
					{DRAFT_SCHEDULE_WEEKDAY_LABELS.map((label) => (
						<div key={label} className="py-1 font-medium">
							{label}
						</div>
					))}
					{Array.from({ length: DRAFT_SCHEDULE_PERIOD_COUNT }, (_, rowIndex) => {
						const period = rowIndex + 1;

						return (
							<div key={rowIndex} className="contents">
								<div className="flex flex-col items-center justify-center gap-0.5 py-1 leading-tight">
									<span className="text-[0.65rem] font-medium">{period}</span>
									<span className="whitespace-nowrap text-[0.55rem]">
										{DRAFT_SCHEDULE_PERIOD_TIME_LABELS[rowIndex]}
									</span>
								</div>
								{DRAFT_SCHEDULE_WEEKDAY_LABELS.map((label, dayIndex) => {
									const dayNum = dayIndex + 1;
									const cellCourses = getCoursesForScheduleCell(courses, dayNum, period);
									const isEmptyCell = cellCourses.length === 0;

									return (
										<div
											key={`${rowIndex}-${label}`}
											role={cellsClickable ? 'button' : undefined}
											tabIndex={cellsClickable ? 0 : undefined}
											aria-label={cellsClickable ? `查詢週${label}第 ${period} 節的課程` : undefined}
											className={cn(
												DRAFT_SCHEDULE_CELL_CLASS,
												'flex flex-col gap-1 rounded-md border border-dashed border-border bg-muted/20 p-1',
												isEmptyCell && 'items-center justify-center',
												cellsClickable && isEmptyCell && 'group relative',
												cellsClickable
													? 'cursor-pointer transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'
													: 'opacity-60',
											)}
											onClick={
												cellsClickable
													? () => {
															onCellClick({ dayNum, period });
														}
													: undefined
											}
											onKeyDown={
												cellsClickable
													? (event) => {
															if (event.key === 'Enter' || event.key === ' ') {
																event.preventDefault();
																onCellClick({ dayNum, period });
															}
														}
													: undefined
											}
										>
											{cellsClickable && isEmptyCell ? (
												<span
													className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
													aria-hidden
												>
													<PlusIcon className="size-7 text-primary" />
												</span>
											) : null}
											{cellCourses.map((course) => (
												<DraftScheduleChip
													key={`${course.id}-${period}`}
													course={course}
													isConflict={conflictIds.has(course.id)}
													onRemove={() => onRemoveCourse(course.id)}
												/>
											))}
										</div>
									);
								})}
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
});
