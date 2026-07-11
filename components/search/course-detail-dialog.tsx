'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import type { Course } from '@/lib/course-api';
import { buildCourseDetailSections, formatCourseDialogSubtitle } from '@/lib/course-detail';

type CourseDetailDialogProps = {
	course: Course | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CourseDetailDialog({ course, open, onOpenChange }: CourseDetailDialogProps) {
	const sections = course ? buildCourseDetailSections(course) : [];

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				{course ? (
					<>
						<DialogHeader>
							<DialogTitle>{course.courseName}</DialogTitle>
							<DialogDescription>{formatCourseDialogSubtitle(course)}</DialogDescription>
						</DialogHeader>
						<div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
							{sections.map((section) => (
								<section key={section.title}>
									<h3 className="text-sm font-medium">{section.title}</h3>
									<p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{section.content}</p>
								</section>
							))}
						</div>
					</>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
