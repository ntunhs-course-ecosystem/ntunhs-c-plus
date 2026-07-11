'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';

import { CourseResultsList } from '@/components/search/course-results-list';
import type { Course } from '@/lib/course-api';
import { formatLoadedCountSubtitle } from '@/lib/search-result-pagination';
import { cn } from '@/lib/utils';

export type SearchResultsPaneHandle = {
	scrollToTop: () => void;
};

type SearchResultsPaneProps = {
	className?: string;
	courses: Course[];
	isInitialLoading: boolean;
	isInitialError: boolean;
	hasNextPage: boolean;
	isFetchingNextPage: boolean;
	isLoadMoreError: boolean;
	onLoadMore: () => void;
	onRetryLoadMore: () => void;
	isInDraft: (courseId: number) => boolean;
	hasProspectiveConflict: (course: Course) => boolean;
	getConflictsWith: (course: Course) => Course[];
	onAddCourse: (course: Course) => void;
};

export const SearchResultsPane = forwardRef<SearchResultsPaneHandle, SearchResultsPaneProps>(
	function SearchResultsPane(
		{
			className,
			courses,
			isInitialLoading,
			isInitialError,
			hasNextPage,
			isFetchingNextPage,
			isLoadMoreError,
			onLoadMore,
			onRetryLoadMore,
			isInDraft,
			hasProspectiveConflict,
			getConflictsWith,
			onAddCourse,
		},
		ref,
	) {
		const scrollContainerRef = useRef<HTMLDivElement>(null);

		useImperativeHandle(ref, () => ({
			scrollToTop: () => {
				if (scrollContainerRef.current) {
					scrollContainerRef.current.scrollTop = 0;
				}
			},
		}));

		const subtitle = formatLoadedCountSubtitle(courses.length, {
			isInitialLoading,
			hasNextPage,
		});

		return (
			<section
				className={cn(
					'relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-card',
					className,
				)}
				aria-label="搜尋結果"
				aria-busy={isInitialLoading || isFetchingNextPage}
			>
				<header className="shrink-0 border-b border-border px-4 py-3">
					<h2 className="text-sm font-semibold">搜尋結果</h2>
					<p className="text-xs text-muted-foreground">{subtitle}</p>
				</header>
				<div className="relative min-h-0 flex-1">
					<div
						ref={scrollContainerRef}
						className="absolute inset-0 overflow-y-auto overscroll-y-contain p-4"
					>
						<CourseResultsList
							courses={courses}
							isInitialLoading={isInitialLoading}
							isInitialError={isInitialError}
							hasNextPage={hasNextPage}
							isFetchingNextPage={isFetchingNextPage}
							isLoadMoreError={isLoadMoreError}
							onLoadMore={onLoadMore}
							onRetryLoadMore={onRetryLoadMore}
							isInDraft={isInDraft}
							hasProspectiveConflict={hasProspectiveConflict}
							getConflictsWith={getConflictsWith}
							onAddCourse={onAddCourse}
						/>
					</div>
				</div>
			</section>
		);
	},
);
