import { describe, expect, it } from 'vitest';

import type { CourseSearchResponse } from '@/lib/course-api';

import {
	flattenCourseSearchPages,
	formatLoadedCountSubtitle,
	getCourseSearchNextPageParam,
	serializeCourseSearchFilterKey,
} from './search-result-pagination';

function makePage(ids: number[], hasNextPage: boolean, nextCursor: number | null): CourseSearchResponse {
	return {
		data: ids.map((id) => ({ id }) as CourseSearchResponse['data'][number]),
		pagination: { hasNextPage, nextCursor },
	};
}

describe('getCourseSearchNextPageParam', () => {
	it('有下一頁時回傳 nextCursor', () => {
		expect(getCourseSearchNextPageParam(makePage([1, 2], true, 42))).toBe(42);
	});

	it('無下一頁時回傳 undefined', () => {
		expect(getCourseSearchNextPageParam(makePage([1], false, null))).toBeUndefined();
	});
});

describe('flattenCourseSearchPages', () => {
	it('合併多頁課程', () => {
		const pages = [makePage([1, 2], true, 2), makePage([3], false, null)];
		expect(flattenCourseSearchPages(pages).map((c) => c.id)).toEqual([1, 2, 3]);
	});

	it('undefined 時回傳空陣列', () => {
		expect(flattenCourseSearchPages(undefined)).toEqual([]);
	});
});

describe('serializeCourseSearchFilterKey', () => {
	it('排除 limit 與 cursor', () => {
		const key = serializeCourseSearchFilterKey({
			semester: [1142],
			limit: 20,
			cursor: 99,
		});
		expect(key).toBe(JSON.stringify({ semester: [1142] }));
	});
});

describe('formatLoadedCountSubtitle', () => {
	it('首屏載入', () => {
		expect(formatLoadedCountSubtitle(0, { isInitialLoading: true, hasNextPage: false })).toBe('載入中…');
	});

	it('有結果且尚有下一頁', () => {
		expect(formatLoadedCountSubtitle(20, { isInitialLoading: false, hasNextPage: true })).toBe('已載入 20 筆');
	});

	it('已全部載入', () => {
		expect(formatLoadedCountSubtitle(25, { isInitialLoading: false, hasNextPage: false })).toBe(
			'已載入 25 筆（已全部載入）',
		);
	});

	it('無結果', () => {
		expect(formatLoadedCountSubtitle(0, { isInitialLoading: false, hasNextPage: false })).toBe(
			'沒有符合條件的課程',
		);
	});
});
