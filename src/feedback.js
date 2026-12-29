import {h,ref,provide,inject,watch,nextTick,onBeforeUnmount,Teleport} from 'vue'
import {mu,px,btn,glyph,outside} from './base.js'

const notices=new Set()
export function toast(input){
  const p=typeof input==='string'?{message:input}:input
  if(typeof document==='undefined')return {close(){}}
  const message=String(p.message??''),type=p.type||'info'
  if(p.grouping){
    const existing=[...notices].find(o=>o.message===message&&o.type===type)
    if(existing){existing.repeat();return existing}
  }
  let host=document.querySelector('[data-mu-notices]')
  if(!host){host=document.createElement('div');host.setAttribute('data-mu-notices','');document.body.append(host)}
  const el=document.createElement('div'),label=document.createElement('span')
  el.className='muui muui-notice';el.dataset.tone=type;el.setAttribute('role','status')
  label.textContent=message;el.append(label);host.append(el)
  let timer,count=1
  function close(){
    if(!notices.delete(handle))return
    clearTimeout(timer);el.remove();if(!host.childElementCount)host.remove()
    p.onClose?.()
  }
  function schedule(){clearTimeout(timer);if(p.duration!==0)timer=setTimeout(close,p.duration??2600)}
  const handle={message,type,close,repeat(){label.textContent=message+' × '+(++count);schedule()}}
  if(p.showClose){
    const button=document.createElement('button')
    button.type='button';button.textContent='×';button.onclick=close;el.append(button)
  }
  el.onmouseenter=()=>clearTimeout(timer);el.onmouseleave=schedule
  notices.add(handle);schedule()
  return handle
}
for(const type of ['success','info','warning','error'])toast[type]=value=>toast({...(typeof value==='string'?{message:value}:value),type})
toast.closeAll=()=>[...notices].forEach(o=>o.close())
export const MuToast=mu('Toast','message=操作成功 type=success duration:n=2600 showClose:b grouping:b','default','show close','show() close()',({p,s,emit,root})=>{
  let handle
  const show=()=>{handle=toast({...p,onClose:()=>emit('close')});emit('show',p.message)}
  return {show,close:()=>handle?.close(),draw:()=>root('button',{type:'button',onClick:show},s.default?.()||p.message,'button')}
})
const dropdown=Symbol('dropdown')
function pop(name){
  const tooltip=name==='Tooltip',confirm=name==='Popconfirm',menu=name==='Dropdown'
  return mu(name,'placement='+(tooltip?'top':'bottom')+' trigger='+(tooltip?'hover':'click')+' disabled:b width:u showArrow:b=true arrowPosition=auto effect='+(tooltip?'dark':'light')+' content title showAfter:n=0 hideAfter:n=120 visible:v '+
    (confirm?'confirmButtonText cancelButtonText':menu?'hideOnClick:b=true':''),
    tooltip?'default content':menu?'default dropdown':confirm?'reference actions':'reference default',
    'update:visible visible-change show hide '+(confirm?'confirm cancel':menu?'command':''),'show() hide() handleOpen() handleClose()',({p,s,root,emit,t,cfg})=>{
      const el=ref(),open=ref(!!p.visible)
      let timer
      function set(v){
        clearTimeout(timer)
        if(v===open.value||p.disabled&&v)return
        open.value=v;emit('update:visible',v);emit('visible-change',v);emit(v?'show':'hide')
      }
      const show=()=>set(true),hide=()=>set(false)
      const later=(fn,delay)=>{clearTimeout(timer);timer=setTimeout(fn,delay)}
      watch(()=>p.visible,v=>open.value=!!v)
      watch(()=>p.disabled,v=>v&&hide())
      outside(el,hide);onBeforeUnmount(()=>clearTimeout(timer))
      if(menu)provide(dropdown,v=>{emit('command',v);if(p.hideOnClick)hide()})
      const done=ok=>{emit(ok?'confirm':'cancel');hide()}
      function keyboard(e){
        if(!['ArrowDown','ArrowUp'].includes(e.key)||!menu)return
        e.preventDefault();show()
        nextTick(()=>{
          const items=[...el.value.querySelectorAll('[role=menuitem]:not(:disabled)')]
          items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()
        })
      }
      return {show,hide,handleOpen:show,handleClose:hide,draw:()=>root('pop',{ref:el,onKeydown:keyboard,
        onMouseenter:()=>p.trigger==='hover'&&later(show,p.showAfter),onMouseleave:()=>p.trigger==='hover'&&later(hide,p.hideAfter),
        onFocusin:()=>['hover','focus'].includes(p.trigger)&&show(),onFocusout:e=>{if(el.value&&!e.currentTarget.contains(e.relatedTarget))hide()}},[
        h('span',{'aria-expanded':open.value,onClick:()=>p.trigger==='click'&&set(!open.value)},(tooltip||menu?s.default:s.reference)?.()),
        open.value&&h('div',{role:tooltip?'tooltip':undefined,class:['muui-panel','muui-bubble',p.placement,p.effect,{arrow:p.showArrow}],style:{width:px(p.width),zIndex:cfg.zIndex},'data-arrow':p.arrowPosition},[
          p.title&&h('strong',p.title),tooltip?s.content?.()||p.content:menu?s.dropdown?.():confirm?
            h('footer',s.actions?.({confirm:()=>done(true),cancel:()=>done(false)})||[btn(p.cancelButtonText||t('cancel'),()=>done(false)),btn(p.confirmButtonText||t('confirm'),()=>done(true))]):s.default?.()||p.content])])}
    })
}
export const MuTooltip=pop('Tooltip'),MuPopover=pop('Popover'),MuPopconfirm=pop('Popconfirm'),MuDropdown=pop('Dropdown')
export const MuDropdownMenu=mu('DropdownMenu','','default','','',({root,s})=>()=>root('list',{role:'menu'},s.default?.()))
export const MuDropdownGroup=mu('DropdownGroup','label','default label','','',({root,p,s})=>()=>root('menugroup',{role:'group'},[h('small',s.label?.()||p.label),s.default?.()]))
export const MuDropdownItem=mu('DropdownItem','command:v disabled:b divided:b','default icon','click','',({p,s,emit,root})=>{
  const command=inject(dropdown,null)
  return ()=>root('action',{type:'button',role:'menuitem',class:{divided:p.divided},disabled:p.disabled,onClick:e=>{command?.(p.command);emit('click',e)}},[s.icon?.(),s.default?.()],'button')
})
const overlays=[]
function overlay(name,drawer){
  return mu(name,'modelValue:b title radius:u='+ (drawer?'0':'18')+' showClose:b=true closeOnClickModal:b=true closeOnPressEscape:b=true destroyOnClose:b modal:b=true beforeClose:f zIndex:n '+(drawer?'size:u=360 direction=rtl resizable:b minSize:n=180 maxSize:n':'width:u=480 fullscreen:b draggable:b'),
    'default header footer','open opened close closed'+(drawer?' update:size resize-start resize resize-end':''),'handleClose() resetPosition()'+(drawer?' resizeTo(size)':''),({p,s,emit,t,bind,cfg,attrs})=>{
      const panel=ref(),mounted=ref(p.modelValue),closing=ref(false),offset=ref([0,0])
      let trigger,timer,drag,resize
      const extent=ref(p.size)
      watch(()=>p.size,v=>extent.value=v)
      const horizontal=()=>['ltr','rtl'].includes(p.direction)
      const sign=()=>['rtl','btt'].includes(p.direction)?-1:1
      const dimension=()=>horizontal()?panel.value.clientWidth:panel.value.clientHeight
      const maxSize=()=>Math.min(p.maxSize??Infinity,horizontal()?window.innerWidth:window.innerHeight)
      function resizeTo(n){
        if(!drawer||!Number.isFinite(n))return
        extent.value=Math.min(maxSize(),Math.max(p.minSize,Math.round(n)))
        emit('update:size',extent.value);emit('resize',extent.value)
      }
      function handle(){
        const point=e=>horizontal()?e.clientX:e.clientY
        return h('span',{class:'muui-handle',role:'separator',tabindex:0,'aria-label':'调整抽屉大小',
          'aria-orientation':horizontal()?'vertical':'horizontal','aria-valuemin':p.minSize,'aria-valuemax':maxSize(),
          'aria-valuenow':Number.isFinite(+extent.value)?+extent.value:undefined,
          onPointerdown:e=>{
            if(e.button!==0)return
            e.currentTarget.setPointerCapture(e.pointerId)
            resize={origin:point(e),size:dimension()};emit('resize-start',resize.size)
          },
          onPointermove:e=>{if(resize)resizeTo(resize.size+sign()*(point(e)-resize.origin))},
          onLostpointercapture:()=>{if(resize)emit('resize-end',extent.value);resize=null},
          onKeydown:e=>{
            const delta=(horizontal()?{ArrowLeft:-10,ArrowRight:10}:{ArrowUp:-10,ArrowDown:10})[e.key]
            if(!delta&&!['Home','End'].includes(e.key))return
            e.preventDefault();emit('resize-start',dimension())
            resizeTo(e.key==='Home'?p.minSize:e.key==='End'?maxSize():dimension()+sign()*delta)
            emit('resize-end',extent.value)
          }})
      }
      function handleClose(){
        const done=()=>bind(false,null)
        if(p.beforeClose)p.beforeClose(done);else done()
      }
      function keyboard(e){
        if(overlays[overlays.length-1]!==panel)return
        if(e.key==='Escape'&&p.closeOnPressEscape){e.preventDefault();handleClose()}
        if(e.key==='Tab'){
          const items=[...panel.value.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],textarea,[tabindex="0"]')].filter(x=>x.getClientRects().length)
          if(!items.length){e.preventDefault();return}
          if(e.shiftKey&&[panel.value,items[0]].includes(document.activeElement)){e.preventDefault();items[items.length-1].focus()}
          else if(!e.shiftKey&&items[items.length-1]===document.activeElement){e.preventDefault();items[0].focus()}
        }
      }
      function remove(){
        const i=overlays.indexOf(panel)
        if(i!==-1)overlays.splice(i,1)
        document.removeEventListener('keydown',keyboard)
      }
      function resetPosition(){offset.value=[0,0]}
      if(typeof document!=='undefined'){
        watch(()=>p.modelValue,v=>{
          clearTimeout(timer)
          if(v){
            remove();overlays.push(panel);trigger=document.activeElement
            document.addEventListener('keydown',keyboard)
            mounted.value=true;closing.value=false;emit('open')
            nextTick(()=>panel.value?.focus())
            timer=setTimeout(()=>emit('opened'),220)
          }else if(mounted.value){
            closing.value=true;emit('close');remove()
            timer=setTimeout(()=>{mounted.value=false;closing.value=false;trigger?.focus();emit('closed')},210)
          }
        },{immediate:true})
        onBeforeUnmount(()=>{clearTimeout(timer);remove()})
      }
      return {handleClose,resetPosition,...(drawer?{resizeTo}:{}),draw:()=>{
        if(!mounted.value&&(p.destroyOnClose||!panel.value))return null
        const side=drawer&&['ltr','rtl'].includes(p.direction)
        return h(Teleport,{to:'body'},[h('div',{class:['muui muui-overlay',p.direction,{closing:closing.value,transparent:!p.modal}],hidden:!mounted.value,
          style:{zIndex:p.zIndex||cfg.zIndex||3200},onClick:e=>{if(e.target===e.currentTarget&&p.closeOnClickModal)handleClose()}},[
          h('section',{...attrs,ref:panel,tabindex:-1,role:'dialog','aria-modal':p.modal,'aria-label':p.title,class:[attrs.class,drawer?'muui-drawer':'muui-dialog',{full:p.fullscreen}],
            style:[attrs.style,{width:px(drawer?side?extent.value:'100%':p.width),height:drawer?side?'100%':px(extent.value):undefined,borderRadius:px(p.radius),
              translate:offset.value.map(px).join(' ')}]},[
            drawer&&p.resizable&&handle(),
            h('header',{class:{draggable:p.draggable},onPointerdown:e=>{if(p.draggable&&!p.fullscreen&&!e.target.closest('button')){e.currentTarget.setPointerCapture(e.pointerId);drag=[e.clientX-offset.value[0],e.clientY-offset.value[1]]}},
              onPointermove:e=>{if(drag)offset.value=[e.clientX-drag[0],e.clientY-drag[1]]},onLostpointercapture:()=>drag=null},
              [s.header?.({close:handleClose})||h('strong',p.title),p.showClose&&btn(glyph('x',18),handleClose,{'aria-label':t('close')})]),
            h('div',s.default?.()),s.footer&&h('footer',s.footer())])])])
      }}
    })
}
export const MuDialog=overlay('Dialog',false),MuDrawer=overlay('Drawer',true)
