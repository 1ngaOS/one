import { describe, expect, it } from 'vitest';
import { APP_NAME, describeApp } from './app';

describe('app metadata', () => {
	it('formats the project workspace title', () => {
		expect(describeApp('acme')).toBe('acme web');
	});

	it('exposes the workspace package name', () => {
		expect(APP_NAME).toBe('@agency/web');
	});
});
