'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Course } from '@/lib/course-api';
import { readDraftSchedule, writeDraftSchedule } from '@/lib/draft-schedule-storage';
import { computeConflictIds, findConflictsWith } from '@/lib/schedule-conflict';

export type UseDraftScheduleResult = {
	courses: Course[];
	conflictIds: Set<number>;
	isHydrated: boolean;
	addCourse: (course: Course) => void;
	removeCourse: (courseId: number) => void;
	isInDraft: (courseId: number) => boolean;
	hasProspectiveConflict: (candidate: Course) => boolean;
	getConflictsWith: (candidate: Course) => Course[];
};

/** ADR-0006：當前學期預排課表 state + localStorage 同步 */
export function useDraftSchedule(semester: number | undefined): UseDraftScheduleResult {
	const [courses, setCourses] = useState<Course[]>([]);
	const [isHydrated, setIsHydrated] = useState(false);

	useEffect(() => {
		if (semester === undefined) {
			setCourses([]);
			setIsHydrated(true);
			return;
		}

		setCourses(readDraftSchedule(semester));
		setIsHydrated(true);
	}, [semester]);

	const persist = useCallback(
		(next: Course[]) => {
			if (semester === undefined) {
				return;
			}

			writeDraftSchedule(semester, next);
		},
		[semester],
	);

	const conflictIds = useMemo(() => computeConflictIds(courses), [courses]);
	const draftIdSet = useMemo(() => new Set(courses.map((course) => course.id)), [courses]);

	const addCourse = useCallback(
		(course: Course) => {
			setCourses((previous) => {
				if (previous.some((item) => item.id === course.id)) {
					return previous;
				}

				const next = [...previous, course];
				persist(next);
				return next;
			});
		},
		[persist],
	);

	const removeCourse = useCallback(
		(courseId: number) => {
			setCourses((previous) => {
				const next = previous.filter((course) => course.id !== courseId);
				persist(next);
				return next;
			});
		},
		[persist],
	);

	const isInDraft = useCallback((courseId: number) => draftIdSet.has(courseId), [draftIdSet]);

	const hasProspectiveConflict = useCallback(
		(candidate: Course) => {
			if (draftIdSet.has(candidate.id)) {
				return false;
			}

			return findConflictsWith(candidate, courses).length > 0;
		},
		[courses, draftIdSet],
	);

	const getConflictsWith = useCallback(
		(candidate: Course) => findConflictsWith(candidate, courses),
		[courses],
	);

	return {
		courses,
		conflictIds,
		isHydrated,
		addCourse,
		removeCourse,
		isInDraft,
		hasProspectiveConflict,
		getConflictsWith,
	};
}
