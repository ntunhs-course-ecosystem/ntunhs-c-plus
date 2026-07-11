import type { CourseSearchParams } from '@/lib/course-api';
import { PERIOD_MAX } from '@/lib/filter-catalog';
import { DRAFT_SCHEDULE_WEEKDAY_LABELS } from '@/lib/draft-schedule-layout';

export type ScheduleCell = {
	dayNum: number;
	period: number;
};

/** ADR-0009：格子查詢專用 params，與主搜尋 URL 篩選隔離 */
export type ScheduleCellSearchParams = Pick<
	CourseSearchParams,
	'semester' | 'dayNum' | 'periodFrom' | 'periodTo' | 'courseName' | 'limit' | 'cursor'
>;

/** ADR-0009 §2：第 N 節起至 PERIOD_MAX 的 overlap 查詢 */
export function buildScheduleCellSearchParams(
	cell: ScheduleCell,
	semester: number,
	courseName?: string,
): Omit<ScheduleCellSearchParams, 'limit' | 'cursor'> {
	const trimmedName = courseName?.trim();

	return {
		semester: [semester],
		dayNum: [cell.dayNum],
		periodFrom: cell.period,
		periodTo: PERIOD_MAX,
		...(trimmedName && trimmedName.length > 0 ? { courseName: trimmedName } : {}),
	};
}

export function formatScheduleCellDialogTitle(cell: ScheduleCell): string {
	const weekdayLabel = DRAFT_SCHEDULE_WEEKDAY_LABELS[cell.dayNum - 1];
	return `週${weekdayLabel} · 第 ${cell.period} 節`;
}

/** 課名 debounce 變更時重置分頁的 dependency key */
export function serializeScheduleCellSearchFilterKey(params: ScheduleCellSearchParams): string {
	const filters = { ...params };
	delete filters.limit;
	delete filters.cursor;
	return JSON.stringify(filters);
}
