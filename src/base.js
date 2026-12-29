import { h, Fragment, defineComponent, inject, provide, ref, watch, onMounted, onUpdated, onBeforeUnmount, mergeProps } from 'vue'
import { shapes } from './glyphs.js'

export const words = text => text.trim().split(/\s+/).filter(Boolean)
export const kebab = s => s.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase()
export const px = v => typeof v==='number'||/^\d+$/.test(v)?v+'px':v
export const array = v => v==null?[]:Array.isArray(v)?v:[v]
export const toggle = (items,v) => items.includes(v)?items.filter(x=>x!==v):[...items,v]
export const zhCn = {name:'zh-CN',clear:'清空',empty:'暂无数据',loading:'加载中',select:'请选择',confirm:'确定',cancel:'取消',today:'今天',close:'关闭',total:'共',upload:'选择文件'}
export const en = {name:'en-US',clear:'Clear',empty:'No results',loading:'Loading',select:'Select',confirm:'OK',cancel:'Cancel',today:'Today',close:'Close',total:'Total',upload:'Choose files'}
const config=Symbol('MuConfig')
export const fields=Symbol('MuForm')
export const field=Symbol('MuFormItem')
export const box=(name,props,children,tag='div')=>h(tag,mergeProps({class:['muui','muui-'+name]},props||{}),children)
export const btn=(content,click,props={})=>h('button',{type:'button',onClick:click,...props},content)
export const glyph=(name,size=16,props={})=>h(MuIcon,{name,size,...props})
export function nodes(list){
  return (list||[]).flatMap(n=>n.type===Fragment?nodes(n.children):n.type?.name?[{...n.props,kind:n.type.name,slots:n.children||{},vnode:n}]:[])
    .map(item=>{for(const key in item)if(key.includes('-'))item[key.replace(/-(.)/g,(_,c)=>c.toUpperCase())]=item[key];return item})
}
export const flag=v=>v===''||!!v
const types={s:'string',b:'boolean',n:'number',a:'any[]',o:'Record<string, any>',f:'(...args: any[]) => any',v:'any',u:'string | number'}
// A single definition drives Vue props, the API inspector and published declarations.
// Codes specify the type and an optional scalar default, e.g. disabled:b, step:n=1.
export function mu(name,spec,slots,events,methods,create){
  const props={},meta=[]
  for(const token of words(spec)){
    const [entry,raw]=token.split('='),[key,t='s']=entry.split(':')
    const initial=raw===undefined?(t==='b'?false:undefined):t==='n'?Number(raw):t==='b'?raw==='true':raw
    props[key]={type:t==='b'?Boolean:null,default:initial}
    meta.push([kebab(key),types[t],String(initial??'—')])
  }
  const names=words(events)
  if('modelValue' in props)names.push('update:modelValue')
  const component=defineComponent({
    name:'Mu'+name,props,emits:names,inheritAttrs:false,
    setup(p,{attrs,slots,emit}){
      const cfg=inject(config,{}),formItem=inject(field,null)
      const form=inject(fields,null)
      const scoped='disabled' in props?new Proxy(p,{get(target,key){
        if(key==='disabled')return target.disabled||form?.p.disabled||cfg.disabled||false
        return target[key]
      }}):p
      const context={p:scoped,attrs,s:slots,emit,cfg,t:key=>cfg.locale?.[key]??zhCn[key],
        size:()=>p.size||form?.p.size||cfg.size||'default',
        bind:(value,event='change')=>{
          emit('update:modelValue',value)
          if(event)emit(event,value)
          if(formItem&&p.validateEvent!==false)formItem.trigger('change')
        },
        blur:e=>{emit('blur',e);if(p.validateEvent!==false)formItem?.trigger('blur')},
        root:(key,extra,children,tag)=>box(key,mergeProps(attrs,extra||{}),children,tag)}
      const result=create(context)
      return typeof result==='function'?{draw:result}:result
    },
    render(){return this.draw()}
  })
  component.spec={props:meta,slots:words(slots),events:names.map(kebab),methods:words(methods)}
  return component
}
export const MuConfigProvider=mu('ConfigProvider','locale:o size zIndex:n disabled:b','default','','',({p,s,cfg})=>{
  provide(config,new Proxy({}, {get:(_,key)=>p[key]??cfg[key]}))
  return ()=>s.default?.()
})
export const iconNames=Object.freeze(Object.keys(shapes))
export const MuIcon=mu('Icon','name color label size:u=20 stroke:n=1.8 spin:b rotate:n=0','default','','toSVG()',({p,root,s})=>{
  const svg=ref()
  return {toSVG:()=>svg.value?.outerHTML||'',draw:()=>root('icon',{role:p.label?'img':undefined,'aria-label':p.label,'aria-hidden':p.label?undefined:'true',
    class:{'is-spinning':p.spin},style:{fontSize:px(p.size),color:p.color,transform:'rotate('+p.rotate+'deg)'}},
    Object.prototype.hasOwnProperty.call(shapes,p.name)?[h('svg',{xmlns:'http://www.w3.org/2000/svg',ref:svg,width:'1em',height:'1em',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':p.stroke,'stroke-linecap':'round','stroke-linejoin':'round',innerHTML:shapes[p.name]})]:s.default?.(),'span')}
})
export function state(p,emit,initial,key='modelValue'){
  const value=ref(p[key]??initial)
  watch(()=>p[key],v=>value.value=v)
  return {get value(){return value.value},set value(v){value.value=v;emit('update:'+key,v)}}
}
export function outside(target,close){
  const listener=e=>{if(!target.value?.contains(e.target))close()}
  const key=e=>{if(e.key==='Escape')close()}
  if(typeof document==='undefined')return
  // Keep floating panels inside the viewport without changing their slot hierarchy.
  let fixed=false
  function track(enabled){
    if(fixed===enabled)return
    fixed=enabled
    if(enabled)document.addEventListener('scroll',fit,true)
    else document.removeEventListener('scroll',fit,true)
  }
  function fit(){
    const anchor=target.value
    const panel=anchor?.querySelector(':scope > .muui-panel')
    track(!!panel&&getComputedStyle(panel).position==='fixed')
    if(!panel)return
    const trigger=anchor.getBoundingClientRect()
    if(fixed){
      if(trigger.bottom<0||trigger.top>window.innerHeight){close();return}
      const above=trigger.top-16,below=window.innerHeight-trigger.bottom-16
      const palette=panel.classList.contains('fit')
      panel.style.maxHeight=palette?'calc(100vh - 16px)':Math.max(80,above,below)+'px'
      if(!palette)panel.style.width=Math.max(110,trigger.width)+'px'
      const rect=panel.getBoundingClientRect()
      let top=trigger.bottom+8,left=trigger.left
      if(rect.height>below&&above>=rect.height)top=trigger.top-rect.height-8
      else if(palette&&rect.height>below){
        // On short screens keep the whole palette, including its footer, in view.
        if(trigger.left>=rect.width+16)left=trigger.left-rect.width-8
        else if(trigger.right+rect.width+16<=window.innerWidth)left=trigger.right+8
        top=trigger.top+(trigger.height-rect.height)/2
      }
      panel.style.top=Math.max(8,Math.min(top,window.innerHeight-rect.height-8))+'px'
      panel.style.left=Math.max(8,Math.min(left,window.innerWidth-rect.width-8))+'px'
      return
    }
    panel.style.translate=''
    const rect=panel.getBoundingClientRect()
    const dx=Math.max(8-rect.left,Math.min(0,window.innerWidth-8-rect.right))
    let dy=0
    if(!panel.classList.contains('muui-bubble')&&rect.bottom>window.innerHeight-8&&trigger.top>rect.height+16){
      dy=trigger.top-rect.height-8-rect.top
    }
    panel.style.translate=dx+'px '+dy+'px'
  }
  onMounted(fit);onUpdated(fit)
  window.addEventListener('resize',fit)
  document.addEventListener('pointerdown',listener)
  document.addEventListener('keydown',key)
  onBeforeUnmount(()=>{track(false);window.removeEventListener('resize',fit);document.removeEventListener('pointerdown',listener);document.removeEventListener('keydown',key)})
}
export const marker=(name,props,slots='default')=>mu(name,props,slots,'','',({s})=>()=>s.default?.())
