<script lang="ts">
	import { APP_NAME, describeApp } from '../lib/app';

	const title = describeApp('__PROJECT_NAME__');
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content="SvelteKit web application for __PROJECT_NAME__" />
</svelte:head>

<main>
	<p class="eyebrow">{APP_NAME}</p>
	<h1>{title}</h1>
	<p>SvelteKit with Svelte 5 runes, TypeScript, Vitest, and a Node server adapter is ready.</p>
</main>

<style>
	main {
		display: grid;
		place-content: center;
		gap: 0.75rem;
		min-height: 100vh;
		margin: 0;
		padding: 2rem;
		font-family: Inter, ui-sans-serif, system-ui, sans-serif;
		color: #0f172a;
		background: #f8fafc;
	}

	.eyebrow {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #2563eb;
	}

	h1 {
		margin: 0;
		font-size: clamp(2rem, 5vw, 3.5rem);
		line-height: 1.05;
		text-transform: capitalize;
	}

	p:last-child {
		max-width: 42rem;
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.6;
		color: #475569;
	}
</style>
