'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { SiteHeader } from '@/components/layout/site-header';
import { DraftSchedulePane } from '@/components/search/draft-schedule-pane';
import { ScheduleCellSearchDialog } from '@/components/search/schedule-cell-search-dialog';
import { SearchBlock } from '@/components/search/search-block';
import { ThirdPartyNoticeAlert } from '@/components/search/third-party-notice-alert';
import { SearchResultsPane, type SearchResultsPaneHandle } from '@/components/search/search-results-pane';
import { useDraftSchedule } from '@/hooks/use-draft-schedule';
import { useDraftScheduleHeight } from '@/hooks/use-draft-schedule-height';
import { useSearchFilters } from '@/hooks/use-search-filters';
import { useCourseSearchInfiniteQuery, useFacetsQuery } from '@/lib/course-queries';
import type { ScheduleCell } from '@/lib/schedule-cell-search';
import { flattenCourseSearchPages, serializeCourseSearchFilterKey } from '@/lib/search-result-pagination';
import { cn } from '@/lib/utils';

export function SearchPage() {
	const { scheduleRef, scheduleHeight } = useDraftScheduleHeight();
	const resultsPaneRef = useRef<SearchResultsPaneHandle>(null);
	const facetsQuery = useFacetsQuery();
	const facetsReady = !facetsQuery.isLoading && (facetsQuery.isSuccess || facetsQuery.isError);

	const { filters, apiParams, isSemesterReady, setFilters, toggleArrayValue, clearFilters } = useSearchFilters({
		availableSemesters: facetsQuery.data?.semesters ?? [],
		availableDepartments: facetsQuery.data?.departments ?? [],
		facetsReady,
	});

	const activeSemester = filters.semester;
	const draftSchedule = useDraftSchedule(activeSemester);

	const [selectedCell, setSelectedCell] = useState<ScheduleCell | null>(null);
	const [cellSearchOpen, setCellSearchOpen] = useState(false);

	const cellsClickable = facetsQuery.isSuccess && isSemesterReady && activeSemester !== undefined;

	useEffect(() => {
		setCellSearchOpen(false);
		setSelectedCell(null);
	}, [activeSemester]);

	const searchEnabled = facetsQuery.isSuccess && isSemesterReady && apiParams.semester !== undefined;

	const searchQuery = useCourseSearchInfiniteQuery(apiParams, {
		enabled: searchEnabled,
	});

	const courses = useMemo(
		() => flattenCourseSearchPages(searchQuery.data?.pages),
		[searchQuery.data?.pages],
	);

	const filterKey = useMemo(() => serializeCourseSearchFilterKey(apiParams), [apiParams]);

	useEffect(() => {
		resultsPaneRef.current?.scrollToTop();
	}, [filterKey]);

	const isInitialLoading =
		facetsQuery.isLoading ||
		!isSemesterReady ||
		(searchEnabled && courses.length === 0 && searchQuery.isFetching);
	const isInitialError = facetsQuery.isError || (searchQuery.isError && courses.length === 0);

	function handleCellSearchOpenChange(open: boolean) {
		setCellSearchOpen(open);
		if (!open) {
			setSelectedCell(null);
		}
	}

	return (
		<div className="flex flex-col">
			<SiteHeader />
			<main className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 md:gap-6 md:p-6">
				<ThirdPartyNoticeAlert />
				<SearchBlock
					filters={filters}
					semesters={facetsQuery.data?.semesters ?? []}
					departments={facetsQuery.data?.departments ?? []}
					facetsLoading={facetsQuery.isLoading}
					onSetFilters={setFilters}
					onToggleArrayValue={toggleArrayValue}
					onClearFilters={clearFilters}
				/>
				<div
					className={cn(
						'flex flex-col gap-4 md:flex-row md:items-start',
						scheduleHeight !== undefined && 'md:overflow-hidden',
					)}
					style={scheduleHeight !== undefined ? { height: scheduleHeight } : undefined}
				>
					<div className="w-full md:h-full md:w-[30%] md:min-h-0 md:shrink-0 md:overflow-hidden">
						<SearchResultsPane
							ref={resultsPaneRef}
							className="h-1/2 min-h-0"
							courses={courses}
							isInitialLoading={isInitialLoading}
							isInitialError={isInitialError}
							hasNextPage={searchQuery.hasNextPage}
							isFetchingNextPage={searchQuery.isFetchingNextPage}
							isLoadMoreError={searchQuery.isFetchNextPageError}
							onLoadMore={() => {
								void searchQuery.fetchNextPage();
							}}
							onRetryLoadMore={() => {
								void searchQuery.fetchNextPage();
							}}
							isInDraft={draftSchedule.isInDraft}
							hasProspectiveConflict={draftSchedule.hasProspectiveConflict}
							getConflictsWith={draftSchedule.getConflictsWith}
							onAddCourse={draftSchedule.addCourse}
						/>
					</div>
					<DraftSchedulePane
						ref={scheduleRef}
						className="md:shrink-0"
						courses={draftSchedule.courses}
						conflictIds={draftSchedule.conflictIds}
						cellsClickable={cellsClickable}
						onCellClick={(cell) => {
							setSelectedCell(cell);
							setCellSearchOpen(true);
						}}
						onRemoveCourse={draftSchedule.removeCourse}
					/>
				</div>
			</main>

			<ScheduleCellSearchDialog
				cell={selectedCell}
				semester={activeSemester}
				open={cellSearchOpen}
				onOpenChange={handleCellSearchOpenChange}
				isInDraft={draftSchedule.isInDraft}
				hasProspectiveConflict={draftSchedule.hasProspectiveConflict}
				getConflictsWith={draftSchedule.getConflictsWith}
				onAddCourse={draftSchedule.addCourse}
			/>
		</div>
	);
}
