/** 預排課表節次數，與 Filter Catalog `periodFrom`/`periodTo` 值域一致 */
export const DRAFT_SCHEDULE_PERIOD_COUNT = 14;

export const DRAFT_SCHEDULE_WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'] as const;

/** 節次對應上課時間，與校內課表一致 */
export const DRAFT_SCHEDULE_PERIOD_TIME_LABELS = [
	'08:10~09:00',
	'09:10~10:00',
	'10:10~11:00',
	'11:10~12:00',
	'12:40~13:30',
	'13:40~14:30',
	'14:40~15:30',
	'15:40~16:30',
	'16:40~17:30',
	'17:40~18:30',
	'18:35~19:25',
	'19:30~20:20',
	'20:25~21:15',
	'21:20~22:10',
] as const;

/** 每格約 3 行課名（~80px） */
export const DRAFT_SCHEDULE_CELL_CLASS = 'min-h-20';
