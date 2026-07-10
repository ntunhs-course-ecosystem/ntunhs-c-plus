export const SEMESTER_STORAGE_KEY = 'ntunhs-c-plus:semester';

export function readStoredSemester(): number | undefined {
	if (typeof window === 'undefined') {
		return undefined;
	}

	const raw = window.localStorage.getItem(SEMESTER_STORAGE_KEY);
	if (!raw) {
		return undefined;
	}

	const value = Number(raw);
	return Number.isNaN(value) ? undefined : value;
}

export function writeStoredSemester(semester: number): void {
	if (typeof window === 'undefined') {
		return;
	}

	window.localStorage.setItem(SEMESTER_STORAGE_KEY, String(semester));
}

/** ADR-0001 §3：URL → localStorage → facets 最新學期 */
export function resolveSemester(
	urlSemester: number | undefined,
	storedSemester: number | undefined,
	availableSemesters: number[],
): number | undefined {
	if (availableSemesters.length === 0) {
		return urlSemester;
	}

	if (urlSemester !== undefined && availableSemesters.includes(urlSemester)) {
		return urlSemester;
	}

	if (storedSemester !== undefined && availableSemesters.includes(storedSemester)) {
		return storedSemester;
	}

	return availableSemesters[0];
}
