import { describe, expect, it } from 'vitest';

import { isSiteNavItemActive } from './site-nav';

describe('isSiteNavItemActive', () => {
	it('treats home as active for / and empty pathname', () => {
		expect(isSiteNavItemActive('/', '/')).toBe(true);
		expect(isSiteNavItemActive('', '/')).toBe(true);
	});

	it('does not mark home active on other routes', () => {
		expect(isSiteNavItemActive('/privacy-policy', '/')).toBe(false);
	});

	it('marks privacy policy route active', () => {
		expect(isSiteNavItemActive('/privacy-policy', '/privacy-policy')).toBe(true);
	});
});
