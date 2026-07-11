'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';

import { Button } from '@/components/ui/button';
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
};

function formatCourseSchedule(course: Course): string {
	return `${course.day} 第 ${course.startPeriod}–${course.endPeriod} 節`;
}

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
				{/* absolute 脫離文件流，避免長列表撐高整頁 */}
				<div className="relative min-h-0 flex-1">
					<div
						ref={scrollContainerRef}
						className="absolute inset-0 overflow-y-auto overscroll-y-contain p-4"
					>
						<div className="flex flex-col gap-3">
							{isInitialError ? (
								<p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
									無法載入課程資料，請稍後再試。
								</p>
							) : null}

							{!isInitialError && isInitialLoading ? (
								Array.from({ length: 4 }, (_, index) => (
									<div
										key={index}
										className="h-20 animate-pulse rounded-lg border border-border bg-muted/30"
										aria-hidden
									/>
								))
							) : null}

							{!isInitialError && !isInitialLoading && courses.length === 0 ? (
								<p className="py-8 text-center text-sm text-muted-foreground">沒有符合條件的課程</p>
							) : null}

							{!isInitialError && !isInitialLoading
								? courses.map((course) => (
										<article key={course.id} className="rounded-lg border border-border bg-muted/10 p-3">
											<h3 className="text-sm font-medium leading-snug">{course.courseName}</h3>
											<p className="mt-1 text-xs text-muted-foreground">{course.department}</p>
											<dl className="mt-2 space-y-1 text-xs text-muted-foreground">
												<div className="flex flex-wrap gap-x-2">
													<dt className="sr-only">課別</dt>
													<dd>{course.courseType}</dd>
													<span aria-hidden>·</span>
													<dt className="sr-only">年級</dt>
													<dd>{course.grade} 年級</dd>
												</div>
												<div>
													<dt className="sr-only">上課時間</dt>
													<dd>{formatCourseSchedule(course)}</dd>
												</div>
												<div>
													<dt className="sr-only">教師</dt>
													<dd>{course.mainTeacherName}</dd>
												</div>
											</dl>
										</article>
									))
								: null}

							{!isInitialError && !isInitialLoading && courses.length > 0 && hasNextPage ? (
								<Button
									type="button"
									variant="outline"
									className="w-full"
									onClick={onLoadMore}
									disabled={isFetchingNextPage}
								>
									{isFetchingNextPage ? '載入中…' : '載入更多'}
								</Button>
							) : null}

							{isLoadMoreError ? (
								<div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2">
									<p className="text-sm text-destructive">無法載入更多課程，請稍後再試。</p>
									<Button type="button" variant="destructive" size="sm" onClick={onRetryLoadMore}>
										重試
									</Button>
								</div>
							) : null}
						</div>
					</div>
				</div>
			</section>
		);
	},
);
