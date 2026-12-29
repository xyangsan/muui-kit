import {english,setLanguage,t} from './locale.mjs'
import {components} from '../src/catalog.mjs'
import {propInfo} from '../src/prop-info.mjs'
import {h,ref,render} from 'vue'
import {iconNames,MuButton,MuInput,MuInputNumber,MuSelect,MuSwitch,MuSlider,MuIcon,MuTooltip,MuNavMenu,MuSubMenu,MuLink,MuTypography,MuColorPicker,MuCheckbox} from 'muui-kit'
export const composition=ref(true)
const glyph=(name,size=17)=>h(MuIcon,{name,size})
export const mount=(host,draw)=>{render(h({setup:()=>draw}),host);return ()=>render(null,host)}
const model=(value,change)=>({modelValue:value,'onUpdate:modelValue':change})
let syntaxPicker
export function buttons(host,list){
  return mount(host,()=>list.filter(Boolean).map(([label,props,icon])=>
    h(MuButton,{text:true,size:'small',...props},()=>[icon&&glyph(icon,15),Array.isArray(label)?[h('small',label[0]),h('span',label[1])]:t(label),props.role==='tab'&&h('small')])))
}
export function headings(parent){
  const disposers=[...parent.querySelectorAll('[data-heading]')].map(host=>
    mount(host,()=>h(MuTypography,{variant:'title',level:+host.dataset.heading||2,id:host.dataset.headingId},()=>
      [host.dataset.icon&&glyph(host.dataset.icon,16),t(host.dataset.label)])))
  return ()=>disposers.forEach(fn=>fn())
}
function headerLinks(){
  const language=()=>t('切换到英文 / English','Switch to Chinese / 中文')
  mount(document.querySelector('#languageButton'),()=>h(MuTooltip,{content:language(),placement:'bottom'},()=>
    h(MuButton,{text:true,class:'mu-header-icon','aria-label':language(),'data-language':english()?'en-US':'zh-CN',
      onClick:()=>setLanguage(english()?'zh-CN':'en-US')},()=>h(MuIcon,{size:21},()=>h('svg',{width:'1em',height:'1em',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'},[
        h('path',{d:'M2 5h12M8 2v3m3.5 0C10 11 7 14 2.5 16M5 9c1.5 3 3 4.5 5.5 6M12 21l4.8-12 4.7 12M14 17h6'})
      ])))))
  mount(document.querySelector('#githubLink'),()=>h(MuTooltip,{content:'GitHub · muui-kit',placement:'bottom-end'},()=>
    h(MuLink,{class:'mu-header-icon',href:'https://github.com/xyangsan/muui-kit',target:'_blank',rel:'noopener noreferrer',
      'aria-label':t('在 GitHub 查看 MuUI Kit','View MuUI Kit on GitHub')},()=>h(MuIcon,{size:20},()=>h('svg',{width:'1em',height:'1em',viewBox:'0 0 24 24',fill:'currentColor'},[
        h('path',{d:'M12 1a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.69-3.8-1.32-3.8-1.32-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.73 1.16 1.73 1.16 1 1.73 2.64 1.23 3.28.94.1-.73.39-1.23.72-1.51-2.5-.29-5.13-1.26-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.11-.29-.5-1.44.12-2.99 0 0 .95-.3 3.1 1.16a10.88 10.88 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.55.23 2.7.12 2.99a4.38 4.38 0 0 1 1.16 3.03c0 4.32-2.64 5.28-5.15 5.56.4.35.77 1.04.77 2.1v3.07c0 .3.21.65.78.54A11.25 11.25 0 0 0 12 1Z'})
      ])))))
}
export function bar(){
  headerLinks()
  mount(document.querySelector('#menuTrigger'),()=>h(MuButton,{id:'menu',text:true,icon:'menu',class:'mu-icon-btn','aria-controls':'sidebar','aria-label':t('组件目录'),'aria-expanded':false}))
  mount(document.querySelector('#searchTrigger'),()=>h(MuButton,{class:'mu-quick-search','aria-label':t('搜索组件、工具和图标'),'aria-keyshortcuts':'Control+k Meta+k'},()=>
    [glyph('search',18),h('span',t('搜索组件、工具和图标')),h('kbd','Ctrl K')]))
  mount(document.querySelector('#commandClose'),()=>h(MuButton,{text:true,'aria-label':'关闭搜索'},()=>h('kbd','Esc')))
  const nav=document.querySelector('.mu-main-nav')
  mount(nav,()=>[['guide','book','指南'],['overview','layers','组件库'],['api','code','API']].map(([id,name,label])=>
    h(MuLink,{href:'#'+id},()=>[glyph(name,18),t(label)])))
  mount(document.querySelector('#themeToggle'),()=>[['light','sun','浅色主题'],['dark','moon','深色主题'],['system','monitor','跟随系统']].map(([mode,name,label])=>
    h(MuTooltip,{placement:'bottom',content:t(label),showAfter:300},()=>h(MuButton,{text:true,'data-theme':mode,'aria-label':t(label)},()=>glyph(name)))))
  const storage='muui-snippet-mode'
  try{composition.value=localStorage.getItem(storage)!=='options'}catch{}
  function change(value){
    composition.value=value
    try{localStorage.setItem(storage,value?'composition':'options')}catch{}
  }
  syntaxPicker=()=>h('div',{id:'syntax',role:'group','aria-label':'Vue 示例写法'},[
    h(MuButton,{text:true,'aria-pressed':!composition.value,onClick:()=>change(false)},()=>t('选项式')),
    h(MuSwitch,{...model(composition.value,change),activeText:'', 'aria-label':t('切换组合式示例')}),
    h(MuButton,{text:true,'aria-pressed':composition.value,onClick:()=>change(true)},()=>t('组合式'))
  ])
  mount(document.querySelector('#themeButton'),()=>h(MuTooltip,{content:t('自定义主题'),placement:'bottom'},()=>
    h(MuButton,{class:'mu-theme-open',circle:true,icon:'design','aria-label':t('自定义主题')})))
  const command=document.querySelector('#commandInput')
  const query=ref('')
  mount(command,()=>h(MuInput,{...model(query.value,v=>query.value=v),type:'search',autocomplete:'off',placeholder:t('输入组件、工具或图标名称'),
    'aria-label':t('搜索组件、工具和图标'),role:'combobox','aria-expanded':true,'aria-controls':'results'}))
  command.reset=()=>query.value=''
}
export function sidebar(host,channels,selected,overview){
  const item=([id,label,name,sub])=>h(MuLink,{class:'mu-nav-item',href:'#'+id,'aria-current':selected===id?'page':undefined},()=>
    [glyph(name),h('span',t(label)),sub&&(!english()||!overview||id==='overview')&&h('em',sub)])
  const current=channels.find(([,items])=>items.some(([id])=>id===selected))
  const vnode=h(MuNavMenu,{id:overview?'components-nav':'docs-nav',key:overview?'components':selected.split('/')[0],defaultOpeneds:channels.map(c=>c[0])},()=>[
    overview&&h('div',{class:'docs-pinned'},[syntaxPicker(),item(['overview','组件总览','grid',String(overview)])]),
    ...channels.map(([title,items,en])=>h(MuSubMenu,{key:title,index:title},{title:()=>[t(title),!english()&&h('small',en||'')],default:()=>items.map(item)}))
  ])
  render(vnode,host)
  const active=host.querySelector('[aria-current]')
  if(!active&&current){
    const group=host.querySelectorAll('.muui-submenu>button')[channels.indexOf(current)]
    if(group?.getAttribute('aria-expanded')==='false')group.click()
    requestAnimationFrame(()=>host.querySelector('[aria-current]')?.scrollIntoView({block:'center'}))
  }
  if(active){
    const a=active.getBoundingClientRect(),s=host.getBoundingClientRect()
    const pinned=host.querySelector('.docs-pinned')?.offsetHeight||0
    if(a.top<s.top+pinned+16||a.bottom>s.bottom-20)host.scrollTop+=a.top-s.top-pinned-(s.height-pinned)*.4
  }
  if(selected==='overview'||selected==='button'||selected==='api')host.scrollTop=0
}
export function title(host,text,sub,copy){
  return mount(host,()=>h(MuTypography,{variant:'title'},()=>[t(text),sub&&(!english()||!copy)&&h('span',sub),
    copy&&h(MuTooltip,{content:t('复制页面链接')},()=>h(MuButton,{icon:'link',text:true,onClick:copy,'aria-label':t('复制页面链接'),'data-vlink':''}))]))
}
export function search(host,label,onChange,attrs={}){
  const value=ref('')
  const dispose=mount(host,()=>h(MuInput,{...model(value.value,v=>{value.value=v;onChange(v)}),placeholder:t(label),size:'small',
    prefixIcon:'search',clearable:true,'aria-label':t(label),...attrs}))
  return {dispose,set:v=>value.value=v}
}
export function categories(host,jump){
  const options=ref([]),value=ref()
  const dispose=mount(host,()=>h(MuSelect,{...model(value.value,jump),options:options.value,size:'small','aria-label':'定位图标分类',disabled:!options.value.length}))
  return {dispose,set:v=>value.value=v,update:items=>options.value=items}
}
export function themeField(host,label,value,min,max,change){
  const current=ref(value),draft=ref(value),invalid=ref(false)
  const reset=()=>{invalid.value=false;draft.value=current.value}
  const set=v=>{
    current.value=v
    if(!host.contains(document.activeElement)||max)reset()
  }
  mount(host,()=>max?h(MuSlider,{...model(parseInt(current.value,10),v=>change(v+'px')),min,max,'aria-label':label,formatTooltip:v=>v+'px'}):[
    h(MuColorPicker,{...model(current.value,v=>{if(v){draft.value=v;invalid.value=false;change(v)}}),'aria-label':'选择'+label}),
    h(MuInput,{...model(draft.value,v=>{draft.value=v;invalid.value=!change(v)}),size:'small',maxlength:7,spellcheck:false,'aria-label':label+' HEX',
      'aria-invalid':invalid.value,onBlur:reset,onKeydown:e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}}})
  ])
  return set
}
export function check(host,label,change){
  const value=ref(false)
  mount(host,()=>h(MuCheckbox,{...model(value.value,v=>{value.value=v;change()})},()=>label))
  return ()=>value.value
}
function disclosure(label,count,expanded){
  return h(MuButton,{class:'v-disclosure',text:true,size:'small','aria-expanded':expanded.value,
    onClick:()=>expanded.value=!expanded.value},()=>[
      t(label),h('small',String(count)),glyph(expanded.value?'chevron-up':'chevron-down',15)
    ])
}
function itemFields(label,items,instance,expanded){
  const labels={label:'名称',team:'团队',title:'标题',progress:'进度'}
  function add(){
    const key='id' in items[0]?'id':'value',id=Math.max(...items.map(o=>o[key]))+1
    const item={...items[0],[key]:id,team:'新团队'}
    item['label' in item?'label':'title']='新项目 '+id
    items.push(item)
  }
  function move(i,d){
    const [item]=items.splice(i,1)
    if(d)items.splice(i+d,0,item)
    else if((item.id??item.value)===instance.value)instance.value=items[0].id??items[0].value
  }
  return h('section',{class:'v-items'},[
    disclosure(label,items.length,expanded),
    ...items.map((item,i)=>h('div',{key:item.id??item.value,hidden:!expanded.value},[
      h('header',[h('strong',t('子项 ','Item ')+(i+1)),h('span',[[-1,'上移','chevron-up',!i],[1,'下移','chevron-down',i===items.length-1],[0,'删除子项','x',items.length===1]]
        .map(([d,label,icon,disabled])=>h(MuButton,{icon,text:true,size:'small','aria-label':t(label),'data-move':d,disabled,onClick:()=>move(i,d)})))]),
      ...Object.keys(item).filter(k=>labels[k]).map(k=>h('div',{class:'mu-setting'},[h('span',t(labels[k])),
        h(k==='progress'?MuInputNumber:MuInput,{...model(item[k],v=>item[k]=v),size:'small',
          ...(k==='progress'?{min:0,max:100}:{}),'aria-label':t(labels[k]),'data-key':k})]))
    ])),
    h(MuButton,{hidden:!expanded.value,size:'small',icon:'plus','data-add-item':'',onClick:add},()=>t('添加子项'))
  ])
}
export function exampleBar(host,example,hash,actions){
  const visible=ref(false),expanded=ref(false)
  const caption=mount(host.querySelector('.v-caption'),()=>[
    h(MuTypography,{variant:'title',level:2},()=>[t(example.title),
      h(MuTooltip,{content:t('复制本节链接')},()=>h(MuLink,{href:hash,'aria-label':t('复制本节链接'),onClick:e=>{e.preventDefault();Mu.copy(e.currentTarget.href,'已复制示例链接')}},()=>glyph('link',15)))]),
    example.description&&h(MuTypography,{variant:'paragraph'},()=>t(example.description))
  ])
  const toolbar=mount(host.querySelector('.mu-playbar'),()=>[
    h(MuButton,{text:true,class:'v-source-toggle','aria-expanded':visible.value,'aria-controls':'code-'+example.i,onClick:()=>{
      visible.value=!visible.value
      host.querySelector('pre').hidden=!visible.value
    }},()=>[glyph('code',16),h('span',t(visible.value?'收起源码':'查看源码')),glyph('chevron-down',14)]),
    h('div',{class:'mu-toolbar'},[
      ...[['reset','refresh','重置当前示例'],['copy','copy','复制 Vue 单文件组件'],['save','download','下载 .vue 文件'],
        ['expand',expanded.value?'fullscreen-exit':'fullscreen-enter',expanded.value?'退出全屏':'全屏预览']].map(([name,icon,label])=>
        h(MuTooltip,{key:name,content:t(label),showAfter:300},()=>h(MuButton,{text:true,icon,class:'mu-icon-btn',['data-v'+name]:'','aria-label':t(label),onClick:actions[name]})))
    ])
  ])
  return {expanded,dispose(){caption();toolbar()}}
}
const aliases={
  'divider.position':'content-position','divider.line':'border-style','timeline.position':'placement',
  'tooltip.arrow':'arrow-position','tabs.position':'tab-position','carousel.indicator':'indicator-position'
}
function choiceLabels(page,key){
  if(page==='styles')return {'mu-slide-up':'上滑','mu-fade':'淡入淡出','mu-zoom':'缩放'}
  const prop=aliases[page+'.'+key]||key
  for(const component of components){
    if(component.page!==page)continue
    const info=propInfo(component.name,prop)
    if(info?.values)return info.values
  }
  return {}
}
function choiceControl(props,options,labels){
  return h(MuSelect,{...props,options,class:'v-choice'},{
    default:({item})=>[h('code',item.label),labels[item.value]&&h('span',t(labels[item.value]))]
  })
}
export function settings(host,example,instance){
  const fields=Object.entries(example.state).filter(([, [,v,o]])=>!example.basic&&o!=='output'&&(o==='items'||typeof v!=='object'))
  host.parentNode.hidden=!fields.length
  if(!fields.length)return
  const expanded=ref(true)
  const page=example.page
  function control(key,label,value,options){
    const props={...model(instance[key],v=>instance[key]=v),size:'small','aria-label':label,'data-prop':key}
    if(typeof value==='boolean'){
      if(key==='create'&&example.state.filterable)props.disabled=!instance.filterable
      return h(MuSwitch,props)
    }
    if(page==='icon'&&key==='name'){
      return h(MuSelect,{...props,options:iconNames,filterable:true,class:'v-icons'},{
        prefix:()=>glyph(instance.name,15),default:({item})=>[glyph(item.value,16),h('span',item.label)]
      })
    }
    if(key==='color'||(page==='colorpicker'&&key==='value')){
      return h(MuColorPicker,{...props,showAlpha:!!instance.alpha,clearable:page==='icon'})
    }
    if(options?.choices)return h(MuSelect,{...props,options:options.choices,clearable:!!options.clearable,
      disabled:page==='tabs'&&!!instance.locked})
    if(options?.min!=null)return h(MuInputNumber,{...props,...options})
    if(typeof options?.[0]==='string')return choiceControl(props,options,choiceLabels(page,key))
    if(options)return h(MuSlider,{...props,min:options[0],max:options[1],step:options[2]||1})
    if(key==='value'&&example.state.items?.[2]==='items'){
      return h(MuSelect,{...props,options:instance.items.map(i=>({value:i.id??i.value,label:i.label??i.title}))})
    }
    return h(typeof value==='number'?MuInputNumber:MuInput,props)
  }
  return mount(host,()=>fields.map(([key,[label,value,options]])=>{
    if(options==='items')return itemFields(label,instance[key],instance,expanded)
    return h('div',{class:'mu-setting',key},[h('span',t(label)),control(key,t(label),value,options)])
  }))
}

export function previewBar(host){
  const expanded=ref(false)
  const dispose=mount(host,()=>[
    h('div',{class:'mu-playtabs'},[['preview','eye','预览'],['code','code','代码']].map(([key,icon,label])=>
      h(MuButton,{text:true,size:'small',icon,'data-view':key,'aria-pressed':key==='preview'},()=>label))),
    h('div',{class:'mu-toolbar'},[['reset','refresh','重置示例'],['copy','copy','复制示例代码'],
      ['expand',expanded.value?'fullscreen-exit':'fullscreen-enter',expanded.value?'退出全屏预览':'全屏预览']].map(([key,icon,label])=>
      h(MuButton,{icon,text:true,size:'small',class:'mu-icon-btn',['data-'+key]:'',title:label,'aria-label':label})))
  ])
  return {expanded,dispose}
}

export function legacySettings(host,d,props,change){
  const tick=ref(0),expanded=ref(false)
  function field(f){
    const {key,label,type,options}=f
    const limits=key==='active'&&d.child?host.activeMax??d.child.samples.length-(d.id==='steps'?0:1):f.max
    const max=d.id==='pagination'&&key==='current-page'?Math.max(1,Math.ceil(props.count/props.size)):limits
    const hidden=key==='multiple-limit'&&!props.multiple||key==='range-separator'&&!props['is-range']||
      key==='second-step'&&(!props.format.includes('ss')||!props['value-format'].includes('ss'))
    const disabled=key==='allow-create'&&!props.filterable||key==='show-password'&&props.type!=='password'
    const attrs={size:'small','aria-label':label,disabled,...model(props[key],v=>change(key,type==='number'?f.parse(v):v))}
    const numeric=d.id==='pagination'&&['count','current-page'].includes(key)
    const control=type==='boolean'?h(MuSwitch,attrs):type==='number'?h(numeric?MuInputNumber:MuSlider,{...attrs,min:f.min,max,step:f.step})
      :options.length?h(MuSelect,{...attrs,options}):d.id==='icon'&&key==='color'?h(MuColorPicker,{...attrs,clearable:true}):h(MuInput,{...attrs,placeholder:'未设置'})
    return h('div',{class:'mu-setting','data-setting':key,hidden,key},[h('span',label),control])
  }
  const dispose=mount(host,()=>{
    void tick.value
    return [...d.fields.slice(0,6).map(field),d.fields.length>6&&h('div',{class:'mu-more'},[
      disclosure('更多属性',d.fields.length-6,expanded),expanded.value&&d.fields.slice(6).map(field)
    ])]
  })
  return {dispose,refresh:()=>tick.value++}
}
export function editorFields(){
  const hosts=new Set()
  function clear(parent){
    for(const host of hosts)if(parent.contains(host)){render(null,host);hosts.delete(host)}
  }
  function field(host,config,change){
    hosts.add(host)
    const current=ref(config.value),options=ref(config.options),control=ref()
    const widget=config.type==='boolean'?MuSwitch:config.type==='number'?MuInputNumber:config.type==='select'?MuSelect:MuInput
    function set(value){current.value=value;change(value)}
    mount(host,()=>h(widget,{ref:control,...model(current.value,set),options:options.value,size:'small','aria-label':config.label,
      type:config.type==='textarea'?'textarea':undefined,disabled:config.disabled,min:config.min,max:config.max,placeholder:config.placeholder}))
    return {set,focus:()=>control.value?.focus(),options}
  }
  return {field,clear,buttons(host,list){hosts.add(host);buttons(host,list)}}
}
