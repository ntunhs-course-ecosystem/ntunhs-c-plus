import type { CourseSearchParams, FacetDepartment } from '@/lib/course-api';
import { normalizePeriodRange } from '@/lib/course-api';
import { FILTER_CATALOG } from '@/lib/filter-catalog';

export type SearchFilterState = {
	semester?: number;
	departmentID: string[];
	courseType: string[];
	grade: string[];
	dayNum: number[];
	periodFrom?: number;
	periodTo?: number;
	courseName?: string;
};

export const EMPTY_SEARCH_FILTERS: SearchFilterState = {
	departmentID: [],
	courseType: [],
	grade: [],
	dayNum: [],
};

const VALID_COURSE_TYPES = new Set<string>(FILTER_CATALOG.courseTypes.map((item) => item.value));
const VALID_GRADES = new Set<string>(FILTER_CATALOG.grades.map((item) => item.value));
const VALID_DAY_NUMS = new Set<number>(FILTER_CATALOG.dayNums.map((item) => item.value));
const VALID_PERIODS = new Set<number>(FILTER_CATALOG.periods.map((item) => item.value));

function parseOptionalInt(raw: string | null): number | undefined {
	if (!raw) {
		return undefined;
	}

	const value = Number(raw);
	return Number.isNaN(value) ? undefined : value;
}

function parseSemester(raw: string | null): number | undefined {
	const value = parseOptionalInt(raw);
	return value === undefined ? undefined : value;
}

export function parseSearchFilters(params: URLSearchParams): SearchFilterState {
	const courseType = params
		.getAll('courseType')
		.filter((value) => VALID_COURSE_TYPES.has(value));
	const grade = params.getAll('grade').filter((value) => VALID_GRADES.has(value));
	const dayNum = params
		.getAll('dayNum')
		.map((value) => Number(value))
		.filter((value) => !Number.isNaN(value) && VALID_DAY_NUMS.has(value));

	const periodFrom = parseOptionalInt(params.get('periodFrom'));
	const periodTo = parseOptionalInt(params.get('periodTo'));
	const courseName = params.get('courseName')?.trim();

	return {
		semester: parseSemester(params.get('semester')),
		departmentID: params.getAll('departmentID'),
		courseType,
		grade,
		dayNum,
		periodFrom: periodFrom !== undefined && VALID_PERIODS.has(periodFrom) ? periodFrom : undefined,
		periodTo: periodTo !== undefined && VALID_PERIODS.has(periodTo) ? periodTo : undefined,
		courseName: courseName ? courseName : undefined,
	};
}

export function buildSearchParams(filters: SearchFilterState): URLSearchParams {
	const params = new URLSearchParams();

	if (filters.semester !== undefined) {
		params.set('semester', String(filters.semester));
	}

	for (const value of filters.departmentID) {
		params.append('departmentID', value);
	}

	for (const value of filters.courseType) {
		params.append('courseType', value);
	}

	for (const value of filters.grade) {
		params.append('grade', value);
	}

	for (const value of filters.dayNum) {
		params.append('dayNum', String(value));
	}

	if (filters.periodFrom !== undefined) {
		params.set('periodFrom', String(filters.periodFrom));
	}

	if (filters.periodTo !== undefined) {
		params.set('periodTo', String(filters.periodTo));
	}

	if (filters.courseName) {
		params.set('courseName', filters.courseName);
	}

	return params;
}

export function toCourseSearchParams(filters: SearchFilterState): CourseSearchParams {
	const normalizedPeriod = normalizePeriodRange(filters.periodFrom, filters.periodTo);

	return {
		semester: filters.semester !== undefined ? [filters.semester] : undefined,
		departmentID: filters.departmentID.length > 0 ? filters.departmentID : undefined,
		courseType: filters.courseType.length > 0 ? filters.courseType : undefined,
		grade: filters.grade.length > 0 ? filters.grade : undefined,
		dayNum: filters.dayNum.length > 0 ? filters.dayNum : undefined,
		periodFrom: normalizedPeriod.periodFrom,
		periodTo: normalizedPeriod.periodTo,
		courseName: filters.courseName,
	};
}

function findCourseTypeLabel(value: string): string {
	return FILTER_CATALOG.courseTypes.find((item) => item.value === value)?.label ?? value;
}

function findDayLabel(value: number): string {
	return FILTER_CATALOG.dayNums.find((item) => item.value === value)?.label ?? `週${value}`;
}

function findDepartmentLabel(id: string, departments: readonly FacetDepartment[]): string {
	return departments.find((item) => item.id === id)?.name ?? id;
}

export function sanitizeDepartmentIds(departmentIDs: string[], departments: readonly FacetDepartment[]): string[] {
	if (departments.length === 0) {
		// facets 未載入前不帶入 URL 系所，避免無效 ID 打到 Search API
		return [];
	}

	const validIds = new Set(departments.map((item) => item.id));
	return departmentIDs.filter((id) => validIds.has(id));
}

export function formatFilterSummary(filters: SearchFilterState, departments: readonly FacetDepartment[] = []): string {
	const parts: string[] = [];

	if (filters.semester !== undefined) {
		parts.push(`${filters.semester} 學期`);
	}

	for (const id of filters.departmentID) {
		parts.push(findDepartmentLabel(id, departments));
	}

	for (const value of filters.courseType) {
		parts.push(findCourseTypeLabel(value));
	}

	for (const value of filters.grade) {
		parts.push(`${value} 年級`);
	}

	for (const value of filters.dayNum) {
		parts.push(findDayLabel(value));
	}

	if (filters.periodFrom !== undefined || filters.periodTo !== undefined) {
		const normalized = normalizePeriodRange(filters.periodFrom, filters.periodTo);
		const from = normalized.periodFrom ?? filters.periodFrom ?? '1';
		const to = normalized.periodTo ?? filters.periodTo ?? '14';
		parts.push(`第 ${from}–${to} 節`);
	}

	if (filters.courseName) {
		parts.push(`「${filters.courseName}」`);
	}

	return parts.length > 0 ? parts.join(' · ') : '尚未設定篩選條件';
}

export function countActiveFilters(filters: SearchFilterState): number {
	let count = 0;

	if (filters.semester !== undefined) {
		count += 1;
	}

	count += filters.departmentID.length;
	count += filters.courseType.length;
	count += filters.grade.length;
	count += filters.dayNum.length;

	if (filters.periodFrom !== undefined || filters.periodTo !== undefined) {
		count += 1;
	}

	if (filters.courseName) {
		count += 1;
	}

	return count;
}
