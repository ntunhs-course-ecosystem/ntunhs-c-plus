'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Course } from '@/lib/course-api';
import { formatConflictCourseLine } from '@/lib/schedule-conflict';

type ConflictConfirmDialogProps = {
	course: Course | null;
	conflicts: Course[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
};

export function ConflictConfirmDialog({
	course,
	conflicts,
	open,
	onOpenChange,
	onConfirm,
}: ConflictConfirmDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>此課程與預排課表衝堂</DialogTitle>
					{course ? (
						<DialogDescription>
							「{course.courseName}」與以下課程時間重疊，仍要加入嗎？
						</DialogDescription>
					) : null}
				</DialogHeader>
				<ul className="space-y-2 text-sm text-muted-foreground">
					{conflicts.map((conflict) => (
						<li key={conflict.id} className="rounded-lg border border-border px-3 py-2">
							{formatConflictCourseLine(conflict)}
						</li>
					))}
				</ul>
				<DialogFooter>
					<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
						取消
					</Button>
					<Button type="button" variant="destructive" onClick={onConfirm}>
						仍要加入
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
