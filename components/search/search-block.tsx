'use client';

import { useEffect, useState } from 'react';

import { DepartmentFilterGroup } from '@/components/search/department-filter-group';
import { FilterCheckboxGroup } from '@/components/search/filter-checkbox-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { FacetDepartment } from '@/lib/course-api';
import { FILTER_CATALOG } from '@/lib/filter-catalog';
import { countActiveFilters, formatFilterSummary, type SearchFilterState } from '@/lib/search-params';
import { cn } from '@/lib/utils';

const selectClassName =
	'flex h-9 w-full min-w-0 rounded-lg border border-input bg-input/30 px-3 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50';

type SearchBlockProps = {
	className?: string;
	filters: SearchFilterState;
	semesters: number[];
	departments: FacetDepartment[];
	facetsLoading: boolean;
	onSetFilters: (patch: Partial<SearchFilterState>) => void;
	onToggleArrayValue: <T extends string | number>(
		key: 'departmentID' | 'courseType' | 'grade' | 'dayNum',
		value: T,
	) => void;
	onClearFilters: () => void;
};

export function SearchBlock({
	className,
	filters,
	semesters,
	departments,
	facetsLoading,
	onSetFilters,
	onToggleArrayValue,
	onClearFilters,
}: SearchBlockProps) {
	const [expanded, setExpanded] = useState(false);
	const [courseNameDraft, setCourseNameDraft] = useState(filters.courseName ?? '');

	useEffect(() => {
		setCourseNameDraft(filters.courseName ?? '');
	}, [filters.courseName]);

	useEffect(() => {
		const timer = window.setTimeout(() => {
			const trimmed = courseNameDraft.trim();
			const nextValue = trimmed.length > 0 ? trimmed : undefined;

			if (nextValue !== filters.courseName) {
				onSetFilters({ courseName: nextValue });
			}
		}, 400);

		return () => window.clearTimeout(timer);
	}, [courseNameDraft, filters.courseName, onSetFilters]);

	const activeCount = countActiveFilters(filters);
	const summary = formatFilterSummary(filters, departments);

	function toggleExpanded() {
		setExpanded((value) => !value);
	}

	function handleSemesterChange(value: string) {
		if (!value) {
			return;
		}

		onSetFilters({ semester: Number(value) });
	}

	function handlePeriodChange(key: 'periodFrom' | 'periodTo', value: string) {
		onSetFilters({
			[key]: value ? Number(value) : undefined,
		});
	}

	return (
		<section className={cn('rounded-xl border border-border bg-card', className)} aria-label="課程篩選">
			<div className="flex items-center gap-2 p-3 md:p-4">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="min-w-0 flex-1 justify-start gap-2 px-2 font-normal"
					aria-expanded={expanded}
					aria-controls="search-block-panel"
					onClick={toggleExpanded}
				>
					<span className="truncate text-sm text-muted-foreground">{summary}</span>
					{activeCount > 0 ? (
						<span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{activeCount}</span>
					) : null}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-expanded={expanded}
					aria-controls="search-block-panel"
					onClick={toggleExpanded}
				>
					{expanded ? '收合' : '展開'}
				</Button>
			</div>

			{expanded ? (
				<div id="search-block-panel" className="space-y-5 border-t border-border px-3 py-4 md:px-4">
					<div className="grid gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="search-semester">學期</Label>
							<select
								id="search-semester"
								className={selectClassName}
								value={filters.semester ?? ''}
								disabled={facetsLoading || semesters.length === 0}
								onChange={(event) => handleSemesterChange(event.target.value)}
							>
								{facetsLoading ? <option value="">載入學期中…</option> : null}
								{!facetsLoading && semesters.length === 0 ? <option value="">無可用學期</option> : null}
								{semesters.map((semester) => (
									<option key={semester} value={semester}>
										{semester} 學期
									</option>
								))}
							</select>
						</div>

						<div className="space-y-2">
							<Label htmlFor="search-course-name">名稱</Label>
							<Input
								id="search-course-name"
								type="search"
								placeholder="課程名稱關鍵字"
								value={courseNameDraft}
								onChange={(event) => setCourseNameDraft(event.target.value)}
							/>
						</div>
					</div>

					<DepartmentFilterGroup
						departments={departments}
						selected={filters.departmentID}
						loading={facetsLoading}
						onToggle={(departmentID) => onToggleArrayValue('departmentID', departmentID)}
					/>

					<FilterCheckboxGroup
						id="search-course-type"
						label="課別"
						options={FILTER_CATALOG.courseTypes}
						selected={filters.courseType}
						onToggle={(value) => onToggleArrayValue('courseType', value)}
					/>

					<FilterCheckboxGroup
						id="search-grade"
						label="年級"
						options={FILTER_CATALOG.grades}
						selected={filters.grade}
						onToggle={(value) => onToggleArrayValue('grade', value)}
					/>

					<FilterCheckboxGroup
						id="search-day-num"
						label="星期"
						options={FILTER_CATALOG.dayNums}
						selected={filters.dayNum}
						onToggle={(value) => onToggleArrayValue('dayNum', value)}
					/>

					<div className="grid gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="search-period-from">開始節次</Label>
							<select
								id="search-period-from"
								className={selectClassName}
								value={filters.periodFrom ?? ''}
								onChange={(event) => handlePeriodChange('periodFrom', event.target.value)}
							>
								<option value="">不限</option>
								{FILTER_CATALOG.periods.map((period) => (
									<option key={period.value} value={period.value}>
										{period.label}
									</option>
								))}
							</select>
						</div>

						<div className="space-y-2">
							<Label htmlFor="search-period-to">結束節次</Label>
							<select
								id="search-period-to"
								className={selectClassName}
								value={filters.periodTo ?? ''}
								onChange={(event) => handlePeriodChange('periodTo', event.target.value)}
							>
								<option value="">不限</option>
								{FILTER_CATALOG.periods.map((period) => (
									<option key={period.value} value={period.value}>
										{period.label}
									</option>
								))}
							</select>
						</div>
					</div>

					<div className="flex gap-2 justify-end">
						<Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
							清除篩選
						</Button>
						{expanded && <Button
							type="button"
							variant="outline"
							size="sm"
							aria-expanded={expanded}
							aria-controls="search-block-panel"
							onClick={toggleExpanded}
						>
							收合
						</Button>}
					</div>
				</div>
			) : null}
		</section>
	);
}
