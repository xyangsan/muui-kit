import {h,ref,provide,inject,watch,onBeforeUnmount} from 'vue'
import {mu,marker,nodes,btn,glyph,px,state,array,toggle,flag} from './base.js'
export const MuTabPane=marker('TabPane','label name:u disabled:b closable:b lazy:b','label default')
export const MuTabs=mu('Tabs','modelValue:u stretch:b tabPosition=top closable:b addable:b beforeLeave:f','default header add-icon','tab-change tab-click tab-add tab-remove','setActive(name)',({p,s,emit,root})=>{
  const current=state(p,emit,null),visited=new Set()
  let request=0
  async function setActive(name){
    const ticket=++request
    if(name===current.value)return
    if(p.beforeLeave&&await p.beforeLeave(name,current.value)===false)return
    if(ticket===request){current.value=name;emit('tab-change',name)}
  }
  function keyboard(e){
    if(e.target.role!=='tab')return
    const tabs=[...e.currentTarget.querySelectorAll('[role=tab]:not(:disabled)')]
    const i=tabs.indexOf(e.target),n=tabs.length
    const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:n-1}[e.key]
    if(next==null||!n)return
    e.preventDefault()
    const target=tabs[(next+n)%n]
    target.focus();target.click()
  }
  return {setActive,draw:()=>{
    const panes=nodes(s.default?.()).filter(c=>c.kind==='MuTabPane'),selected=current.value??panes[0]?.name??0
    visited.add(selected)
    return root('tabs',{class:[p.tabPosition,{stretch:p.stretch}]},[
      h('div',{role:'tablist',onKeydown:keyboard,'aria-orientation':['left','right'].includes(p.tabPosition)?'vertical':'horizontal'},[...panes.map((item,index)=>{
        const name=item.name??index,scope={index,name,label:item.label}
        return h('span',{class:{active:name===selected}},[
          btn(item.slots.label?.()||s.header?.(scope)||item.label,e=>{emit('tab-click',scope,e);setActive(name)},{disabled:flag(item.disabled),role:'tab',tabindex:name===selected?0:-1,'aria-selected':name===selected}),
          (flag(item.closable)||p.closable)&&btn(glyph('x',13),()=>emit('tab-remove',name),{'aria-label':'关闭页签'})])
      }),p.addable&&btn(s['add-icon']?.()||glyph('plus'),()=>emit('tab-add'))]),
      h('div',panes.map((item,i)=>{
        const key=item.name??i
        return (!flag(item.lazy)||visited.has(key))&&h('section',{key,role:'tabpanel',hidden:key!==selected},item.slots.default?.())
      }))])
  }}
})
export const MuCollapseItem=marker('CollapseItem','name:u title value:u disabled:b','default title header value icon')
export const MuCollapse=mu('Collapse','modelValue:v accordion:b','default','change','setActiveNames(names)',({p,s,emit,root})=>{
  const current=state(p,emit,[])
  const setActiveNames=names=>{current.value=names;emit('change',names)}
  return {setActiveNames,draw:()=>root('collapse',{},nodes(s.default?.()).map((item,i)=>{
    const name=item.name??i,isActive=array(current.value).includes(name),scope={isActive}
    return h('section',[btn([h('strong',item.slots.header?.(scope)||item.slots.title?.(scope)||item.title),h('small',item.slots.value?.(scope)||item.value),
      item.slots.icon?.(scope)||glyph('chevron-down',16,{rotate:isActive?180:0})],
    ()=>setActiveNames(p.accordion?isActive?'':name:toggle(array(current.value),name)),{disabled:flag(item.disabled),'aria-expanded':isActive}),
    isActive&&h('div',item.slots.default?.())])
  }))}
})
export const MuCarouselItem=marker('CarouselItem','name label')
export const MuCarousel=mu('Carousel','height:u=220 autoplay:b=true interval:n=3000 initialIndex:n=0 loop:b=true pauseOnHover:b=true arrow=hover indicatorPosition=inside',
  'default','change','setActiveItem(index) next() prev() pause() play()',({p,s,root,emit})=>{
    const current=ref(p.initialIndex),paused=ref(false),hover=ref(false),focused=ref(false)
    let items=[],timer
    function setActiveItem(i){
      if(typeof i==='string'){i=items.findIndex(o=>o.name===i);if(i<0)return}
      const n=items.length,old=current.value
      if(!n)return
      current.value=p.loop?(i+n)%n:Math.max(0,Math.min(n-1,i))
      if(old!==current.value)emit('change',current.value,old)
    }
    const next=()=>setActiveItem(current.value+1),prev=()=>setActiveItem(current.value-1)
    watch(()=>[p.autoplay,p.interval],()=>{
      clearInterval(timer)
      if(p.autoplay&&typeof window!=='undefined')timer=setInterval(()=>{if(!paused.value&&!hover.value&&!focused.value&&!document.hidden)next()},Math.max(p.interval,200))
    },{immediate:true})
    onBeforeUnmount(()=>clearInterval(timer))
    return {setActiveItem,next,prev,pause:()=>paused.value=true,play:()=>paused.value=false,draw:()=>{
      items=nodes(s.default?.())
      if(items.length&&current.value>=items.length)setActiveItem(items.length-1)
      return root('carousel',{style:{height:px(p.height)},tabindex:0,role:'region','aria-roledescription':'轮播',class:{'hover-arrows':p.arrow==='hover'},
        onMouseenter:()=>hover.value=p.pauseOnHover,onMouseleave:()=>hover.value=false,
        onFocusin:()=>focused.value=true,onFocusout:e=>focused.value=e.currentTarget.contains(e.relatedTarget),
        onKeydown:e=>{if(e.target.matches('input,textarea,select'))return
          if(e.key==='ArrowRight'){e.preventDefault();next()}
          if(e.key==='ArrowLeft'){e.preventDefault();prev()}
        }},[
        h('section',{style:{transform:'translateX(-'+current.value*100+'%)'}},items.map((item,i)=>h('div',{'aria-hidden':current.value!==i,inert:current.value===i?undefined:''},item.slots.default?.()))),
        p.arrow!=='never'&&[btn(glyph('chevron-left'),prev,{'aria-label':'上一张',disabled:!p.loop&&current.value===0}),btn(glyph('chevron-right'),next,{'aria-label':'下一张',disabled:!p.loop&&current.value===items.length-1})],
        p.indicatorPosition!=='none'&&h('nav',items.map((item,i)=>btn('',()=>setActiveItem(i),{'aria-pressed':current.value===i,'aria-label':item.label||String(i+1)})))])
    }}
  })
export const MuStep=marker('Step','title description icon status disabled:b','title description icon')
export const MuSteps=mu('Steps','active:n=0 direction=horizontal finishStatus=success alignCenter:b clickable:b','default','change update:active step-click','goTo(index) next() prev()',({p,s,emit,root})=>{
  const current=state(p,emit,0,'active')
  let items=[]
  watch(()=>current.value,(v,old)=>emit('change',v,old))
  function goTo(i){
    if(items[i]&&!flag(items[i].disabled))current.value=i
  }
  function move(d){
    let i=current.value+d
    while(items[i]&&flag(items[i].disabled))i+=d
    goTo(i)
  }
  return {goTo,next:()=>move(1),prev:()=>move(-1),draw:()=>{
    items=nodes(s.default?.())
    return root('steps',{class:[p.direction,{center:p.alignCenter}]},items.map((item,i)=>{
      const disabled=flag(item.disabled),scope={index:i,active:current.value===i}
      const click=()=>{if(!disabled){emit('step-click',i);goTo(i)}}
      return h('section',{'aria-current':scope.active?'step':undefined,
        'data-tone':item.status||(i<current.value?p.finishStatus:scope.active?'primary':'info'),
        ...(p.clickable?{tabindex:disabled?-1:0,role:'button','aria-disabled':disabled,onClick:click,
          onKeydown:e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();click()}}}:{})},
        [h('i',item.slots.icon?.(scope)||(item.icon?[glyph(item.icon)]:String(i+1))),h('div',[h('strong',item.slots.title?.(scope)||item.title),h('small',item.slots.description?.(scope)||item.description)])])
    }))
  }}
})
export const MuTimeline=mu('Timeline','reverse:b','default','','',({p,s,root})=>()=>{const items=nodes(s.default?.());return root('timeline',{},(p.reverse?items.reverse():items).map(i=>i.vnode),'ol')})
export const MuTimelineItem=mu('TimelineItem','timestamp placement=bottom type=primary color hollow:b hideTimestamp:b icon','default dot','','',({p,s,root})=>()=>{
  const stamp=!p.hideTimestamp&&h('small',p.timestamp)
  return root('event',{'data-tone':p.type},[h('i',{class:{hollow:p.hollow},style:{'--tone':p.color}},s.dot?.()||(p.icon?[glyph(p.icon)]:null)),p.placement==='top'&&stamp,h('div',s.default?.()),p.placement!=='top'&&stamp],'li')
})
export const MuBreadcrumbItem=mu('BreadcrumbItem','to:v href','default','click','',({p,s,emit,root})=>()=>root('crumb',{href:p.href||p.to?.path||p.to,onClick:e=>emit('click',e)},s.default?.(),p.href||p.to?'a':'span'))
export const MuBreadcrumb=mu('Breadcrumb','separator=/','default separator','','',({p,s,root})=>()=>root('crumbs',{},nodes(s.default?.()).map((item,i)=>[i>0&&h('span',s.separator?.()||p.separator),item.vnode]),'nav'))
const menu=Symbol('menu')
export const MuNavMenu=mu('NavMenu','defaultActive defaultOpeneds:a uniqueOpened:b collapse:b mode=vertical','default','open close select','open(index) close(index) updateActiveIndex(index)',
  ({p,s,emit,root})=>{
    const active=ref(p.defaultActive),expanded=ref(p.defaultOpeneds||[])
    const updateActiveIndex=index=>active.value=index
    watch(()=>p.defaultActive,updateActiveIndex)
    function open(index,path=[]){expanded.value=[...new Set([...(p.uniqueOpened?path:expanded.value),index])];emit('open',index)}
    function close(index){expanded.value=expanded.value.filter(k=>k!==index);emit('close',index)}
    provide(menu,{p,active,expanded,open,close,path:[],select:(i,path)=>{updateActiveIndex(i);emit('select',i,path)}})
    return {open,close,updateActiveIndex,draw:()=>root('menu',{class:[p.mode,{compact:p.collapse}]},s.default?.(),'nav')}
  })
export const MuMenuItem=mu('MenuItem','index disabled:b','default title','click','',({p,s,root,emit})=>{
  const m=inject(menu,null)
  return ()=>root('menuitem',{type:'button',disabled:p.disabled,'aria-current':m?.active.value===p.index?'page':undefined,
    onClick:e=>{m?.select(p.index,[...m.path,p.index]);emit('click',e)}},[s.default?.(),!m?.p.collapse&&s.title?.()],'button')
})
export const MuSubMenu=mu('SubMenu','index disabled:b','title default','','',({p,s,root})=>{
  const m=inject(menu,null)
  if(m)provide(menu,{...m,path:[...m.path,p.index]})
  return ()=>{
    const expanded=m?.expanded.value.includes(p.index)
    return root('submenu',{},[btn([s.title?.(),glyph('chevron-down',15,{rotate:expanded?180:0})],()=>expanded?m.close(p.index):m?.open(p.index,m.path),{disabled:p.disabled,'aria-expanded':expanded}),expanded&&h('section',s.default?.())])
  }
})
export const MuMenuItemGroup=mu('MenuItemGroup','title','title default','','',({p,s,root})=>()=>root('menugroup',{},[h('small',s.title?.()||p.title),s.default?.()]))
