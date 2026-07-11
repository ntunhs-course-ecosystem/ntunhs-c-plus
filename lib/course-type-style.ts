import { FILTER_CATALOG, type CourseTypeValue } from '@/lib/filter-catalog';

export type CourseTypeStyleKey = 'ge-req' | 'ge-ele' | 'maj-req' | 'maj-ele' | 'fallback';

export type CourseTypeStyle = {
	label: string;
	styleKey: CourseTypeStyleKey;
	badgeClassName: string;
	chipClassName: string;
	accentBorderClassName: string;
};

const COURSE_TYPE_STYLE_BY_VALUE: Record<CourseTypeValue, Exclude<CourseTypeStyleKey, 'fallback'>> = {
	'通識必修(通識)': 'ge-req',
	'通識選修(通識)': 'ge-ele',
	'專業必修(系所)': 'maj-req',
	'專業選修(系所)': 'maj-ele',
};

const COURSE_TYPE_LABEL_BY_VALUE = Object.fromEntries(
	FILTER_CATALOG.courseTypes.map((item) => [item.value, item.label]),
) as Record<CourseTypeValue, string>;

const COURSE_TYPE_STYLE_CLASSES: Record<
	Exclude<CourseTypeStyleKey, 'fallback'>,
	Pick<CourseTypeStyle, 'badgeClassName' | 'chipClassName' | 'accentBorderClassName'>
> = {
	'ge-req': {
		badgeClassName: 'border-course-ge-req-border bg-course-ge-req text-course-ge-req-fg',
		chipClassName: 'border-course-ge-req-border bg-course-ge-req text-course-ge-req-fg',
		accentBorderClassName: 'border-l-course-ge-req-accent',
	},
	'ge-ele': {
		badgeClassName: 'border-course-ge-ele-border bg-course-ge-ele text-course-ge-ele-fg',
		chipClassName: 'border-course-ge-ele-border bg-course-ge-ele text-course-ge-ele-fg',
		accentBorderClassName: 'border-l-course-ge-ele-accent',
	},
	'maj-req': {
		badgeClassName: 'border-course-maj-req-border bg-course-maj-req text-course-maj-req-fg',
		chipClassName: 'border-course-maj-req-border bg-course-maj-req text-course-maj-req-fg',
		accentBorderClassName: 'border-l-course-maj-req-accent',
	},
	'maj-ele': {
		badgeClassName: 'border-course-maj-ele-border bg-course-maj-ele text-course-maj-ele-fg',
		chipClassName: 'border-course-maj-ele-border bg-course-maj-ele text-course-maj-ele-fg',
		accentBorderClassName: 'border-l-course-maj-ele-accent',
	},
};

const FALLBACK_STYLE: Pick<CourseTypeStyle, 'badgeClassName' | 'chipClassName' | 'accentBorderClassName'> = {
	badgeClassName: 'border-border bg-muted text-muted-foreground',
	chipClassName: 'border-border bg-muted text-muted-foreground',
	accentBorderClassName: 'border-l-muted-foreground',
};

function isCourseTypeValue(value: string): value is CourseTypeValue {
	return value in COURSE_TYPE_STYLE_BY_VALUE;
}

export function getCourseTypeStyle(courseType: string): CourseTypeStyle {
	if (!isCourseTypeValue(courseType)) {
		return {
			label: courseType,
			styleKey: 'fallback',
			...FALLBACK_STYLE,
		};
	}

	const styleKey = COURSE_TYPE_STYLE_BY_VALUE[courseType];
	const styleClasses = COURSE_TYPE_STYLE_CLASSES[styleKey];

	return {
		label: COURSE_TYPE_LABEL_BY_VALUE[courseType],
		styleKey,
		...styleClasses,
	};
}
