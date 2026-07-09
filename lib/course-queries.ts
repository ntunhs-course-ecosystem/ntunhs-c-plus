'use client';

import {
	useQuery,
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

/** ADR-0001：facets 不做 client cache，每次 mount 重新 fetch */
const FACETS_QUERY_OPTIONS = {
	staleTime: 0,
	gcTime: 0,
	refetchOnMount: 'always' as const,
};

export function useFacetsQuery(
	options?: Omit<UseQueryOptions<FacetsResponse>, 'queryKey' | 'queryFn'>,
): UseQueryResult<FacetsResponse> {
	return useQuery({
		queryKey: courseQueryKeys.facets(),
		queryFn: fetchFacets,
		...FACETS_QUERY_OPTIONS,
		...options,
	});
}

export function useCourseSearchQuery(
	params: CourseSearchParams,
	options?: Omit<
		UseQueryOptions<CourseSearchResponse>,
		'queryKey' | 'queryFn'
	>,
): UseQueryResult<CourseSearchResponse> {
	return useQuery({
		queryKey: courseQueryKeys.search(params),
		queryFn: () => fetchCourses(params),
		...options,
	});
}
