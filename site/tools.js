import {english,t as tr} from './locale.mjs'
import {h,render,ref,onBeforeUnmount,onMounted} from 'vue'
import {MuTypography,MuButton,MuInput,MuInputNumber,MuSwitch,MuIcon,MuLink,MuTag,utils} from 'muui-kit'
import {sidebar,composition} from './controls.js'
import {pages,groups,docs} from './tool-docs.mjs'

const pagePath=page=>page.id==='intro'?'api':'api/'+page.id
const pathFor=(page,name)=>pagePath(page)+(name&&page.tools.length>1?'/'+name.toLowerCase():'')
const tools=pages.flatMap(page=>page.tools.map(name=>({page,name,...docs[name]})))
const lookup=(tool,query)=>(tool.name+tool.title+tool.page.title+tool.summary+tr(tool.title)+tr(tool.page.title)+tr(tool.summary)).toLowerCase().includes(query)
export const toolResults=q=>q?tools.filter(t=>lookup(t,q)).map(({page,name,title})=>[pathFor(page,name),page.icon,name,tr(title),'API']):[]
const icon=(name,size=17)=>h(MuIcon,{name,size})
const title=(value,level=2)=>h(MuTypography,{variant:'title',level},()=>tr(value))
const paragraph=(value,secondary=false)=>h(MuTypography,{variant:'paragraph',type:secondary?'secondary':undefined},()=>tr(value))
const button=(label,onClick,attrs)=>h(MuButton,{onClick,size:'small',...attrs},()=>tr(label))
const scriptImport=name=>"import { "+name+" } from 'muui-kit'\n\n"
function snippet(label,code){
  return h('div',{class:'api-snippet'},[
    h('header',[h('strong',tr(label)),button('复制代码',()=>Mu.copy(code,tr('代码已复制')),{text:true,icon:'copy',disabled:!code})]),
    h('pre',{class:'mu-code',tabindex:0},code||tr('请先输入有效参数'))
  ])
}
function overview(){
  const query=ref('')
  const intro=composition.value?scriptImport('formatTime, toQuery')+
    "const date = formatTime(new Date(), 'YYYY-MM-DD')\nconst query = toQuery({ date, page: 1 })":
    "export default {\n  methods: {\n    today() {\n      return this.$mu.formatTime(new Date(), 'YYYY-MM-DD')\n    }\n  }\n}"
  return ()=>{
    const q=query.value.toLowerCase().trim()
    return [
      title(tr('API 工具库'),1),
      paragraph(tr('这里展示 '+tools.length+' 个常用函数。按需导入可直接使用，安装 MuUI 插件后也可以在组件方法中通过 this.$mu 访问。','Import any of these '+tools.length+' utilities directly or install MuUI and use this.$mu in component methods.'),true),
      snippet(composition.value?'按需导入':'全局安装后使用',intro),
      h(MuInput,{modelValue:query.value,'onUpdate:modelValue':v=>query.value=v,placeholder:tr('搜索函数名、分类或用途'),prefixIcon:'search',clearable:true,'aria-label':tr('搜索工具')}),
      ...pages.slice(1).map(page=>{
        const matches=tools.filter(t=>t.page===page&&lookup(t,q))
        return matches.length?h('section',{class:'api-directory'},[
          h(MuLink,{href:'#'+pagePath(page)},()=>[icon(page.icon),tr(page.title)]),
          h('div',{class:'tool-grid'},matches.map(t=>h(MuLink,{href:'#'+pathFor(page,t.name)},()=>
            [h('span',[h('strong',t.name),h('small',tr(t.title))]),icon('arrow-right',15)])))
        ]):null
      }),
      q&&!tools.some(t=>lookup(t,q))&&paragraph('没有匹配的工具，请尝试其他关键词。')
    ]
  }
}
function params(tool){
  const signature=tool.name+'('+tool.args.map(p=>p.key+
    (p.initial==='必填'?'':' = '+p.initial)).join(', ')+')'
  return [
    h('div',{class:'api-signature'},[h('code',signature),button('复制',()=>Mu.copy(signature),{text:true,icon:'copy','aria-label':'复制函数签名'})]),
    title('参数说明',3),
    !tool.args.length?paragraph('无需传入参数。',true):h('div',{class:'param-scroll'},h('table',[
      h('thead',h('tr',['参数','类型','默认值','说明'].map(label=>h('th',tr(label))))),
      h('tbody',tool.args.map(p=>h('tr',[h('td',h('code',p.key)),h('td',p.type),h('td',tr(p.initial)),h('td',tr(p.description))])))
    ])),
    h('div',{class:'api-return'},[h('strong',tr('返回值')),h('span',tr(tool.returns))]),
    h('aside',{class:'api-tip'},[icon('info'),h('span',tr(tool.tip))])
  ]
}
function timerRecipe(name,delay,immediate){
  const search=name==='debounce',widget=search?'MuInput':'MuButton'
  const args=delay+', '+immediate
  const template=search?'<MuInput placeholder="输入关键词" clearable @input="handle" />':'<MuButton @click="handle">刷新列表</MuButton>'
  const callback=search?"keyword => console.log('搜索', keyword)":"() => console.log('刷新列表')"
  const script=composition.value?`<script setup>
import { onBeforeUnmount } from 'vue'
import { ${widget}, ${name} } from 'muui-kit'

const handle = ${name}(${callback}, ${args})
onBeforeUnmount(() => handle.cancel())
</script>`:`<script>
import { ${widget}, ${name} } from 'muui-kit'

export default {
  components: { ${widget} },
  data() {
    return { handle: ${name}(${callback}, ${args}) }
  },
  beforeUnmount() {
    this.handle.cancel()
  }
}
</script>`
  return script+'\n\n<template>\n  '+template+'\n</template>'
}
function timerDemo(tool){
  const [initialWait,initialMode]=tool.initial
  const wait=ref(initialWait),immediate=ref(initialMode),sent=ref(0),hits=ref(0),last=ref(0),pending=ref(false)
  let handle
  function cancel(){
    handle?.cancel()
    pending.value=false
  }
  function reset(){
    cancel()
    sent.value=hits.value=last.value=0
    handle=utils[tool.name](index=>{
      hits.value++
      last.value=index
      pending.value=false
    },wait.value,immediate.value)
  }
  function trigger(){
    handle(++sent.value)
    if(!immediate.value)pending.value=true
  }
  reset()
  onBeforeUnmount(cancel)
  return ()=>[
    h('div',{class:'tool-runner timer-demo'},[
      h('div',{class:'timer-controls'},[
        h('span',tr('间隔（ms）')),
        h(MuInputNumber,{size:'small',modelValue:wait.value,min:0,max:5000,step:100,precision:0,'aria-label':tr('等待毫秒数'),
          'onUpdate:modelValue':v=>{wait.value=v??0;reset()}}),
        h(MuSwitch,{modelValue:immediate.value,activeText:tr('立即执行'),inactiveText:tr('延后执行'),'aria-label':tr('立即执行'),
          'onUpdate:modelValue':v=>{immediate.value=v;reset()}})
      ]),
      h('div',{class:'timer-counts','aria-live':'polite'},[
        ['触发次数',sent.value],['执行次数',hits.value],['最近执行',pending.value?tr('等待中'):last.value?tr('第 '+last.value+' 次','#'+last.value):'—']
      ].map(([key,value])=>h('div',[h('small',tr(key)),h('strong',String(value))]))),
      h('div',{class:'api-actions'},[
        button('触发一次',trigger,{type:'primary'}),
        button('连续触发 3 次',()=>{for(let i=0;i<3;i++)trigger()}),
        button('取消计时',cancel),button('重置',()=>{wait.value=initialWait;immediate.value=initialMode;reset()},{text:true,icon:'refresh'})
      ])
    ]),
    snippet('连续调用',scriptImport(tool.name)+'const handle = '+tool.name+'(console.log, '+wait.value+', '+immediate.value+')\nhandle(1)\nhandle(2)\nhandle(3)'),
    snippet(tr(tool.example)+' · Vue',timerRecipe(tool.name,wait.value,immediate.value))
  ]
}
function parsed(tool,raw){
  const values=JSON.parse(raw)
  if(!Array.isArray(values))throw new Error(tr('请使用 JSON 数组，按签名顺序填写参数'))
  const min=tool.args.filter(a=>a.initial==='必填').length
  const max=tool.name==='themeColor'?1:tool.args.length
  if(values.length<min||values.length>max)throw new Error(tr('请检查参数数量和排列顺序'))
  if(tool.name==='sleep'&&values.length&&(!(values[0]>=0)||values[0]>5000))throw new Error(tr('演示等待时间限 0 至 5000 毫秒'))
  return values
}
function invocation(tool,raw){
  try{
    const name=tool.name,values=parsed(tool,raw).map(v=>JSON.stringify(v)).join(', ')
    const call=(name==='sleep'?'await ':'')+name+'('+values+')'
    if(name==='sleep')return scriptImport(name)+call+"\nconsole.log('等待结束')"
    return scriptImport(name)+'const result = '+call+'\nconsole.log(result)'
  }catch{return ''}
}
function interactive(tool){
  const initial=JSON.stringify(tool.initial),raw=ref(initial),result=ref(''),error=ref(''),running=ref(false)
  const palette=tool.name==='themeColor'
  let generation=0
  async function run(){
    const id=++generation
    error.value='';running.value=true
    try{
      const output=await utils[tool.name](...parsed(tool,raw.value))
      if(id===generation)result.value=JSON.stringify(output,null,2)??tr('等待结束')
    }catch(e){if(id===generation)error.value=e instanceof SyntaxError?tr('请输入格式正确的 JSON 数组'):e.message}
    finally{if(id===generation)running.value=false}
  }
  onMounted(()=>{
    run()
    if(palette)document.addEventListener('mu-theme',run)
  })
  onBeforeUnmount(()=>{
    generation++
    if(palette)document.removeEventListener('mu-theme',run)
  })
  const change=v=>{generation++;raw.value=v;error.value=result.value='';running.value=false}
  return ()=>[
    h('div',{class:'tool-runner'},[
      h('div',{class:'api-input'},[
        h('strong',!tool.args.length?tr('每次运行生成一个新标识'):tr('调用参数 · JSON 数组')),
        !!tool.args.length&&h(MuInput,{type:'textarea',rows:3,modelValue:raw.value,'aria-label':tr('调用参数'),'onUpdate:modelValue':change}),
        h('div',{class:'api-actions'},[
          button(tr('运行示例'),run,{type:'primary',loading:running.value}),
          button('重置',()=>{change(initial);run()},{text:true,icon:'refresh'})
        ])
      ]),
      h('div',{class:'api-result','aria-live':'polite'},[
        h(MuTag,{type:error.value?'danger':'success',size:'small'},()=>error.value?tr('参数错误'):tr('运行结果')),
        h('pre',error.value||(running.value?tr('正在执行…'):result.value||tr('点击运行示例查看结果')))
      ])
    ]),
    snippet('基本用法',invocation(tool,raw.value)),
    snippet(tr(tool.example),scriptImport(tool.name)+tool.recipe)
  ]
}
function toolBlock(tool){
  const demo=['throttle','debounce'].includes(tool.name)?timerDemo(tool):interactive(tool)
  return ()=>h('section',{id:'tool-'+tool.name.toLowerCase(),class:'api-function'},[
    h('div',{class:'api-function-head'},[
      title(tool.name+' · '+tr(tool.title)),
      button('复制链接',()=>Mu.copy(location.href.split('#')[0]+'#'+pathFor(tool.page,tool.name)),{icon:'link',text:true})
    ]),
    paragraph(tool.summary),...params(tool),title(tr('运行示例'),3),...demo()
  ])
}
function details(page){
  const list=tools.filter(tool=>tool.page===page)
  const index=pages.indexOf(page)
  const neighbor=(item,back)=>item&&h(MuLink,{href:'#'+pagePath(item)},()=>[back&&icon('arrow-left'),tr(item.title),!back&&icon('arrow-right')])
  return ()=>[
    h('div',{class:'mu-trail'},[h(MuLink,{href:'#api'},()=>tr('API 工具库')),icon('chevron-right',14),tr(page.title)]),
    title(page.title,1),paragraph(page.lead,true),
    list.length>1&&h('nav',{class:'api-jumps','aria-label':tr('本页方法')},list.map(t=>h(MuLink,{
      href:'#'+pathFor(page,t.name),onClick:e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
        e.preventDefault()
        history.replaceState(null,'',e.currentTarget.hash)
        document.getElementById('tool-'+t.name.toLowerCase()).scrollIntoView()
      }},()=>t.name))),
    page.id==='color'&&h('div',{class:'api-colors'},['primary','success','warning','danger','link','text','regular','secondary','background','border'].map(name=>
      h('div',[h('i',{style:{background:'var(--mu-'+({background:'bg-color',border:'border-color',text:'text-primary',regular:'text-regular',secondary:'text-secondary'}[name]||'color-'+name)+')'}}),name]))),
    ...list.map(t=>h({setup:()=>toolBlock(t)},{key:t.name})),
    h('nav',{class:'mu-neighbors'},[neighbor(pages[index-1],true),neighbor(pages[index+1],false)])
  ]
}
export function toolsPage(main,nav,key,anchor){
  const previous=tools.find(t=>t.name.toLowerCase()===key)
  const page=pages.find(item=>item.id===key)||previous?.page||pages[0]
  const active=pagePath(page)
  const focus=anchor||(key!==page.id&&page.tools.length>1&&previous?.name.toLowerCase())
  if(key&&page.id==='intro')history.replaceState(null,'','#api')
  else if(previous&&key!==page.id)history.replaceState(null,'','#'+pathFor(page,previous.name))
  sidebar(nav,groups.map(([label,items])=>[label,items.map(p=>[pagePath(p),p.title,p.icon])]),active)
  document.title=tr(page.title)+' · MuUI Kit API'
  render(h({setup(){
    const draw=page.id==='intro'?overview():details(page)
    return ()=>h('article',{class:'mu-doc tools-page',id:'api'},draw())
  }}),main)
  const target=focus&&document.getElementById('tool-'+focus)
  if(target)target.scrollIntoView()
  else window.scrollTo(0,0)
  return ()=>render(null,main)
}
