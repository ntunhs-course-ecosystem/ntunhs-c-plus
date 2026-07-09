'use client';

import { SiteHeader } from '@/components/layout/site-header';
import { DraftSchedulePane } from '@/components/search/draft-schedule-pane';
import { SearchBlock } from '@/components/search/search-block';
import { SearchResultsPane } from '@/components/search/search-results-pane';

export function SearchPage() {
	return (
		<div className="flex min-h-full flex-col">
			<SiteHeader />
			<main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
				<SearchBlock />
				<div className="flex flex-col gap-4 md:flex-row md:items-stretch">
					<SearchResultsPane />
					<DraftSchedulePane />
				</div>
			</main>
		</div>
	);
}
