'use client';

import { useCallback, useState } from 'react';

import { ConflictConfirmDialog } from '@/components/search/conflict-confirm-dialog';
import { CourseDetailDialog } from '@/components/search/course-detail-dialog';
import { CourseResultCard } from '@/components/search/course-result-card';
import { Button } from '@/components/ui/button';
import type { Course } from '@/lib/course-api';

type CourseResultsListProps = {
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
	/** ADR-0009：加入成功後回呼（如關閉格子查詢 Dialog） */
	onAddCourseSuccess?: () => void;
};

export function CourseResultsList({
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
	onAddCourseSuccess,
}: CourseResultsListProps) {
	const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
	const [pendingConflictCourse, setPendingConflictCourse] = useState<Course | null>(null);

	const handleAddSuccess = useCallback(
		(course: Course) => {
			onAddCourse(course);
			onAddCourseSuccess?.();
		},
		[onAddCourse, onAddCourseSuccess],
	);

	const handleAddCourse = useCallback(
		(course: Course) => {
			if (isInDraft(course.id)) {
				return;
			}

			const conflicts = getConflictsWith(course);
			if (conflicts.length > 0) {
				setPendingConflictCourse(course);
				return;
			}

			handleAddSuccess(course);
		},
		[getConflictsWith, handleAddSuccess, isInDraft],
	);

	const pendingConflicts = pendingConflictCourse ? getConflictsWith(pendingConflictCourse) : [];

	return (
		<>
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
							<CourseResultCard
								key={course.id}
								course={course}
								isInDraft={isInDraft(course.id)}
								hasProspectiveConflict={hasProspectiveConflict(course)}
								onShowDetail={setSelectedCourse}
								onAdd={handleAddCourse}
							/>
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
						{isFetchingNextPage ? '載入中…' : '點擊載入更多'}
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

			<CourseDetailDialog
				course={selectedCourse}
				open={selectedCourse !== null}
				onOpenChange={(open) => {
					if (!open) {
						setSelectedCourse(null);
					}
				}}
			/>

			<ConflictConfirmDialog
				course={pendingConflictCourse}
				conflicts={pendingConflicts}
				open={pendingConflictCourse !== null}
				onOpenChange={(open) => {
					if (!open) {
						setPendingConflictCourse(null);
					}
				}}
				onConfirm={() => {
					if (pendingConflictCourse) {
						handleAddSuccess(pendingConflictCourse);
					}
					setPendingConflictCourse(null);
				}}
			/>
		</>
	);
}
