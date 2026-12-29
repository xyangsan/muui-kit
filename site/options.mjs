// Examples use top-level declarations, named functions and refs. Keep user-entered
// values as serialized literals, outside the transformations for authored scripts.
export function optionsSource(example,names,state){
  let template=example.template
  const services=[],data=[],methods=[],computed=[]
  const fields=state.map(([key,value])=>key+': '+value)
  const locals=new Set([...example.script.matchAll(/^(?:const|let) (\w+) = (?!ref\()/gm)].map(m=>m[1]))
  const refs=new Set([...template.matchAll(/\sref="(\w+)"/g)].map(m=>m[1]))
  const instance=code=>code.replace(/\b(\w+)\.value\b/g,(_,name)=>refs.has(name)?'this.$refs.'+name:'this.'+name)
    .replace(/(?<![\w.])\w+\b/g,name=>locals.has(name)?'this.'+name:name)
  for(const key of refs)template=template.replace(new RegExp('\\b'+key+'\\.(?=\\w+\\()','g'),'$refs.'+key+'.')
  for(const block of example.script.split(/\n(?=import |const |let |(?:async )?function |\w+\.value\.)/).filter(Boolean)){
    if(block.startsWith('import ')){
      if(block.includes('muui-kit'))services.push(...block.split('{')[1].split('}')[0].trim().split(/, */))
    }else if(/^(async )?function /.test(block)){
      methods.push(instance(block.replace('function ','')))
    }else if(/^\w+\.value\./.test(block)){
      data.push(block.replace('.value.','.'))
    }else{
      const [,key,raw]=block.match(/^(?:const|let) (\w+) = ([\s\S]*)$/)||[]
      if(!key)throw Error('Unsupported example declaration in '+example.title)
      if(refs.has(key))continue
      if(raw.startsWith('computed(() => ')){
        computed.push(key+'() {\n  return '+instance(raw.slice(15,-1))+'\n}')
      }else{
        const value=raw.startsWith('ref(')?raw.slice(4,-1)||'null':raw
        data.push('const '+key+' = '+value)
        fields.push(key)
      }
    }
  }
  const indent=(value,n=2)=>value.split('\n').map(line=>' '.repeat(n)+line).join('\n')
  const parts=[]
  if(names.length)parts.push('components: { '+names.join(', ')+' }')
  if(fields.length||services.length)parts.push('data() {\n'+indent([...data,'return {\n'+indent([...fields,...services].join(',\n'))+'\n}'].join('\n'))+'\n}')
  if(computed.length)parts.push('computed: {\n'+indent(computed.join(',\n'))+'\n}')
  if(methods.length)parts.push('methods: {\n'+indent(methods.join(',\n'))+'\n}')
  const imports=[...names,...services]
  return '<script>\n'+(imports.length?"import { "+imports.join(', ')+" } from 'muui-kit'\n\n":'')+
    'export default {\n'+indent(parts.join(',\n'))+'\n}\n</script>\n\n<template>\n'+indent(template)+'\n</template>'
}
