import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {parse,compileScript} from 'vue/compiler-sfc'
import {examples} from '../site/examples.mjs'
import {source} from '../site/source.mjs'
import * as library from '../dist/index.js'
import {components} from '../src/catalog.mjs'
const metadata=components.map(c=>({...c,...library[c.name].spec}))
const read=file=>new TextDecoder('utf8',{fatal:true}).decode(readFileSync(file))
const write=(file,text)=>writeFileSync(file,text.replaceAll('\r\n','\n'),'utf8')
mkdirSync('preview-dist',{recursive:true})
const registry=examples.map((_,i)=>`import Demo${i} from 'demo:${i}'`).join('\n')+
  '\nexport default ['+examples.map((_,i)=>'Demo'+i).join(',')+']'
await build({
  entryPoints:['site/main.js'],outfile:'preview-dist/vue.js',format:'iife',bundle:true,minify:true,
  charset:'utf8',target:'es2022',legalComments:'eof',
  define:{'process.env.NODE_ENV':'"production"',__VUE_OPTIONS_API__:'true',__VUE_PROD_DEVTOOLS__:'false',__VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false'},
  plugins:[{name:'mu-docs',setup(b){
    b.onResolve({filter:/^muui-kit$/},()=>({path:resolve('dist/index.js')}))
    b.onResolve({filter:/^(demo:|all-examples|web-api)/},args=>({path:args.path,namespace:'docs'}))
    b.onLoad({filter:/.*/,namespace:'docs'},({path})=>{
      if(path==='web-api')return {contents:JSON.stringify(metadata),loader:'json'}
      if(path==='all-examples')return {contents:registry,resolveDir:process.cwd()}
      const index=+path.slice(5)
      const filename='Example'+index+'.vue'
      const {descriptor,errors}=parse(source(examples[index],{},true),{filename})
      if(errors.length)throw errors[0]
      const script=compileScript(descriptor,{id:'demo'+index,inlineTemplate:true})
      return {contents:script.content,resolveDir:process.cwd()}
    })
  }}]
})
write('preview-dist/vue.css',read('dist/style.css'))
console.log(`Built ${examples.length} Vue SFC demos across ${new Set(examples.map(e=>e.page)).size} pages`)
