export const APP_SCOPES = __APP_SCOPES__ as const;

export type AppScope = (typeof APP_SCOPES)[number];

export function isAppScope(value: string): value is AppScope {
	return (APP_SCOPES as readonly string[]).includes(value);
}
