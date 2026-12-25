<script lang="ts">
	import { Breadcrumb, type BreadcrumbItem } from '../src/lib/index.ts';

	const trail: BreadcrumbItem[] = [
		{ label: 'Root Crumb', href: '/' },
		{ label: 'Folder One', href: '/one' },
		{ label: 'Folder Two', href: '/two' },
		{ label: 'Folder Three', href: '/three' },
		{ label: 'Leaf Crumb' }
	];
	const short: BreadcrumbItem[] = [
		{ label: 'Alpha Row', href: '/a' },
		{ label: 'Beta Row', href: '/b' },
		{ label: 'Gamma Row' }
	];
	const forced: BreadcrumbItem[] = [
		{ label: 'North Current', href: '/n', current: true },
		{ label: 'South Tail' }
	];
</script>

<div testid="bc" style="width: 640px;">
	<Breadcrumb items={trail} maxItems={3} />
</div>
<div testid="bc2" style="width: 640px;">
	<Breadcrumb items={short} maxItems={1} />
</div>
<div testid="bc3" style="width: 640px;">
	<Breadcrumb items={forced} />
</div>
