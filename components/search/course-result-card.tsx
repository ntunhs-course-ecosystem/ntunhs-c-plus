import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Course } from '@/lib/course-api';
import { formatCourseSchedule, hasCourseDetailContent } from '@/lib/course-detail';
import { getCourseTypeStyle } from '@/lib/course-type-style';
import { cn } from '@/lib/utils';

type CourseResultCardProps = {
	course: Course;
	isInDraft: boolean;
	hasProspectiveConflict: boolean;
	onShowDetail: (course: Course) => void;
	onAdd: (course: Course) => void;
};

function PlusIcon({ className }: { className?: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden
		>
			<path d="M12 5v14M5 12h14" />
		</svg>
	);
}

function CheckIcon({ className }: { className?: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={className}
			aria-hidden
		>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	);
}

export function CourseResultCard({
	course,
	isInDraft,
	hasProspectiveConflict,
	onShowDetail,
	onAdd,
}: CourseResultCardProps) {
	const showDetailTrigger = hasCourseDetailContent(course);
	const showConflictStyle = hasProspectiveConflict && !isInDraft;
	const courseTypeStyle = getCourseTypeStyle(course.courseType);

	return (
		<article
			className={cn(
				'flex gap-2 rounded-lg border bg-muted/10 p-3',
				showConflictStyle ? 'border-destructive/50' : 'border-border',
			)}
		>
			<div className="min-w-0 flex-1">
				<h3 className="text-sm font-medium leading-snug">{course.courseName}</h3>
				<p className="mt-1 text-xs text-muted-foreground">{course.department}</p>
				<dl className="mt-2 space-y-1 text-xs text-muted-foreground">
					<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
						<dt className="sr-only">課別</dt>
						<dd>
							<Badge variant="outline" className={cn('text-xs', courseTypeStyle.badgeClassName)}>
								{courseTypeStyle.label}
							</Badge>
						</dd>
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
				{showDetailTrigger ? (
					<Button
						type="button"
						variant="link"
						size="sm"
						className="mt-2 h-auto justify-start px-0"
						onClick={() => onShowDetail(course)}
					>
						詳細資訊
					</Button>
				) : null}
			</div>
			<div className="flex shrink-0 items-center">
				<Button
					type="button"
					variant={showConflictStyle ? 'destructive' : 'outline'}
					size="icon-sm"
					disabled={isInDraft}
					aria-label={isInDraft ? '已加入預排課表' : '加入預排課表'}
					onClick={() => onAdd(course)}
				>
					{isInDraft ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
				</Button>
			</div>
		</article>
	);
}
