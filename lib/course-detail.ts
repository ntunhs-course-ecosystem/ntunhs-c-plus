import type { Course } from '@/lib/course-api';

export type CourseDetailSection = {
	title: string;
	content: string;
};

const DETAIL_SECTIONS = [
	{ key: 'courseAbstract' as const, title: '中文課程摘要' },
	{ key: 'courseEngAbstract' as const, title: '英文課程摘要' },
	{ key: 'note' as const, title: '課表備註' },
] as const;

function isNonEmptyText(value: string | null | undefined): value is string {
	return typeof value === 'string' && value.trim().length > 0;
}

/** ADR-0005：至少一項詳細內容非空才顯示 trigger */
export function hasCourseDetailContent(course: Course): boolean {
	return (
		isNonEmptyText(course.courseAbstract) ||
		isNonEmptyText(course.courseEngAbstract) ||
		isNonEmptyText(course.note)
	);
}

export function buildCourseDetailSections(course: Course): CourseDetailSection[] {
	return DETAIL_SECTIONS.flatMap(({ key, title }) => {
		const content = course[key];
		if (!isNonEmptyText(content)) {
			return [];
		}

		return [{ title, content: content.trim() }];
	});
}

export function formatCourseSchedule(course: Course): string {
	return `${course.day} 第 ${course.startPeriod}–${course.endPeriod} 節`;
}

export function formatCourseDialogSubtitle(course: Course): string {
	return `${course.department} · ${formatCourseSchedule(course)}`;
}
