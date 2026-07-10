import type { Course } from '@/lib/course-api';
import { cn } from '@/lib/utils';

type SearchResultsPaneProps = {
	className?: string;
	courses: Course[];
	isLoading: boolean;
	isError: boolean;
	totalHint?: number;
};

function formatCourseSchedule(course: Course): string {
	return `${course.day} 第 ${course.startPeriod}–${course.endPeriod} 節`;
}

export function SearchResultsPane({ className, courses, isLoading, isError, totalHint }: SearchResultsPaneProps) {
	return (
		<section
			className={cn(
				'relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-card',
				className,
			)}
			aria-label="搜尋結果"
			aria-busy={isLoading}
		>
			<header className="shrink-0 border-b border-border px-4 py-3">
				<h2 className="text-sm font-semibold">搜尋結果</h2>
				<p className="text-xs text-muted-foreground">
					{isLoading ? '載入中…' : totalHint !== undefined ? `本頁 ${totalHint} 筆` : '依篩選條件顯示'}
				</p>
			</header>
			{/* absolute 脫離文件流，避免長列表撐高整頁 */}
			<div className="relative min-h-0 flex-1">
				<div className="absolute inset-0 overflow-y-auto overscroll-y-contain p-4">
					<div className="flex flex-col gap-3">
					{isError ? (
						<p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
							無法載入課程資料，請稍後再試。
						</p>
					) : null}

					{!isError && isLoading ? (
						Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="h-20 animate-pulse rounded-lg border border-border bg-muted/30" aria-hidden />
						))
					) : null}

					{!isError && !isLoading && courses.length === 0 ? (
						<p className="py-8 text-center text-sm text-muted-foreground">沒有符合條件的課程</p>
					) : null}

					{!isError && !isLoading
						? courses.map((course) => (
								<article key={course.id} className="rounded-lg border border-border bg-muted/10 p-3">
									<h3 className="text-sm font-medium leading-snug">{course.courseName}</h3>
									<p className="mt-1 text-xs text-muted-foreground">{course.department}</p>
									<dl className="mt-2 space-y-1 text-xs text-muted-foreground">
										<div className="flex flex-wrap gap-x-2">
											<dt className="sr-only">課別</dt>
											<dd>{course.courseType}</dd>
											<span aria-hidden>·</span>
											<dt className="sr-only">年級</dt>
											<dd>{course.grade} 年級</dd>
										</div>
										<div>
											<dt className="sr-only">上課時間</dt>
											<dd>{formatCourseSchedule(course)}</dd>
										</div>
										<div>
											<dt className="sr-only">教師</dt>
											<dd>{course.mainTeacherName}</dd>
										</div>
									</dl>
								</article>
							))
						: null}
					</div>
				</div>
			</div>
		</section>
	);
}
