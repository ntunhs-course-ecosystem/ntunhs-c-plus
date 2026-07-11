import { describe, expect, it } from 'vitest';

import type { Course } from '@/lib/course-api';

import {
	computeConflictIds,
	coursesConflict,
	findConflictsWith,
	formatConflictCourseLine,
	getCoursesForScheduleCell,
	periodsOverlap,
} from './schedule-conflict';

function makeCourse(overrides: Partial<Course> = {}): Course {
	return {
		id: 1,
		semester: 1142,
		courseFullID: 'A001',
		courseName: '測試課程',
		courseEngName: null,
		department: '護理系',
		departmentID: 'NUR',
		courseType: '專業必修(系所)',
		subjectID: 'NUR101',
		subjectGroup: '',
		grade: '1',
		classGroup: '',
		className: '',
		classID: '',
		credit: 2,
		totalOfTakingStudents: null,
		numberOfTakingStudents: 30,
		weekNumber: '',
		day: '週一',
		dayNum: 1,
		startPeriod: 3,
		endPeriod: 4,
		startTime: '10:10',
		endTime: '12:00',
		courseLocation: null,
		mainTeacherName: '王老師',
		multipleTeacherName: null,
		note: null,
		courseAbstract: null,
		courseEngAbstract: null,
		...overrides,
	};
}

describe('periodsOverlap', () => {
	it('不同星期不 overlap', () => {
		expect(
			periodsOverlap(
				{ dayNum: 1, startPeriod: 3, endPeriod: 4 },
				{ dayNum: 2, startPeriod: 3, endPeriod: 4 },
			),
		).toBe(false);
	});

	it('相鄰節次不重疊', () => {
		expect(
			periodsOverlap(
				{ dayNum: 1, startPeriod: 3, endPeriod: 4 },
				{ dayNum: 1, startPeriod: 5, endPeriod: 6 },
			),
		).toBe(false);
	});

	it('重疊節次回傳 true', () => {
		expect(
			periodsOverlap(
				{ dayNum: 1, startPeriod: 3, endPeriod: 5 },
				{ dayNum: 1, startPeriod: 4, endPeriod: 6 },
			),
		).toBe(true);
	});
});

describe('findConflictsWith', () => {
	it('排除自身 id', () => {
		const course = makeCourse({ id: 1 });
		expect(findConflictsWith(course, [course])).toEqual([]);
	});

	it('回傳衝堂課程', () => {
		const a = makeCourse({ id: 1, startPeriod: 3, endPeriod: 4 });
		const b = makeCourse({ id: 2, courseName: '解剖學', startPeriod: 4, endPeriod: 5 });
		expect(findConflictsWith(a, [b]).map((c) => c.id)).toEqual([2]);
	});
});

describe('computeConflictIds', () => {
	it('無衝堂回傳空集合', () => {
		const draft = [
			makeCourse({ id: 1, dayNum: 1, startPeriod: 1, endPeriod: 2 }),
			makeCourse({ id: 2, dayNum: 2, startPeriod: 1, endPeriod: 2 }),
		];
		expect(computeConflictIds(draft).size).toBe(0);
	});

	it('衝堂對雙方皆列入', () => {
		const draft = [
			makeCourse({ id: 1, startPeriod: 3, endPeriod: 4 }),
			makeCourse({ id: 2, startPeriod: 4, endPeriod: 5 }),
		];
		expect(computeConflictIds(draft)).toEqual(new Set([1, 2]));
	});
});

describe('getCoursesForScheduleCell', () => {
	it('僅回傳涵蓋該節次的課程', () => {
		const draft = [
			makeCourse({ id: 1, dayNum: 1, startPeriod: 3, endPeriod: 5 }),
			makeCourse({ id: 2, dayNum: 1, startPeriod: 6, endPeriod: 7 }),
		];
		expect(getCoursesForScheduleCell(draft, 1, 4).map((c) => c.id)).toEqual([1]);
	});
});

describe('formatConflictCourseLine', () => {
	it('格式化衝突課程列', () => {
		expect(formatConflictCourseLine(makeCourse())).toBe('測試課程 · 週一 第 3–4 節');
	});
});

describe('coursesConflict', () => {
	it('委派至 periodsOverlap', () => {
		expect(coursesConflict(makeCourse({ id: 1 }), makeCourse({ id: 2, dayNum: 2 }))).toBe(false);
	});
});
