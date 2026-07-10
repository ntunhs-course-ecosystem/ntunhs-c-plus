export const PERIOD_MIN = 1;
export const PERIOD_MAX = 14;

const DAY_LABELS: Record<number, string> = {
	1: '週一',
	2: '週二',
	3: '週三',
	4: '週四',
	5: '週五',
	6: '週六',
	7: '週日',
};

function rangeInclusive(from: number, to: number): number[] {
	return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

export const FILTER_CATALOG = {
	courseTypes: [
		{ value: '通識必修(通識)', label: '通識必修' },
		{ value: '通識選修(通識)', label: '通識選修' },
		{ value: '專業必修(系所)', label: '專業必修' },
		{ value: '專業選修(系所)', label: '專業選修' },
	] as const,
	grades: rangeInclusive(1, 7).map((value) => ({
		value: String(value),
		label: `${value} 年級`,
	})),
	dayNums: rangeInclusive(1, 7).map((value) => ({
		value,
		label: DAY_LABELS[value],
	})),
	periods: rangeInclusive(PERIOD_MIN, PERIOD_MAX).map((value) => ({
		value,
		label: `第 ${value} 節`,
	})),
} as const;

export type CourseTypeValue = (typeof FILTER_CATALOG.courseTypes)[number]['value'];
export type GradeValue = (typeof FILTER_CATALOG.grades)[number]['value'];
export type DayNumValue = (typeof FILTER_CATALOG.dayNums)[number]['value'];
export type PeriodValue = (typeof FILTER_CATALOG.periods)[number]['value'];
