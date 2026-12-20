import { describe, expect, it } from 'vitest';
import { APP_SCOPES, isAppScope } from './index';

describe('app scopes', () => {
	it('exposes a non-empty scope list', () => {
		expect(APP_SCOPES.length).toBeGreaterThan(0);
	});

	it('recognizes configured scopes', () => {
		expect(isAppScope(APP_SCOPES[0])).toBe(true);
		expect(isAppScope('unknown-app')).toBe(false);
	});
});
