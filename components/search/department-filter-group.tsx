'use client';

import { useMemo, useState } from 'react';

import { FilterCheckboxGroup } from '@/components/search/filter-checkbox-group';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { FacetDepartment } from '@/lib/course-api';
import { cn } from '@/lib/utils';

type DepartmentFilterGroupProps = {
	departments: readonly FacetDepartment[];
	selected: readonly string[];
	loading: boolean;
	onToggle: (departmentID: string) => void;
	className?: string;
};

export function DepartmentFilterGroup({
	departments,
	selected,
	loading,
	onToggle,
	className,
}: DepartmentFilterGroupProps) {
	const [query, setQuery] = useState('');

	const options = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return departments
			.filter((department) => {
				if (!normalizedQuery) {
					return true;
				}

				return (
					department.name.toLowerCase().includes(normalizedQuery) ||
					department.id.toLowerCase().includes(normalizedQuery)
				);
			})
			.map((department) => ({
				value: department.id,
				label: department.name,
			}));
	}, [departments, query]);

	return (
		<div className={cn('space-y-2', className)}>
			<Label htmlFor="search-department-query">系所</Label>
			<Input
				id="search-department-query"
				type="search"
				placeholder={loading ? '載入系所中…' : '搜尋系所名稱或代碼'}
				value={query}
				disabled={loading}
				onChange={(event) => setQuery(event.target.value)}
			/>
			{loading ? (
				<p className="text-sm text-muted-foreground">系所清單載入中…</p>
			) : departments.length === 0 ? (
				<p className="text-sm text-muted-foreground">無可用系所</p>
			) : options.length === 0 ? (
				<p className="text-sm text-muted-foreground">沒有符合的系所</p>
			) : (
				<div className="max-h-48 overflow-y-auto rounded-lg border border-border p-3">
					<FilterCheckboxGroup
						id="search-department"
						label="系所清單"
						className="[&_legend]:sr-only"
						options={options}
						selected={selected}
						onToggle={onToggle}
					/>
				</div>
			)}
		</div>
	);
}
