'use client';

import { SiteHeader } from '@/components/layout/site-header';
import { DraftSchedulePane } from '@/components/search/draft-schedule-pane';
import { SearchBlock } from '@/components/search/search-block';
import { SearchResultsPane } from '@/components/search/search-results-pane';
import { useSearchFilters } from '@/hooks/use-search-filters';
import { useCourseSearchQuery, useFacetsQuery } from '@/lib/course-queries';

export function SearchPage() {
	const facetsQuery = useFacetsQuery();
	const facetsReady = !facetsQuery.isLoading && (facetsQuery.isSuccess || facetsQuery.isError);

	const { filters, apiParams, isSemesterReady, setFilters, toggleArrayValue, clearFilters } = useSearchFilters({
		availableSemesters: facetsQuery.data?.semesters ?? [],
		availableDepartments: facetsQuery.data?.departments ?? [],
		facetsReady,
	});

	const searchQuery = useCourseSearchQuery(apiParams, {
		enabled: facetsQuery.isSuccess && isSemesterReady && apiParams.semester !== undefined,
	});

	return (
		<div className="flex min-h-full flex-col">
			<SiteHeader />
			<main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
				<SearchBlock
					filters={filters}
					semesters={facetsQuery.data?.semesters ?? []}
					departments={facetsQuery.data?.departments ?? []}
					facetsLoading={facetsQuery.isLoading}
					onSetFilters={setFilters}
					onToggleArrayValue={toggleArrayValue}
					onClearFilters={clearFilters}
				/>
				<div className="flex flex-col gap-4 md:flex-row md:items-stretch">
					<SearchResultsPane
						courses={searchQuery.data?.data ?? []}
						isLoading={searchQuery.isLoading || facetsQuery.isLoading || !isSemesterReady}
						isError={facetsQuery.isError || searchQuery.isError}
						totalHint={searchQuery.data?.data.length}
					/>
					<DraftSchedulePane />
				</div>
			</main>
		</div>
	);
}
