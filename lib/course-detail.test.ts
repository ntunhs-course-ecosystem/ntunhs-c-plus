import { describe, expect, it } from 'vitest';

import type { Course } from '@/lib/course-api';

import {
	buildCourseDetailSections,
	formatCourseDialogSubtitle,
	hasCourseDetailContent,
} from './course-detail';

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

describe('hasCourseDetailContent', () => {
	it('三欄皆空時回傳 false', () => {
		expect(hasCourseDetailContent(makeCourse())).toBe(false);
	});

	it('僅空白字元時回傳 false', () => {
		expect(hasCourseDetailContent(makeCourse({ note: '   \n  ' }))).toBe(false);
	});

	it('任一欄有內容時回傳 true', () => {
		expect(hasCourseDetailContent(makeCourse({ note: '修課限制：本系' }))).toBe(true);
	});
});

describe('buildCourseDetailSections', () => {
	it('略過空欄並保留順序', () => {
		const sections = buildCourseDetailSections(
			makeCourse({
				courseAbstract: '中文摘要',
				courseEngAbstract: null,
				note: '備註\n第二行',
			}),
		);

		expect(sections).toEqual([
			{ title: '中文課程摘要', content: '中文摘要' },
			{ title: '課表備註', content: '備註\n第二行' },
		]);
	});
});

describe('formatCourseDialogSubtitle', () => {
	it('組合系所與上課時間', () => {
		expect(formatCourseDialogSubtitle(makeCourse())).toBe('護理系 · 週一 第 3–4 節');
	});
});
