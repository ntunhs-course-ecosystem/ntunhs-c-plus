import type { Course, CourseSearchParams, CourseSearchResponse } from '@/lib/course-api';

/** ADR-0004：每頁筆數，對齊 Search API 預設 */
export const SEARCH_RESULT_PAGE_SIZE = 20;

export function getCourseSearchNextPageParam(lastPage: CourseSearchResponse): number | undefined {
	return lastPage.pagination.hasNextPage ? (lastPage.pagination.nextCursor ?? undefined) : undefined;
}

export function flattenCourseSearchPages(pages: CourseSearchResponse[] | undefined): Course[] {
	return pages?.flatMap((page) => page.data) ?? [];
}

/** 篩選條件序列化，供 scroll reset dependency 使用（不含 limit／cursor） */
export function serializeCourseSearchFilterKey(params: CourseSearchParams): string {
	const filters = { ...params };
	delete filters.limit;
	delete filters.cursor;
	return JSON.stringify(filters);
}

type LoadedCountSubtitleOptions = {
	isInitialLoading: boolean;
	hasNextPage: boolean;
};

/** ADR-0004 §5：搜尋結果 pane header 副標文案 */
export function formatLoadedCountSubtitle(
	loadedCount: number,
	options: LoadedCountSubtitleOptions,
): string {
	if (options.isInitialLoading) {
		return '載入中…';
	}

	if (loadedCount === 0) {
		return '沒有符合條件的課程';
	}

	if (options.hasNextPage) {
		return `已載入 ${loadedCount} 筆`;
	}

	return `已載入 ${loadedCount} 筆（已全部載入）`;
}
