import type { Course } from '@/lib/course-api';

export const DRAFT_SCHEDULE_STORAGE_PREFIX = 'ntunhs-c-plus:draft-schedule';

export function draftScheduleStorageKey(semester: number): string {
	return `${DRAFT_SCHEDULE_STORAGE_PREFIX}:${semester}`;
}

export function readDraftSchedule(semester: number): Course[] {
	if (typeof window === 'undefined') {
		return [];
	}

	const raw = window.localStorage.getItem(draftScheduleStorageKey(semester));
	if (!raw) {
		return [];
	}

	try {
		const parsed: unknown = JSON.parse(raw);
		return Array.isArray(parsed) ? (parsed as Course[]) : [];
	} catch {
		return [];
	}
}

export function writeDraftSchedule(semester: number, courses: Course[]): void {
	if (typeof window === 'undefined') {
		return;
	}

	window.localStorage.setItem(draftScheduleStorageKey(semester), JSON.stringify(courses));
}
