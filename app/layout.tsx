import type { Metadata } from 'next';
import { Geist, Geist_Mono, Figtree } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { QueryProvider } from '@/components/providers/query-provider';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { withBasePath } from '@/lib/site-path';

const figtree = Figtree({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
});

export const metadata: Metadata = {
	metadataBase: new URL('https://ntunhs-course-ecosystem.github.io'),
	title: '北護課程查詢 | 國北護課程查詢 - NTUNHS C+',
	description:
		'北護課程查詢、國北護課程查詢一站式工具。查詢國立臺北護理健康大學（國北護）學期課程、上課時間與教室，並支援預排課表與衝堂檢查。',
	keywords: ['北護課程查詢', '國北護課程查詢', '國北護課程', '國立臺北護理健康大學', '北護大學', '選課', '課表'],
	openGraph: {
		title: '北護課程查詢 | 國北護課程查詢 - NTUNHS C+',
		description:
			'北護課程查詢、國北護課程查詢一站式工具。查詢國立臺北護理健康大學（國北護）學期課程、上課時間與教室，並支援預排課表與衝堂檢查。',
		type: 'website',
		locale: 'zh_TW',
	},
	verification: {
		google: '2dteSCGh2nYyrnsfT-Lk64am2MaakNaSYGwBDpVbKgI',
	},
	icons: {
		icon: withBasePath('/favicon.ico'),
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			lang="zh-Hant"
			className={cn('h-full', 'antialiased', geistSans.variable, geistMono.variable, 'font-sans', figtree.variable)}
			suppressHydrationWarning
		>
			<body className="flex flex-col">
				<ThemeProvider>
					<QueryProvider>{children}</QueryProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
