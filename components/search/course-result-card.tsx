import { Button } from '@/components/ui/button';
import type { Course } from '@/lib/course-api';
import { formatCourseSchedule, hasCourseDetailContent } from '@/lib/course-detail';

type CourseResultCardProps = {
	course: Course;
	onShowDetail: (course: Course) => void;
};

export function CourseResultCard({ course, onShowDetail }: CourseResultCardProps) {
	const showDetailTrigger = hasCourseDetailContent(course);

	return (
		<article className="rounded-lg border border-border bg-muted/10 p-3">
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
		</article>
	);
}
