import type { Course } from '@/lib/course-api';

export type SchedulePeriodRange = {
	dayNum: number;
	startPeriod: number;
	endPeriod: number;
};

export function toSchedulePeriodRange(course: Course): SchedulePeriodRange {
	return {
		dayNum: course.dayNum,
		startPeriod: course.startPeriod,
		endPeriod: course.endPeriod,
	};
}

/** ADR-0006：同 dayNum 且節次區間 overlap */
export function periodsOverlap(a: SchedulePeriodRange, b: SchedulePeriodRange): boolean {
	if (a.dayNum !== b.dayNum) {
		return false;
	}

	return a.startPeriod <= b.endPeriod && a.endPeriod >= b.startPeriod;
}

export function coursesConflict(a: Course, b: Course): boolean {
	return periodsOverlap(toSchedulePeriodRange(a), toSchedulePeriodRange(b));
}

export function findConflictsWith(candidate: Course, draft: Course[]): Course[] {
	return draft.filter((existing) => existing.id !== candidate.id && coursesConflict(candidate, existing));
}

export function computeConflictIds(draft: Course[]): Set<number> {
	const conflictIds = new Set<number>();

	for (let i = 0; i < draft.length; i++) {
		for (let j = i + 1; j < draft.length; j++) {
			if (coursesConflict(draft[i], draft[j])) {
				conflictIds.add(draft[i].id);
				conflictIds.add(draft[j].id);
			}
		}
	}

	return conflictIds;
}

export function formatConflictCourseLine(course: Course): string {
	return `${course.courseName} · ${course.day} 第 ${course.startPeriod}–${course.endPeriod} 節`;
}

/** 取得指定星期、節次格子內應顯示的課程 */
export function getCoursesForScheduleCell(draft: Course[], dayNum: number, period: number): Course[] {
	return draft.filter(
		(course) => course.dayNum === dayNum && course.startPeriod <= period && course.endPeriod >= period,
	);
}
