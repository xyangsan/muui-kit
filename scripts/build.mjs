import {utilityCSS} from '../src/classes.mjs'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
await import('./generate.mjs')
for(const format of ['esm','cjs']){
  await build({entryPoints:['src/index.js'],outfile:'dist/index.'+(format==='esm'?'js':'cjs'),
    bundle:true,format,target:'es2020',charset:'utf8',treeShaking:true,external:['vue']})
}
const read=p=>new TextDecoder('utf8',{fatal:true}).decode(readFileSync(p))
const tokens=read('desktop-theme.css').split('/* Keep document resets')[0].split('\n')
  .filter(line=>line.trim().startsWith('--mu-')||line.startsWith(':root {')||line.startsWith(':root[data-')||line.startsWith('}'))
  .join('\n').replace('}\n}','}')
writeFileSync('dist/style.css',(tokens+'\n'+read('src/style.css')+'\n'+utilityCSS).replaceAll('\r\n','\n'),'utf8')
