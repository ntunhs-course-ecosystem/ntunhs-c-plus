'use client';

import {
	useInfiniteQuery,
	useQuery,
	type InfiniteData,
	type UseInfiniteQueryOptions,
	type UseInfiniteQueryResult,
	type UseQueryOptions,
	type UseQueryResult,
} from '@tanstack/react-query';

import {
	courseQueryKeys,
	fetchCourses,
	fetchFacets,
	type CourseSearchParams,
	type CourseSearchResponse,
	type FacetsResponse,
} from '@/lib/course-api';
import { getCourseSearchNextPageParam, SEARCH_RESULT_PAGE_SIZE } from '@/lib/search-result-pagination';
import type { ScheduleCellSearchParams } from '@/lib/schedule-cell-search';

/** ADR-0001：facets 不做 client cache，每次 mount 重新 fetch */
const FACETS_NO_CLIENT_CACHE_OPTIONS = {
	staleTime: 0,
	gcTime: 0,
	refetchOnMount: 'always' as const,
} as const;

type FacetsQueryCacheOptionKey =
	| 'staleTime'
	| 'gcTime'
	| 'refetchOnMount'
	| 'refetchOnWindowFocus'
	| 'refetchOnReconnect'
	| 'initialData'
	| 'initialDataUpdatedAt'
	| 'placeholderData';

export type UseFacetsQueryOptions = Omit<
	UseQueryOptions<FacetsResponse>,
	'queryKey' | 'queryFn' | FacetsQueryCacheOptionKey
>;

export function useFacetsQuery(
	options?: UseFacetsQueryOptions,
): UseQueryResult<FacetsResponse> {
	return useQuery({
		...options,
		queryKey: courseQueryKeys.facets(),
		queryFn: fetchFacets,
		...FACETS_NO_CLIENT_CACHE_OPTIONS,
	});
}

type CourseSearchInfiniteQueryKey = ReturnType<typeof courseQueryKeys.search>;
type CourseSearchPageParam = number | undefined;

export type UseCourseSearchInfiniteQueryOptions = Omit<
	UseInfiniteQueryOptions<
		CourseSearchResponse,
		Error,
		InfiniteData<CourseSearchResponse>,
		CourseSearchInfiniteQueryKey,
		CourseSearchPageParam
	>,
	'queryKey' | 'queryFn' | 'getNextPageParam' | 'initialPageParam'
>;

/** ADR-0004：cursor 分頁累積搜尋結果 */
export function useCourseSearchInfiniteQuery(
	params: CourseSearchParams,
	options?: UseCourseSearchInfiniteQueryOptions,
): UseInfiniteQueryResult<InfiniteData<CourseSearchResponse>, Error> {
	return useInfiniteQuery({
		queryKey: courseQueryKeys.search(params),
		queryFn: ({ pageParam }) =>
			fetchCourses({
				...params,
				limit: SEARCH_RESULT_PAGE_SIZE,
				cursor: pageParam,
			}),
		initialPageParam: undefined,
		getNextPageParam: getCourseSearchNextPageParam,
		...options,
	});
}

type ScheduleCellSearchInfiniteQueryKey = ReturnType<typeof courseQueryKeys.scheduleCellSearch>;
type ScheduleCellSearchPageParam = number | undefined;

export type UseScheduleCellSearchInfiniteQueryOptions = Omit<
	UseInfiniteQueryOptions<
		CourseSearchResponse,
		Error,
		InfiniteData<CourseSearchResponse>,
		ScheduleCellSearchInfiniteQueryKey,
		ScheduleCellSearchPageParam
	>,
	'queryKey' | 'queryFn' | 'getNextPageParam' | 'initialPageParam'
>;

/** ADR-0009：格子查詢獨立 infinite query，不污染主搜尋 cache */
export function useScheduleCellSearchInfiniteQuery(
	params: ScheduleCellSearchParams,
	options?: UseScheduleCellSearchInfiniteQueryOptions,
): UseInfiniteQueryResult<InfiniteData<CourseSearchResponse>, Error> {
	return useInfiniteQuery({
		queryKey: courseQueryKeys.scheduleCellSearch(params),
		queryFn: ({ pageParam }) =>
			fetchCourses({
				...params,
				limit: SEARCH_RESULT_PAGE_SIZE,
				cursor: pageParam,
			}),
		initialPageParam: undefined,
		getNextPageParam: getCourseSearchNextPageParam,
		...options,
	});
}
