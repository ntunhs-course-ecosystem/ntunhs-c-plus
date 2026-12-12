(async () => {
	const waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
	const deadline = Date.now() + 75_000;

	let section;
	let cell;
	while (Date.now() < deadline) {
		section = document.querySelector('section[aria-label="預排課表"]');
		cell = section?.querySelector('[aria-label^="查詢週"]');
		if (section && cell && !cell.classList.contains('opacity-60')) {
			break;
		}
		await waitMs(300);
	}

	if (!section || !cell) {
		return false;
	}

	document.getElementById('moli-draft-hover-style')?.remove();
	cell.id = 'moli-draft-hover-demo';
	cell.style.outline = '2px solid color-mix(in oklab, var(--primary) 65%, transparent)';
	cell.style.outlineOffset = '1px';

	const style = document.createElement('style');
	style.id = 'moli-draft-hover-style';
	style.textContent = `
		#moli-draft-hover-demo {
			border-color: color-mix(in oklab, var(--primary) 40%, transparent) !important;
			background-color: color-mix(in oklab, var(--muted) 40%, transparent) !important;
		}
		#moli-draft-hover-demo [data-moli-plus] {
			opacity: 1 !important;
		}
	`;
	document.head.appendChild(style);

	const plusSpan = cell.querySelector('span[aria-hidden]');
	if (plusSpan) {
		plusSpan.setAttribute('data-moli-plus', '');
	}

	section.scrollIntoView({ block: 'start', inline: 'nearest' });
	window.scrollTo({ top: Math.max(0, section.getBoundingClientRect().top + window.scrollY - 72), behavior: 'instant' });

	return true;
})();