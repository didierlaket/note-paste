import esbuild from 'esbuild';

const watch = process.argv.includes('--watch');
const options = {
	entryPoints: ['main.ts'],
	bundle: true,
	external: ['obsidian'],
	format: 'cjs',
	platform: 'browser',
	target: 'es2018',
	sourcemap: watch ? 'inline' : false,
	outfile: 'main.js',
	logLevel: 'info',
};

if (watch) {
	const context = await esbuild.context(options);
	await context.watch();
	console.log('Build en surveillance : main.ts');
} else {
	await esbuild.build(options);
}
