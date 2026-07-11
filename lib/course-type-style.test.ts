import { describe, expect, it } from 'vitest';

import { getCourseTypeStyle } from './course-type-style';

describe('getCourseTypeStyle', () => {
	it('maps 通識必修 to ge-req tokens', () => {
		const style = getCourseTypeStyle('通識必修(通識)');

		expect(style.label).toBe('通識必修');
		expect(style.styleKey).toBe('ge-req');
		expect(style.badgeClassName).toContain('bg-course-ge-req');
		expect(style.chipClassName).toContain('text-course-ge-req-fg');
		expect(style.accentBorderClassName).toBe('border-l-course-ge-req-accent');
	});

	it('maps 通識選修 to ge-ele tokens', () => {
		const style = getCourseTypeStyle('通識選修(通識)');

		expect(style.label).toBe('通識選修');
		expect(style.styleKey).toBe('ge-ele');
		expect(style.badgeClassName).toContain('bg-course-ge-ele');
	});

	it('maps 專業必修 to maj-req tokens', () => {
		const style = getCourseTypeStyle('專業必修(系所)');

		expect(style.label).toBe('專業必修');
		expect(style.styleKey).toBe('maj-req');
		expect(style.badgeClassName).toContain('bg-course-maj-req');
	});

	it('maps 專業選修 to maj-ele tokens', () => {
		const style = getCourseTypeStyle('專業選修(系所)');

		expect(style.label).toBe('專業選修');
		expect(style.styleKey).toBe('maj-ele');
		expect(style.badgeClassName).toContain('bg-course-maj-ele');
	});

	it('falls back for unknown courseType', () => {
		const style = getCourseTypeStyle('未知課別');

		expect(style.label).toBe('未知課別');
		expect(style.styleKey).toBe('fallback');
		expect(style.badgeClassName).toContain('bg-muted');
		expect(style.chipClassName).toContain('text-muted-foreground');
	});
});
