// Bundles the playground into one file that opens without a server.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const here = (path) => new URL(path, import.meta.url);
const { outputFiles } = await build({
  entryPoints: [here('./demo-app.mjs').pathname], bundle: true, minify: true, format: 'esm', write: false,
});
const script = outputFiles[0].text.replaceAll('</script', '<\\/script');
writeFileSync(here('../dist/demo.html'), readFileSync(here('./demo.html'), 'utf8').replace('/*BUNDLE*/', () => script));
