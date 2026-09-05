const configuredApiUrl = (
	import.meta as ImportMeta & { env?: Record<string, string | undefined> }
).env?.VITE_API_URL?.trim();

export const API_ROOT = (configuredApiUrl || '/api').replace(/\/$/, '');