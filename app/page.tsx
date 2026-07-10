import { Suspense } from 'react';

import { SearchPage } from '@/components/search/search-page';

export default function Home() {
	return (
		<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">載入搜尋頁…</div>}>
			<SearchPage />
		</Suspense>
	);
}
