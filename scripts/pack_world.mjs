// Bundle only the packaged tree: build_release has already restricted QA to localhost.
import {build} from 'esbuild';
import {readFile,writeFile,realpath} from 'node:fs/promises';
import {relative,dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const out=await realpath(process.argv[2]),src=join(out,'src');
assert.notEqual(out,process.cwd());
const main=await readFile(join(src,'main.js'),'utf8');
assert.ok(main.includes("['localhost','127.0.0.1'].includes(location.hostname) && urlParams.get('qa')"));
const result=await build({
  stdin:{contents:"import './content/cover.js'; import './main.js';",resolveDir:src},
  bundle:true,format:'esm',target:'es2022',platform:'browser',write:false,
  minify:true,keepNames:true,legalComments:'inline',metafile:true,
  plugins:[{name:'module-relative-assets',setup(b){
    b.onLoad({filter:/\.js$/},async args=>{
      // Preserve source-relative worker, audio and texture URLs in nested modules.
      const dir=relative(src,dirname(args.path));
      if(!dir)return;
      assert.ok(!dir.startsWith('..'),'Dependency outside packaged sources: '+dir);
      const source=await readFile(args.path,'utf8');
      if(!source.includes('import.meta.url'))return {contents:source};
      const root='new URL('+JSON.stringify('./'+dir+'/')+',import.meta.url).href';
      return {contents:source.replaceAll('import.meta.url',root)};
    });
  }}]
});
const code=result.outputFiles[0].contents;
const rev=createHash('sha256').update(code).digest('hex').slice(0,16);
await writeFile(join(src,'client.js'),code);
const file=join(out,'index.html');
const html=(await readFile(file,'utf8'))
  .replace(/^  <link rel="modulepreload" href="\.\/src\/(channelBook|park\/channelCraft|park\/eastKit)\.js">\n/gm,'')
  .replace('  <script type="module" src="./src/content/cover.js"></script>\n','')
  .replaceAll('./src/main.js?v=mission1','./src/client.js?v='+rev);
assert.equal(html.split('./src/client.js?v='+rev).length,3);
assert.ok(!html.includes('src/content/cover.js'));
await writeFile(file,html);
console.log('Packed',Object.keys(result.metafile.inputs).length,'modules in',code.length,'bytes');
