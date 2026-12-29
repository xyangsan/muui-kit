import { h,ref,watch,onMounted,onBeforeUnmount,nextTick,Teleport,createApp } from 'vue'
import { mu,glyph,btn,px } from './base.js'

export const MuPageHeader=mu('PageHeader','title content icon=arrow-left showBack:b=true disabled:b','default breadcrumb icon title content extra','back','back() focus()',({p,s,root,emit,cfg})=>{
  const trigger=ref()
  function back(e){if(!p.disabled)emit('back',e)}
  return {back,focus:()=>trigger.value?.focus(),draw:()=>root('page-header',{},[
    s.breadcrumb?.(),h('div',{class:'muui-heading'},[
      p.showBack&&btn([s.icon?.()||(p.icon&&glyph(p.icon,18)),s.title?.()||p.title||(cfg.locale?.name==='en-US'?'Back':'返回')],back,{ref:trigger,disabled:p.disabled}),
      h('strong',s.content?.()||p.content),s.extra&&h('div',{class:'muui-heading-actions'},s.extra({back}))
    ]),s.default?.()
  ],'header')}
})

export const MuSegmented=mu('Segmented','modelValue:v options:a props:o disabled:b size block:b direction=horizontal name ariaLabel validateEvent:b=true','default','change focus blur','focus() blur()',({p,s,root,bind,emit,size,blur})=>{
  const group=ref()
  const focus=()=>group.value?.querySelector('[tabindex="0"]')?.focus()
  function navigate(e){
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    const all=Array.from(group.value.querySelectorAll('button:enabled'))
    if(!all.length)return
    e.preventDefault()
    const index=all.indexOf(document.activeElement)+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)
    const next=all[e.key==='Home'?0:e.key==='End'?all.length-1:(index+all.length)%all.length]
    next.focus();next.click()
  }
  return {focus,blur:()=>group.value?.querySelector(':focus')?.blur(),draw:()=>{
    const list=(p.options||[]).map(item=>{
      const value=typeof item==='object'?item[p.props?.value||'value']:item
      return {item,value,label:item[p.props?.label||'label']??value,disabled:p.disabled||item[p.props?.disabled||'disabled']}
    })
    let active=list.findIndex(o=>!o.disabled&&o.value===p.modelValue)
    if(active===-1)active=list.findIndex(o=>!o.disabled)
    return root('segmented',{ref:group,role:'radiogroup','aria-label':p.ariaLabel,'aria-orientation':p.direction,'data-size':size(),class:[p.direction,{block:p.block}],onKeydown:navigate,onFocusin:e=>{if(group.value&&!group.value.contains(e.relatedTarget))emit('focus',e)},onFocusout:e=>{if(group.value&&!group.value.contains(e.relatedTarget))blur(e)}},
      [p.name&&h('input',{type:'hidden',name:p.name,value:p.modelValue,disabled:p.disabled}),
      list.map(({item,value,label,disabled},index)=>btn(s.default?.({item,value,label,index,disabled,selected:p.modelValue===value})||String(label),()=>{if(value!==p.modelValue)bind(value)},
        {role:'radio',key:index,disabled,tabindex:index===active?0:-1,'aria-checked':value===p.modelValue}))])
  }}
})

function targetFor(v){
  if(typeof v!=='string')return v
  try{return document.querySelector(v)}catch{return null}
}
export const MuBacktop=mu('Backtop','target:v visibilityHeight:n=200 right:n=32 bottom:n=32 behavior=smooth showProgress:b disabled:b zIndex:n=1999','default','click visible-change scroll','scrollToTop() update()',({p,s,root,emit})=>{
  const shown=ref(false),progress=ref(0)
  let container
  const update=()=>{
    const node=container===window?document.documentElement:container
    if(!node)return
    const scrollTop=container===window?window.scrollY:node.scrollTop
    const next=scrollTop>=p.visibilityHeight&&!p.disabled
    if(next!==shown.value){shown.value=next;emit('visible-change',next)}
    progress.value=Math.min(100,Math.round(100*scrollTop/Math.max(1,node.scrollHeight-node.clientHeight)))
    emit('scroll',{scrollTop,progress:progress.value})
  }
  function attach(){
    container?.removeEventListener('scroll',update)
    container=targetFor(p.target)||window
    container.addEventListener('scroll',update,{passive:true});update()
  }
  onMounted(()=>{attach();window.addEventListener('resize',update)})
  watch(()=>[p.target,p.visibilityHeight,p.disabled],attach,{flush:'post'})
  onBeforeUnmount(()=>window.removeEventListener('resize',update))
  onBeforeUnmount(()=>container?.removeEventListener('scroll',update))
  const scrollToTop=()=>{if(!p.disabled)container?.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':p.behavior})}
  return {scrollToTop,update,draw:()=>shown.value?h(Teleport,{to:'body'},[root('backtop',{type:'button','aria-label':'回到顶部',class:{progress:p.showProgress},style:{bottom:px(p.bottom),right:px(p.right),zIndex:p.zIndex,'--progress':progress.value+'%'},
    onClick:e=>{scrollToTop();emit('click',e)}},s.default?.({progress:progress.value})||glyph('arrow-up',20),'button')]):null}
})

export const MuAffix=mu('Affix','position=top offset:n=0 target:v zIndex:n=100 teleported:b appendTo:v disabled:b','default','change scroll','update() updateRoot()',({p,s,root,emit})=>{
  const el=ref(),child=ref(),style=ref(),height=ref()
  let limit,scroller,observer
  function update(){
    if(!el.value||!child.value)return
    const rect=el.value.getBoundingClientRect(),bounds=limit?.getBoundingClientRect(),h=child.value.offsetHeight
    const parent=scroller===window?null:scroller?.getBoundingClientRect()
    const bottom=p.position==='bottom'
    const line=bottom?Math.min(innerHeight,parent?.bottom??innerHeight)-p.offset-h:Math.max(0,parent?.top??0)+p.offset
    const fixed=!p.disabled&&(!parent||parent.bottom>0&&parent.top<innerHeight)&&(bottom?rect.bottom>line+h&&(!bounds||bounds.top<line+h):rect.top<line&&(!bounds||bounds.bottom>line))
    const top=bottom?Math.max(line,bounds?.top??-Infinity):Math.min(line,(bounds?.bottom??Infinity)-h)
    if(fixed!==!!style.value)emit('change',fixed)
    height.value=fixed?px(h):undefined
    style.value=fixed?{position:'fixed',top:px(top),left:px(rect.left),width:px(rect.width),zIndex:p.zIndex}:undefined
  }
  function updateRoot(){
    limit=targetFor(p.target)
    let node=el.value?.parentElement
    while(node&&!/(auto|scroll)/.test(getComputedStyle(node).overflowY))node=node.parentElement
    scroller=node||window
    update()
  }
  const scroll=()=>{update();emit('scroll',{scrollTop:scroller===window?window.scrollY:scroller.scrollTop,fixed:!!style.value})}
  onMounted(()=>{
    updateRoot()
    if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(update);observer.observe(el.value);observer.observe(child.value)}
    window.addEventListener('scroll',scroll,true);window.addEventListener('resize',update)
  })
  watch(()=>[p.position,p.offset,p.target,p.zIndex,p.disabled,p.teleported,p.appendTo],updateRoot,{flush:'post'})
  onBeforeUnmount(()=>{observer?.disconnect();window.removeEventListener('scroll',scroll,true);window.removeEventListener('resize',update)})
  return {update,updateRoot,draw:()=>{
    const content=h('div',{ref:child,class:['muui-affix-inner',{fixed:!!style.value}],style:style.value},s.default?.({fixed:!!style.value}))
    return root('affix',{ref:el,style:{height:height.value}},[p.teleported?h(Teleport,{to:p.appendTo||'body',disabled:!style.value},[content]):content])
  }}
})

const stacks=new WeakMap()
const handles=new Set()
export const MuNotification=mu('Notification','modelValue:b title message:v type=info icon position=top-right duration:n=4500 offset:n=16 showClose:b=true closeIcon=x progress:b pauseOnHover:b=true appendTo:v zIndex:n=4000 customClass',
  'default title icon actions close-icon','open close click','close() pause() resume()',({p,s,root,emit,t})=>{
  const dest=ref(),paused=ref(false),run=ref(0)
  let timer,remaining,started
  function pause(){
    if(paused.value||!p.duration)return
    paused.value=true;clearTimeout(timer)
    remaining=Math.max(0,remaining-(Date.now()-started))
  }
  function close(){
    if(!p.modelValue)return
    clearTimeout(timer);emit('update:modelValue',false);emit('close')
  }
  function resume(){
    if(!paused.value||!p.modelValue)return
    paused.value=false
    started=Date.now()
    if(p.duration>0)timer=setTimeout(close,remaining)
  }
  function schedule(){
    clearTimeout(timer);remaining=p.duration;paused.value=true;run.value++;resume()
  }
  function remove(){
    clearTimeout(timer)
    const node=dest.value
    dest.value=null
    nextTick(()=>{
      if(!node||node.childElementCount)return
      stacks.get(node.parentElement)?.delete(node.dataset.corner)
      node.remove()
    })
  }
  function sync(){
    if(!p.modelValue)return remove()
    const parent=targetFor(p.appendTo)||document.body
    const corner=/^(top|bottom)-(right|left)$/.test(p.position)?p.position:'top-right'
    if(dest.value&&(dest.value.parentElement!==parent||dest.value.dataset.corner!==corner))remove()
    if(!stacks.has(parent))stacks.set(parent,new Map())
    const group=stacks.get(parent)
    if(!group.has(corner)){
      const host=document.createElement('div')
      host.className='muui-notifications '+corner
      host.dataset.corner=corner;parent.append(host);group.set(corner,host)
    }
    const wasOpen=!!dest.value
    dest.value=group.get(corner);dest.value.style.zIndex=p.zIndex
    schedule()
    if(!wasOpen)emit('open')
  }
  onMounted(sync);watch(()=>[p.modelValue,p.position,p.duration,p.appendTo,p.zIndex],sync)
  watch(()=>p.pauseOnHover,v=>{if(!v&&paused.value)resume()})
  onBeforeUnmount(remove)
  return {close,pause,resume,draw:()=>dest.value&&p.modelValue?h(Teleport,{to:dest.value},[root('notification',{
    role:p.type==='error'?'alert':'status',class:p.customClass,'data-tone':p.type,style:{'--distance':px(p.offset)},
    onMouseenter:()=>{if(p.pauseOnHover)pause()},onMouseleave:()=>{if(p.pauseOnHover)resume()},
    onClick:e=>emit('click',e)
  },[s.icon?.()||glyph(p.icon||({success:'check-circle',warning:'warning',error:'x-circle'}[p.type]||'info'),21),
    h('div',[(s.title||p.title)&&h('strong',s.title?.()||p.title),s.default?.({close})||p.message,
      s.actions&&h('footer',{onClick:e=>e.stopPropagation()},s.actions({close,pause,resume}))]),
    p.showClose&&btn(s['close-icon']?.()||glyph(p.closeIcon),e=>{e.stopPropagation();close()},{'aria-label':t('close')}),
    p.progress&&p.duration>0&&h('i',{key:run.value,class:'muui-notify-progress',style:{animationDuration:p.duration+'ms',animationPlayState:paused.value?'paused':'running'}})
  ])]):null}
})
export function notification(input){
  if(typeof document==='undefined')return {close(){},pause(){},resume(){}}
  const options=typeof input==='string'?{message:input}:input
  const host=document.createElement('div')
  const instance=ref()
  const handle={pause:()=>instance.value?.pause(),resume:()=>instance.value?.resume(),close(){
    if(!handles.delete(handle))return
    app.unmount();options.onClose?.()
  }}
  const app=createApp({render:()=>h(MuNotification,{...options,ref:instance,modelValue:true,onClose:handle.close})})
  handles.add(handle);app.mount(host)
  return handle
}
for(const type of ['success','info','warning','error'])notification[type]=input=>notification({...(typeof input==='string'?{message:input}:input),type})
notification.closeAll=()=>[...handles].forEach(item=>item.close())
