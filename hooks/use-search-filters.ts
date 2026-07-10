'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import type { CourseSearchParams, FacetDepartment } from '@/lib/course-api';
import {
	buildSearchParams,
	parseSearchFilters,
	sanitizeDepartmentIds,
	toCourseSearchParams,
	type SearchFilterState,
} from '@/lib/search-params';
import { readStoredSemester, resolveSemester, writeStoredSemester } from '@/lib/semester-storage';

type UseSearchFiltersOptions = {
	availableSemesters?: number[];
	availableDepartments?: FacetDepartment[];
	facetsReady?: boolean;
};

type UseSearchFiltersResult = {
	filters: SearchFilterState;
	apiParams: CourseSearchParams;
	isSemesterReady: boolean;
	setFilters: (patch: Partial<SearchFilterState>) => void;
	toggleArrayValue: <T extends string | number>(
		key: 'departmentID' | 'courseType' | 'grade' | 'dayNum',
		value: T,
	) => void;
	clearFilters: () => void;
};

export function useSearchFilters(options: UseSearchFiltersOptions = {}): UseSearchFiltersResult {
	const { availableSemesters = [], availableDepartments = [], facetsReady = false } = options;
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const semesterResolvedRef = useRef(false);
	const departmentsSanitizedRef = useRef(false);
	const [isSemesterReady, setIsSemesterReady] = useState(false);

	const parsedFilters = useMemo(() => parseSearchFilters(searchParams), [searchParams]);

	const sanitizedDepartmentID = useMemo(
		() => sanitizeDepartmentIds(parsedFilters.departmentID, availableDepartments),
		[availableDepartments, parsedFilters.departmentID],
	);

	const resolvedSemester = useMemo(() => {
		if (availableSemesters.length === 0) {
			return parsedFilters.semester;
		}

		return resolveSemester(parsedFilters.semester, readStoredSemester(), availableSemesters);
	}, [availableSemesters, parsedFilters.semester]);

	const filters = useMemo<SearchFilterState>(
		() => ({
			...parsedFilters,
			semester: resolvedSemester,
			departmentID: sanitizedDepartmentID,
		}),
		[parsedFilters, resolvedSemester, sanitizedDepartmentID],
	);

	const replaceFilters = useCallback(
		(next: SearchFilterState) => {
			const query = buildSearchParams(next).toString();
			router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
		},
		[pathname, router],
	);

	const setFilters = useCallback(
		(patch: Partial<SearchFilterState>) => {
			const next: SearchFilterState = {
				...filters,
				...patch,
			};

			if (patch.semester !== undefined) {
				writeStoredSemester(patch.semester);
			}

			replaceFilters(next);
		},
		[filters, replaceFilters],
	);

	const toggleArrayValue = useCallback(
		<T extends string | number>(key: 'departmentID' | 'courseType' | 'grade' | 'dayNum', value: T) => {
			const current = filters[key] as T[];
			const nextValues = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];

			setFilters({
				[key]: nextValues,
			} as Partial<SearchFilterState>);
		},
		[filters, setFilters],
	);

	const clearFilters = useCallback(() => {
		const semester = filters.semester;
		replaceFilters({
			semester,
			departmentID: [],
			courseType: [],
			grade: [],
			dayNum: [],
			periodFrom: undefined,
			periodTo: undefined,
			courseName: undefined,
		});
	}, [filters.semester, replaceFilters]);

	useEffect(() => {
		if (!facetsReady || semesterResolvedRef.current) {
			return;
		}

		semesterResolvedRef.current = true;

		if (availableSemesters.length === 0) {
			setIsSemesterReady(true);
			return;
		}

		const urlSemester = parseSearchFilters(searchParams).semester;
		const resolved = resolveSemester(urlSemester, readStoredSemester(), availableSemesters);

		if (resolved === undefined) {
			setIsSemesterReady(true);
			return;
		}

		writeStoredSemester(resolved);

		if (urlSemester !== resolved) {
			const current = parseSearchFilters(searchParams);
			replaceFilters({
				...current,
				semester: resolved,
			});
		}

		setIsSemesterReady(true);
	}, [availableSemesters, facetsReady, replaceFilters, searchParams]);

	useEffect(() => {
		if (!facetsReady || departmentsSanitizedRef.current) {
			return;
		}

		departmentsSanitizedRef.current = true;

		const urlDepartmentIDs = parseSearchFilters(searchParams).departmentID;
		const sanitized = sanitizeDepartmentIds(urlDepartmentIDs, availableDepartments);

		if (sanitized.length === urlDepartmentIDs.length) {
			return;
		}

		const current = parseSearchFilters(searchParams);
		replaceFilters({
			...current,
			semester: resolveSemester(current.semester, readStoredSemester(), availableSemesters),
			departmentID: sanitized,
		});
	}, [availableDepartments, availableSemesters, facetsReady, replaceFilters, searchParams]);

	const apiParams = useMemo(() => toCourseSearchParams(filters), [filters]);

	return {
		filters,
		apiParams,
		isSemesterReady,
		setFilters,
		toggleArrayValue,
		clearFilters,
	};
}
