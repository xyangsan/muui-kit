import {optionsSource} from './options.mjs'
import {components} from '../src/catalog.mjs'
export function source(example,values={},expose=false,classic=false){
  const names=[...new Set([...example.template.matchAll(/<(mu-[a-z0-9-]+)/g)].map(([,tag])=>{
    const component=components.find(item=>item.tag===tag)
    if(!component)throw Error('Unknown tag '+tag)
    return component.name
  }))]
  const entries=Object.entries(example.state).map(([key,[,initial]])=>{
    const value=key==='files'?[]:Object.hasOwn(values,key)?values[key]:initial
    return [key,value instanceof Date?'new Date('+value.getTime()+')':(JSON.stringify(value)??'undefined').replaceAll('<','\\u003c')]
  })
  if(classic==='options')return optionsSource(example,names,entries)
  const state=entries.map(([key,value])=>'const '+key+' = ref('+value+')')
  const script=[...state,example.script,expose?'defineExpose({ '+Object.keys(example.state).join(', ')+' })':''].filter(Boolean)
  if(classic){
    if(!script.length)return `<script>
${names.length?"import { "+names.join(', ')+" } from 'muui-kit'":''}

export default {
  components: { ${names.join(', ')} }
}
</script>

<template>
${example.template.split('\n').map(line=>'  '+line).join('\n')}
</template>`
    const imports=[],body=[]
    for(const line of script.join('\n').split('\n'))(line.startsWith('import ')?imports:body).push(line)
    const keys=body.map(line=>/^(?:(?:async )?function|const|let) (\w+)/.exec(line)?.[1]).filter(Boolean)
    const services=imports.flatMap(line=>line.includes('muui-kit')?line.split('{')[1].split('}')[0].trim().split(/, */):[])
    return `<script>
import { ref } from 'vue'
${names.length?"import { "+names.join(', ')+" } from 'muui-kit'":''}
${imports.length?imports.join('\n')+'\n':''}export default {
  components: { ${names.join(', ')} },
  setup() {
${body.map(line=>'    '+line).join('\n')}
    return { ${[...keys,...services].join(', ')} }
  }
}
</script>

<template>
${example.template.split('\n').map(line=>'  '+line).join('\n')}
</template>`
  }
  return `<script setup>
import { ref } from 'vue'
${names.length?"import { "+names.join(', ')+" } from 'muui-kit'":''}

${script.join('\n')}
</script>

<template>
${example.template.split('\n').map(line=>'  '+line).join('\n')}
</template>`
}
