import { describe, expect, it } from 'vitest';

import { PERIOD_MAX } from '@/lib/filter-catalog';

import {
	buildScheduleCellSearchParams,
	formatScheduleCellDialogTitle,
	serializeScheduleCellSearchFilterKey,
} from './schedule-cell-search';

describe('buildScheduleCellSearchParams', () => {
	it('依格子與學期建構第 N 節起查詢參數', () => {
		expect(buildScheduleCellSearchParams({ dayNum: 2, period: 3 }, 1142)).toEqual({
			semester: [1142],
			dayNum: [2],
			periodFrom: 3,
			periodTo: PERIOD_MAX,
		});
	});

	it('trim 後的課名才帶入 courseName', () => {
		expect(buildScheduleCellSearchParams({ dayNum: 1, period: 1 }, 1142, '  護理  ')).toEqual({
			semester: [1142],
			dayNum: [1],
			periodFrom: 1,
			periodTo: PERIOD_MAX,
			courseName: '護理',
		});
	});

	it('空課名不帶 courseName', () => {
		expect(buildScheduleCellSearchParams({ dayNum: 1, period: 1 }, 1142, '   ')).toEqual({
			semester: [1142],
			dayNum: [1],
			periodFrom: 1,
			periodTo: PERIOD_MAX,
		});
	});
});

describe('formatScheduleCellDialogTitle', () => {
	it('格式化 Dialog 標題', () => {
		expect(formatScheduleCellDialogTitle({ dayNum: 2, period: 3 })).toBe('週二 · 第 3 節');
	});
});

describe('serializeScheduleCellSearchFilterKey', () => {
	it('不含 limit 與 cursor', () => {
		const key = serializeScheduleCellSearchFilterKey({
			semester: [1142],
			dayNum: [2],
			periodFrom: 3,
			periodTo: PERIOD_MAX,
			limit: 20,
			cursor: 99,
		});

		expect(key).not.toContain('cursor');
		expect(key).not.toContain('"limit"');
		expect(JSON.parse(key)).toEqual({
			semester: [1142],
			dayNum: [2],
			periodFrom: 3,
			periodTo: PERIOD_MAX,
		});
	});
});
