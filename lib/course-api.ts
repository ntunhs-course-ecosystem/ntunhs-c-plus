import { PERIOD_MAX, PERIOD_MIN } from '@/lib/filter-catalog';
import type { ScheduleCellSearchParams } from '@/lib/schedule-cell-search';

export type FacetDepartment = {
	id: string;
	name: string;
};

export type FacetsResponse = {
	semesters: number[];
	departments: FacetDepartment[];
};

export type Course = {
	id: number;
	semester: number;
	courseFullID: string;
	courseName: string;
	courseEngName: string | null;
	department: string;
	departmentID: string;
	courseType: string;
	subjectID: string;
	subjectGroup: string;
	grade: string;
	classGroup: string;
	className: string;
	classID: string;
	credit: number;
	totalOfTakingStudents: number | null;
	numberOfTakingStudents: number;
	weekNumber: string;
	day: string;
	dayNum: number;
	startPeriod: number;
	endPeriod: number;
	startTime: string;
	endTime: string;
	courseLocation: string | null;
	mainTeacherName: string;
	multipleTeacherName: string | null;
	note: string | null;
	courseAbstract: string | null;
	courseEngAbstract: string | null;
};

export type CourseSearchParams = {
	semester?: number[];
	departmentID?: string[];
	department?: string[];
	courseType?: string[];
	grade?: string[];
	dayNum?: number[];
	periodFrom?: number;
	periodTo?: number;
	courseName?: string;
	limit?: number;
	cursor?: number;
};

export type CourseSearchResponse = {
	data: Course[];
	pagination: {
		hasNextPage: boolean;
		nextCursor: number | null;
	};
};

export class CourseApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
		this.name = 'CourseApiError';
	}
}

export function getCourseApiBase(): string {
	const base = process.env.NEXT_PUBLIC_COURSE_API_BASE;
	if (!base) {
		throw new Error('NEXT_PUBLIC_COURSE_API_BASE 未設定');
	}
	return base.replace(/\/$/, '');
}

/** 對齊 ADR-0005：缺省邊界補齊與倒序 swap */
export function normalizePeriodRange(periodFrom?: number, periodTo?: number): Pick<CourseSearchParams, 'periodFrom' | 'periodTo'> {
	if (periodFrom === undefined && periodTo === undefined) {
		return {};
	}

	const from = periodFrom ?? PERIOD_MIN;
	const to = periodTo ?? PERIOD_MAX;

	if (from > to) {
		return { periodFrom: to, periodTo: from };
	}

	return { periodFrom: from, periodTo: to };
}

function appendMultiValue(searchParams: URLSearchParams, key: string, values: Array<string | number> | undefined): void {
	if (!values || values.length === 0) {
		return;
	}

	for (const value of values) {
		searchParams.append(key, String(value));
	}
}

export function buildCourseSearchQuery(params: CourseSearchParams): string {
	const searchParams = new URLSearchParams();
	const { periodFrom, periodTo, ...rest } = params;
	const normalizedPeriod = normalizePeriodRange(periodFrom, periodTo);

	appendMultiValue(searchParams, 'semester', rest.semester);
	appendMultiValue(searchParams, 'departmentID', rest.departmentID);
	appendMultiValue(searchParams, 'department', rest.department);
	appendMultiValue(searchParams, 'courseType', rest.courseType);
	appendMultiValue(searchParams, 'grade', rest.grade);
	appendMultiValue(searchParams, 'dayNum', rest.dayNum);

	if (normalizedPeriod.periodFrom !== undefined) {
		searchParams.set('periodFrom', String(normalizedPeriod.periodFrom));
	}
	if (normalizedPeriod.periodTo !== undefined) {
		searchParams.set('periodTo', String(normalizedPeriod.periodTo));
	}

	if (rest.courseName) {
		searchParams.set('courseName', rest.courseName);
	}
	if (rest.limit !== undefined) {
		searchParams.set('limit', String(rest.limit));
	}
	if (rest.cursor !== undefined) {
		searchParams.set('cursor', String(rest.cursor));
	}

	return searchParams.toString();
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
	if (!response.ok) {
		throw new CourseApiError(`Course API 請求失敗：${response.status} ${response.statusText}`, response.status);
	}

	return (await response.json()) as T;
}

export async function fetchFacets(): Promise<FacetsResponse> {
	const response = await fetch(`${getCourseApiBase()}/api/v1/facets`);
	return parseJsonResponse<FacetsResponse>(response);
}

export async function fetchCourses(params: CourseSearchParams): Promise<CourseSearchResponse> {
	const query = buildCourseSearchQuery(params);
	const suffix = query ? `?${query}` : '';
	const response = await fetch(`${getCourseApiBase()}/api/v1/search${suffix}`);
	return parseJsonResponse<CourseSearchResponse>(response);
}

export const courseQueryKeys = {
	all: ['courses'] as const,
	facets: () => [...courseQueryKeys.all, 'facets'] as const,
	search: (params: CourseSearchParams) => [...courseQueryKeys.all, 'search', params] as const,
	scheduleCellSearch: (params: ScheduleCellSearchParams) =>
		[...courseQueryKeys.all, 'scheduleCellSearch', params] as const,
};
