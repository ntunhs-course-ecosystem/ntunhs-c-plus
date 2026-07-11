import type { Metadata } from 'next';

import { SiteHeader } from '@/components/layout/site-header';

export const metadata: Metadata = {
	title: '免責聲明 | 北護課程搜尋',
	description: '北護課程搜尋（NTUNHS C+）免責聲明與隱私相關說明',
};

const sections = [
	{
		title: '非官方聲明',
		paragraphs: [
			'本網站「北護課程搜尋（NTUNHS C+）」為學生／社群維護的課程查詢工具，並非國立臺北護理健康大學官方網站或教務系統。',
			'網站名稱、校名僅用於識別服務對象，不代表學校之背書、授權或合作關係。',
		],
	},
	{
		title: '資料來源與準確性',
		paragraphs: [
			'課程資料由公開來源擷取並整理，可能因學校公告更新、擷取時間或轉換過程而與官方資訊不一致。',
			'選課、修課、抵免、畢業資格等事宜，請以學校官方公告、選課系統及系所說明為準。本網站不提供任何學術或行政效力之保證。',
		],
	},
	{
		title: '使用風險與免責',
		paragraphs: [
			'您使用本網站所產生之任何直接、間接、附帶或衍生損害（包含但不限於選課決策錯誤、課程衝堂未察覺、資料遺失），維護者於法律允許之範圍內不負賠償責任。',
			'本網站依「現狀」提供，不保證服務持續可用、無錯誤或符合特定目的。',
		],
	},
	{
		title: '本地儲存與隱私',
		paragraphs: [
			'本網站不要求註冊帳號，亦不主動收集可識別個人身分之資料至伺服器。',
			'為改善使用體驗，瀏覽器可能於本機（localStorage）儲存：最近選擇的學期、預排課表草稿、色彩主題偏好等。這些資料僅存於您的裝置，您可透過瀏覽器清除網站資料刪除。',
			'課程搜尋請求會由您的瀏覽器直接連線至課程 API 服務；我們不販售您的資料。若未來服務架構變更，將於此頁更新說明。',
		],
	},
] as const;

export default function PrivacyPolicyPage() {
	return (
		<div className="flex min-h-full flex-col">
			<SiteHeader />
			<main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 md:px-6 md:py-10">
				<header className="mb-8 space-y-2">
					<h1 className="text-2xl font-semibold tracking-tight">免責聲明</h1>
					<p className="text-sm text-muted-foreground">最後更新：2026 年 7 月</p>
				</header>

				<div className="space-y-8">
					{sections.map((section) => (
						<section key={section.title} className="space-y-3">
							<h2 className="text-lg font-medium">{section.title}</h2>
							{section.paragraphs.map((paragraph) => (
								<p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
									{paragraph}
								</p>
							))}
						</section>
					))}
				</div>
			</main>
		</div>
	);
}
