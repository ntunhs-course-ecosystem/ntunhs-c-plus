'use client';

import { useQuery, type UseQueryOptions, type UseQueryResult } from '@tanstack/react-query';

import {
	courseQueryKeys,
	fetchCourses,
	fetchFacets,
	type CourseSearchParams,
	type CourseSearchResponse,
	type FacetsResponse,
} from '@/lib/course-api';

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

export function useCourseSearchQuery(
	params: CourseSearchParams,
	options?: Omit<UseQueryOptions<CourseSearchResponse>, 'queryKey' | 'queryFn'>,
): UseQueryResult<CourseSearchResponse> {
	return useQuery({
		queryKey: courseQueryKeys.search(params),
		queryFn: () => fetchCourses(params),
		...options,
	});
}
