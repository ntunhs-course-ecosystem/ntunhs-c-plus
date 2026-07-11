import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Course } from '@/lib/course-api';

import {
	draftScheduleStorageKey,
	readDraftSchedule,
	writeDraftSchedule,
} from './draft-schedule-storage';

const sampleCourse = { id: 42, courseName: '護理學導論' } as Course;

function createLocalStorageMock(): Storage {
	const store = new Map<string, string>();
	return {
		get length() {
			return store.size;
		},
		clear: () => store.clear(),
		getItem: (key: string) => store.get(key) ?? null,
		key: (index: number) => [...store.keys()][index] ?? null,
		removeItem: (key: string) => store.delete(key),
		setItem: (key: string, value: string) => store.set(key, value),
	};
}

describe('draftScheduleStorageKey', () => {
	it('依學期組 key', () => {
		expect(draftScheduleStorageKey(1142)).toBe('ntunhs-c-plus:draft-schedule:1142');
	});
});

describe('readDraftSchedule / writeDraftSchedule', () => {
	beforeEach(() => {
		const localStorage = createLocalStorageMock();
		vi.stubGlobal('window', { localStorage });
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('無資料時回傳空陣列', () => {
		expect(readDraftSchedule(1142)).toEqual([]);
	});

	it('寫入後可讀回', () => {
		writeDraftSchedule(1142, [sampleCourse]);
		expect(readDraftSchedule(1142)).toEqual([sampleCourse]);
	});

	it('損毀 JSON 回傳空陣列', () => {
		window.localStorage.setItem(draftScheduleStorageKey(1142), '{invalid');
		expect(readDraftSchedule(1142)).toEqual([]);
	});
});
