import { mkdtempSync,readFileSync,writeFileSync,copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join,resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { strict as assert } from 'node:assert'
import { minimum } from './minimum.mjs'
import { components } from '../src/catalog.mjs'
const {name,version}=JSON.parse(readFileSync('package.json','utf8'))
const npm=process.env.npm_execpath
if(!npm)throw Error('Run npm run verify:pack')
const run=(args,cwd=process.cwd())=>execFileSync(process.execPath,args,{cwd,stdio:'inherit',windowsHide:true})
run([npm,'pack','--silent'])
const filename=name+'-'+version+'.tgz'
for(const vue of ['3.0.0','3.5.48']){
console.log('Testing Vue '+vue)
const consumer=mkdtempSync(join(tmpdir(),'muui-consumer-'))
copyFileSync(filename,join(consumer,filename))
const write=(file,data)=>writeFileSync(join(consumer,file),data,'utf8')
write('package.json',JSON.stringify({name:'muui-consumer',private:true,type:'module'}))
run([npm,'install','--prefer-offline','--ignore-scripts','--no-audit','--no-fund','./'+filename,'vue@'+vue,'@vue/server-renderer@'+vue],consumer)
write('tsconfig.json',JSON.stringify({compilerOptions:{module:'ESNext',moduleResolution:'Bundler',target:'ES2022',strict:true,skipLibCheck:true,noEmit:true},include:['App.vue']}))
write('App.vue',`<script setup lang="ts">
import {ref} from 'vue'
import {MuInput,MuTable,MuTableColumn,MuTabs,MuTabPane,MuProgress,MuUpload,MuTree,MuTooltip,MuOptions,MuSelect} from 'muui-kit'
import 'muui-kit/style.css'
type RemovedTool = 'route' | 'mpShare' | 'request'
type Kit = typeof import('muui-kit')
type AssertAbsent<T extends never> = T
type CheckRemovedTools = AssertAbsent<Extract<RemovedTool, keyof Kit | keyof Kit['utils'] | keyof Kit['default']['utils']>>
const query = ref('hello')
const rows = [{id:'a',label:'A'}]
const selected = ref(['a'])
const input = ref<InstanceType<typeof MuInput>>()
function focus(){ input.value?.focus() }
</script>
<template>
  <MuInput ref="input" v-model="query" :radius="15" @clear="focus"/>
  <MuSelect multiple v-model="selected"><MuOptions :options="[{label:'A',value:'a'}]" /></MuSelect>
  <MuTable :data="rows" :radius="12"><MuTableColumn prop="label" label="名称" /></MuTable>
  <MuProgress :shimmer="true" :speed="1" :percentage="30"/>
  <MuUpload :paste="true" action="#" :auto-upload="false"/>
  <MuTabs><template #header="{label}">{{label}}</template><MuTabPane label="demo"/></MuTabs>
  <MuTooltip arrow-position="end" content="test"><MuButton>ok</MuButton></MuTooltip>
  <MuTree :data="rows"><template #item="{data}">{{data.label}}</template></MuTree>
</template>`)
run([resolve('node_modules/vue-tsc/bin/vue-tsc.js'),'--noEmit','--pretty','false'],consumer)
write('smoke.mjs',`import { createSSRApp,h,resolveComponent } from 'vue'
import {renderToString} from '@vue/server-renderer'
import MuUI, * as lib from 'muui-kit'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const cjs=require('muui-kit')
for(const entry of [lib,cjs]){
  for(const key of ['route','mpShare','request']){
    assert.ok(!(key in entry))
    assert.ok(!(key in entry.utils))
    assert.ok(!(key in entry.default.utils))
  }
}
assert.equal(cjs.version,'${version}')
assert.equal(lib.version,MuUI.version)
assert.equal(lib.utils.formatTime,lib.formatTime)
assert.equal(lib.utils.rgbToHex(1,2,3),'#010203')
assert.equal(lib.iconNames.length,212)
assert.ok(require.resolve('muui-kit/style.css'))
const app=createSSRApp({render(){return h('main',[
  h(resolveComponent('mu-button'),null,()=> 'accepted'),
  h(lib.MuIcon,{name:'layers'}),h(lib.MuProgress,{percentage:65,shimmer:true})
])}})
app.use(MuUI)
assert.equal(app.config.globalProperties.$mu,lib.utils)
for(const tag of ${JSON.stringify(components.map(c=>c.name))})assert.equal(app.component(tag),lib[tag])
const output=await renderToString(app)
assert.match(output,/accepted/)
assert.match(output,/<svg/)
assert.match(output,/muui-shimmer/)
console.log('ESM + CJS + global registration + SSR smoke passed')`)
run(['smoke.mjs'],consumer)
if(vue==='3.0.0')await minimum(consumer)
assert.equal(JSON.parse(readFileSync(join(consumer,'node_modules',name,'package.json'),'utf8')).version,version)
}
console.log('Installed and verified '+filename)
