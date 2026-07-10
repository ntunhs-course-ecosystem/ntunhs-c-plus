'use client';

import { useLayoutEffect, useRef, useState } from 'react';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

/** 以 DraftSchedulePane 實際高度同步 SearchResultsPane 限高（僅 desktop） */
export function useDraftScheduleHeight() {
	const scheduleRef = useRef<HTMLElement>(null);
	const [scheduleHeight, setScheduleHeight] = useState<number | undefined>();
	const [isDesktop, setIsDesktop] = useState(false);

	useLayoutEffect(() => {
		const node = scheduleRef.current;
		if (!node) return;

		const media = window.matchMedia(DESKTOP_MEDIA_QUERY);

		const syncHeight = () => {
			const desktop = media.matches;
			setIsDesktop(desktop);
			if (!desktop) {
				setScheduleHeight(undefined);
				return;
			}
			setScheduleHeight(node.getBoundingClientRect().height);
		};

		syncHeight();

		const observer = new ResizeObserver(syncHeight);
		observer.observe(node);
		media.addEventListener('change', syncHeight);

		return () => {
			observer.disconnect();
			media.removeEventListener('change', syncHeight);
		};
	}, []);

	return { scheduleRef, scheduleHeight: isDesktop ? scheduleHeight : undefined };
}
