import { describe, expect, it } from 'vitest';

import { contrastRatio, oklchToRgb, type OklchColor } from './color-contrast';

type CourseTypeColorPair = {
	name: string;
	foreground: OklchColor;
	background: OklchColor;
};

// 與 app/globals.css 課別 token 同步 / Keep in sync with course-type CSS variables
const LIGHT_COURSE_TYPE_COLORS: CourseTypeColorPair[] = [
	{
		name: '通識必修',
		background: { l: 0.93, c: 0.04, h: 252 },
		foreground: { l: 0.32, c: 0.14, h: 252 },
	},
	{
		name: '通識選修',
		background: { l: 0.95, c: 0.025, h: 252 },
		foreground: { l: 0.38, c: 0.1, h: 252 },
	},
	{
		name: '專業必修',
		background: { l: 0.93, c: 0.035, h: 175 },
		foreground: { l: 0.38, c: 0.1, h: 175 },
	},
	{
		name: '專業選修',
		background: { l: 0.94, c: 0.045, h: 85 },
		foreground: { l: 0.38, c: 0.1, h: 75 },
	},
];

const DARK_COURSE_TYPE_COLORS: CourseTypeColorPair[] = [
	{
		name: '通識必修',
		background: { l: 0.24, c: 0.06, h: 252 },
		foreground: { l: 0.82, c: 0.08, h: 252 },
	},
	{
		name: '通識選修',
		background: { l: 0.22, c: 0.045, h: 252 },
		foreground: { l: 0.78, c: 0.07, h: 252 },
	},
	{
		name: '專業必修',
		background: { l: 0.22, c: 0.04, h: 175 },
		foreground: { l: 0.8, c: 0.09, h: 175 },
	},
	{
		name: '專業選修',
		background: { l: 0.23, c: 0.05, h: 75 },
		foreground: { l: 0.86, c: 0.09, h: 85 },
	},
];

const WCAG_AA_NORMAL_TEXT = 4.5;

function assertCourseTypeContrast(pairs: CourseTypeColorPair[], theme: 'light' | 'dark') {
	for (const pair of pairs) {
		const ratio = contrastRatio(oklchToRgb(pair.foreground), oklchToRgb(pair.background));

		expect(ratio, `${theme} ${pair.name} contrast ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
	}
}

describe('course type color contrast', () => {
	it('meets WCAG AA for light theme badge/chip text', () => {
		assertCourseTypeContrast(LIGHT_COURSE_TYPE_COLORS, 'light');
	});

	it('meets WCAG AA for dark theme badge/chip text', () => {
		assertCourseTypeContrast(DARK_COURSE_TYPE_COLORS, 'dark');
	});
});
