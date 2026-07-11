import Link from 'next/link';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

function InfoIcon({ className }: { className?: string }) {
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
			<circle cx="12" cy="12" r="10" />
			<path d="M12 16v-4" />
			<path d="M12 8h.01" />
		</svg>
	);
}

type ThirdPartyNoticeAlertProps = {
	className?: string;
};

export function ThirdPartyNoticeAlert({ className }: ThirdPartyNoticeAlertProps) {
	return (
		<Alert className={cn('border-primary/30 bg-primary/5 text-foreground', className)}>
			<InfoIcon />
			<AlertTitle>第三方課程查詢工具</AlertTitle>
			<AlertDescription>
				本網站為學生／社群維護的第三方系統，並非學校官方網站或教務系統。課程資料可能與官方公告不一致，選課與修課事宜請以學校官方公告與選課系統為準。
				<Link href="/privacy-policy" className="ml-1 font-medium text-foreground">
					詳見免責聲明
				</Link>
			</AlertDescription>
		</Alert>
	);
}
