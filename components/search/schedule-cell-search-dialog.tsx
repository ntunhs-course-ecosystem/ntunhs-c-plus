'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { CourseResultsList } from '@/components/search/course-results-list';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Course } from '@/lib/course-api';
import { useScheduleCellSearchInfiniteQuery } from '@/lib/course-queries';
import { PERIOD_MAX } from '@/lib/filter-catalog';
import {
	buildScheduleCellSearchParams,
	formatScheduleCellDialogTitle,
	type ScheduleCell,
	type ScheduleCellSearchParams,
	serializeScheduleCellSearchFilterKey,
} from '@/lib/schedule-cell-search';
import { flattenCourseSearchPages, formatLoadedCountSubtitle } from '@/lib/search-result-pagination';

const COURSE_NAME_DEBOUNCE_MS = 400;

/** enabled=false 時的 placeholder，避免 hook 條件呼叫 */
const DISABLED_CELL_SEARCH_PARAMS: ScheduleCellSearchParams = {
	semester: [],
	dayNum: [],
	periodFrom: 1,
	periodTo: PERIOD_MAX,
};

type ScheduleCellSearchDialogProps = {
	cell: ScheduleCell | null;
	semester: number | undefined;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isInDraft: (courseId: number) => boolean;
	hasProspectiveConflict: (course: Course) => boolean;
	getConflictsWith: (course: Course) => Course[];
	onAddCourse: (course: Course) => void;
};

export function ScheduleCellSearchDialog({
	cell,
	semester,
	open,
	onOpenChange,
	isInDraft,
	hasProspectiveConflict,
	getConflictsWith,
	onAddCourse,
}: ScheduleCellSearchDialogProps) {
	const [courseNameDraft, setCourseNameDraft] = useState('');
	const [debouncedCourseName, setDebouncedCourseName] = useState('');
	const scrollContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			setDebouncedCourseName(courseNameDraft.trim());
		}, COURSE_NAME_DEBOUNCE_MS);

		return () => window.clearTimeout(timer);
	}, [courseNameDraft]);

	useEffect(() => {
		if (!open) {
			setCourseNameDraft('');
			setDebouncedCourseName('');
		}
	}, [open]);

	const searchParams = useMemo(() => {
		if (!cell || semester === undefined) {
			return null;
		}

		return buildScheduleCellSearchParams(cell, semester, debouncedCourseName);
	}, [cell, debouncedCourseName, semester]);

	const queryEnabled = open && searchParams !== null;

	const cellSearchQuery = useScheduleCellSearchInfiniteQuery(searchParams ?? DISABLED_CELL_SEARCH_PARAMS, {
		enabled: queryEnabled,
	});

	const courses = useMemo(
		() => flattenCourseSearchPages(cellSearchQuery.data?.pages),
		[cellSearchQuery.data?.pages],
	);

	const filterKey = useMemo(
		() => (searchParams ? serializeScheduleCellSearchFilterKey(searchParams) : ''),
		[searchParams],
	);

	useEffect(() => {
		if (scrollContainerRef.current) {
			scrollContainerRef.current.scrollTop = 0;
		}
	}, [filterKey]);

	const isInitialLoading = queryEnabled && courses.length === 0 && cellSearchQuery.isFetching;
	const isInitialError = cellSearchQuery.isError && courses.length === 0;

	const subtitle = formatLoadedCountSubtitle(courses.length, {
		isInitialLoading,
		hasNextPage: cellSearchQuery.hasNextPage,
	});

	function handleOpenChange(nextOpen: boolean) {
		onOpenChange(nextOpen);
	}

	function handleAddCourseSuccess() {
		onOpenChange(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="flex max-h-[85vh] flex-col gap-4 sm:max-w-2xl">
				{cell ? (
					<>
						<DialogHeader>
							<DialogTitle>{formatScheduleCellDialogTitle(cell)}</DialogTitle>
							<DialogDescription>{subtitle}</DialogDescription>
						</DialogHeader>
						<div className="space-y-2">
							<Label htmlFor="schedule-cell-course-name">課程名稱</Label>
							<Input
								id="schedule-cell-course-name"
								value={courseNameDraft}
								onChange={(event) => setCourseNameDraft(event.target.value)}
								placeholder="進一步篩選課名"
								autoComplete="off"
							/>
						</div>
						<div
							ref={scrollContainerRef}
							className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1"
							aria-busy={isInitialLoading || cellSearchQuery.isFetchingNextPage}
						>
							<CourseResultsList
								courses={courses}
								isInitialLoading={isInitialLoading}
								isInitialError={isInitialError}
								hasNextPage={cellSearchQuery.hasNextPage}
								isFetchingNextPage={cellSearchQuery.isFetchingNextPage}
								isLoadMoreError={cellSearchQuery.isFetchNextPageError}
								onLoadMore={() => {
									void cellSearchQuery.fetchNextPage();
								}}
								onRetryLoadMore={() => {
									void cellSearchQuery.fetchNextPage();
								}}
								isInDraft={isInDraft}
								hasProspectiveConflict={hasProspectiveConflict}
								getConflictsWith={getConflictsWith}
								onAddCourse={onAddCourse}
								onAddCourseSuccess={handleAddCourseSuccess}
							/>
						</div>
					</>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
