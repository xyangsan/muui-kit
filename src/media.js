import {h,ref,watch,Teleport,onMounted,onBeforeUnmount,provide,inject} from 'vue'
import {mu,px,btn,glyph,nodes,outside} from './base.js'

const avatars=Symbol('avatars')
const avatarSize=size=>({small:'var(--mu-avatar-small)',default:'var(--mu-avatar-size)',large:'var(--mu-avatar-large)'})[size]||px(size)
export const MuAvatar=mu('Avatar','src srcSet alt size:u shape fit=cover icon color background','default','error load','reload()',({p,root,s,emit})=>{
  const group=inject(avatars,{}),failed=ref(false),attempt=ref(0)
  const reload=()=>{failed.value=false;attempt.value++}
  watch(()=>[p.src,p.srcSet],reload)
  return {reload,draw:()=>{
    const size=avatarSize(p.size??group.size??'default')
    return root('avatar',{style:{width:size,height:size,color:p.color,background:p.background},class:p.shape||group.shape||'circle',title:p.alt},[
      (p.src||p.srcSet)&&!failed.value?h('img',{key:attempt.value,src:p.src,srcset:p.srcSet,alt:p.alt||'',style:{objectFit:p.fit},
        onError:e=>{failed.value=true;emit('error',e)},onLoad:e=>emit('load',e)}):s.default?.({failed:failed.value,reload})||glyph(p.icon||'user','55%')],'span')
  }}
})
export const MuAvatarGroup=mu('AvatarGroup','size:u=default shape=circle collapseAvatars:b maxCollapseAvatars:n=3 collapseAvatarsTooltip:b=true placement=bottom effect=light overlap:u','default collapse','collapse-click visible-change','show() hide()',({p,s,root,emit})=>{
  provide(avatars,p)
  const el=ref(),open=ref(false)
  function set(v){if(open.value!==v){open.value=v;emit('visible-change',v)}}
  const hide=()=>set(false),show=()=>{if(p.collapseAvatarsTooltip)set(true)}
  outside(el,hide)
  watch(()=>[p.collapseAvatars,p.collapseAvatarsTooltip,p.maxCollapseAvatars],hide)
  return {show,hide,draw:()=>{
    const items=nodes(s.default?.()).filter(o=>o.kind==='MuAvatar').map(o=>o.vnode)
    const limit=p.collapseAvatars?Math.max(0,p.maxCollapseAvatars):items.length
    const more=items.slice(limit)
    return root('avatars',{ref:el,style:{'--overlap':px(p.overlap),'--avatar':avatarSize(p.size)},onMouseleave:hide,
      onFocusout:e=>{if(!el.value?.contains(e.relatedTarget))hide()}},[
      ...items.slice(0,limit),more.length?btn(s.collapse?.({count:more.length})||'+'+more.length,()=>{
        emit('collapse-click',more.length);show()
      },{class:p.shape,'aria-expanded':open.value,'aria-label':'其余 '+more.length+' 位成员',onMouseenter:show,onFocus:show}):null,
      open.value&&more.length>0&&h('div',{class:['muui-panel fit',p.placement,p.effect]},more)
    ])
  }}
})

const controls='initialIndex:n=0 infinite:b=true hideOnClickModal:b=true closeOnPressEscape:b=true zoomRate:n=1.2 minScale:n=0.25 maxScale:n=4 showProgress:b=true zIndex:n=4200 crossorigin'
const viewerSlots='toolbar viewer-error progress viewer'
const viewerMethods='closePreview() prev() next() setActiveItem(index) reset() zoomIn() zoomOut() rotate(degrees)'
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const MuImageViewer=mu('ImageViewer','urlList:a teleported:b=true '+controls,viewerSlots,'close switch rotate zoom',viewerMethods,({p,s,root,emit})=>{
  const index=ref(0),zoom=ref(1),angle=ref(0),el=ref(),error=ref(false),x=ref(0),y=ref(0)
  let last,drag
  const length=()=>p.urlList?.length||0
  function reset(){zoom.value=1;angle.value=x.value=y.value=0;drag=null}
  function setActiveItem(n,notify=true){
    const i=clamp(Math.trunc(+n)||0,0,Math.max(0,length()-1))
    if(i===index.value)return
    index.value=i;reset();error.value=false
    if(notify)emit('switch',i)
  }
  watch(()=>p.initialIndex,i=>setActiveItem(i,false),{immediate:true})
  watch(length,()=>setActiveItem(index.value))
  watch(()=>p.urlList?.[index.value],()=>{error.value=false;reset()})
  function step(n){
    if(length()>1)setActiveItem(p.infinite?(index.value+n+length())%length():index.value+n)
  }
  const prev=()=>step(-1),next=()=>step(1)
  const closePreview=()=>emit('close')
  function scale(n){
    zoom.value=clamp(zoom.value*Math.max(1.01,p.zoomRate)**n,Math.max(.01,p.minScale),p.maxScale)
    emit('zoom',zoom.value)
  }
  const zoomIn=()=>scale(1),zoomOut=()=>scale(-1)
  function rotate(degrees=90){angle.value=(angle.value+degrees)%360;emit('rotate',angle.value)}
  function keys(e){
    const action={ArrowLeft:prev,ArrowRight:next,Escape:p.closeOnPressEscape&&closePreview,'+':zoomIn,'=':zoomIn,'-':zoomOut,'0':reset}
    if(action[e.key]){e.preventDefault();e.stopPropagation();action[e.key]()}
    if(e.key==='Tab'){
      const list=Array.from(el.value.querySelectorAll('button:enabled,a[href],[tabindex="0"]'))
      const i=list.indexOf(document.activeElement)
      if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===list.length-1){
        e.preventDefault();list[e.shiftKey?list.length-1:0]?.focus()
      }
    }
  }
  onMounted(()=>{last=document.activeElement;el.value?.focus({preventScroll:true})})
  onBeforeUnmount(()=>{if(el.value?.contains(document.activeElement))last?.focus?.({preventScroll:true})})
  const methods={closePreview,prev,next,setActiveItem,reset,zoomIn,zoomOut,rotate}
  return {...methods,draw:()=>{
    const activeIndex=index.value,src=p.urlList?.[activeIndex]
    const scope={...methods,src,activeIndex,index:activeIndex,total:length(),scale:zoom.value,angle:angle.value,close:closePreview}
    const control=(name,fn,label,disabled=false)=>btn(glyph(name,20),fn,{'aria-label':label,title:label,disabled})
    const view=root('viewer',{ref:el,tabindex:-1,role:'dialog','aria-label':'图片预览','aria-modal':true,style:{zIndex:p.zIndex},
      onClick:e=>{e.stopPropagation();if(e.target===e.currentTarget&&p.hideOnClickModal)closePreview()},
      onWheel:e=>{e.preventDefault();scale(e.deltaY>0?-1:1)},onKeydown:keys},[
      error.value||!src?h('div',{class:'muui-viewer-error'},s['viewer-error']?.(scope)||'无法加载图片'):h('img',{
        key:src,crossorigin:p.crossorigin,src,alt:'第 '+(activeIndex+1)+' 张',draggable:false,onError:()=>error.value=true,
        style:{transform:'translate('+x.value+'px,'+y.value+'px) rotate('+angle.value+'deg) scale('+zoom.value+')'},
        onDblclick:reset,onPointerdown:e=>{
          e.currentTarget.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX-x.value,y:e.clientY-y.value}
        },onPointermove:e=>{if(drag?.id===e.pointerId){x.value=e.clientX-drag.x;y.value=e.clientY-drag.y}},
        onLostpointercapture:()=>drag=null}),
      control('x',closePreview,'关闭预览'),
      length()>1&&control('chevron-left',prev,'上一张',!p.infinite&&!activeIndex),
      length()>1&&control('chevron-right',next,'下一张',!p.infinite&&activeIndex===length()-1),
      p.showProgress&&length()>1&&h('span',{'aria-live':'polite'},s.progress?.(scope)||((activeIndex+1)+' / '+length())),
      h('div',{class:'muui-viewer-tools'},s.toolbar?.(scope)||[
        control('minus',zoomOut,'缩小',zoom.value<=p.minScale),btn(Math.round(zoom.value*100)+'%',reset,{'aria-label':'还原'}),
        control('plus',zoomIn,'放大',zoom.value>=p.maxScale),control('refresh',()=>rotate(),'旋转'),s.viewer?.(scope)])
    ])
    return p.teleported?h(Teleport,{to:'body'},[view]):view
  }}
})

export const MuImage=mu('Image','src alt fit=cover width:u height:u lazy:b loading scrollContainer:v previewSrcList:a previewTeleported:b=true '+controls,
  'placeholder error '+viewerSlots,'load error show close switch zoom rotate','showPreview(index) reload() '+viewerMethods,({p,s,root,emit})=>{
  const holder=ref(),viewer=ref(),status=ref('loading'),visible=ref(false),start=ref(0),attempt=ref(0),ready=ref(!p.lazy||!p.scrollContainer)
  let observer
  function observe(){
    observer?.disconnect()
    ready.value=true
    if(!p.lazy||!p.scrollContainer||typeof IntersectionObserver==='undefined')return
    const target=typeof p.scrollContainer==='string'?document.querySelector(p.scrollContainer):p.scrollContainer
    if(!target)return
    ready.value=false
    observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){ready.value=true;observer.disconnect()}
    },{root:target})
    observer.observe(holder.value)
  }
  onMounted(observe);watch(()=>[p.lazy,p.scrollContainer],observe,{flush:'post'})
  onBeforeUnmount(()=>observer?.disconnect())
  const reload=()=>{status.value='loading';attempt.value++}
  watch(()=>p.src,reload)
  const closePreview=()=>{if(visible.value){visible.value=false;emit('close')}}
  function showPreview(i=p.initialIndex){
    if(!p.previewSrcList?.length)return
    start.value=clamp(Math.trunc(+i)||0,0,p.previewSrcList.length-1)
    if(visible.value)return viewer.value?.setActiveItem(start.value)
    visible.value=true;emit('show',start.value)
  }
  watch(()=>p.previewSrcList?.length,n=>{if(!n)closePreview()})
  const methods={}
  for(const key of ['next','prev','setActiveItem','reset','zoomIn','zoomOut','rotate'])methods[key]=(...args)=>viewer.value?.[key](...args)
  const keys=controls.split(' ').map(x=>x.split(':')[0])
  return {...methods,showPreview,closePreview,reload,draw:()=>{
    const canOpen=!!p.previewSrcList?.length
    return root('image',{ref:holder,style:{width:px(p.width),height:px(p.height)},class:{preview:canOpen},
      role:canOpen?'button':undefined,tabindex:canOpen?0:undefined,'aria-label':p.alt||'图片预览',
      onClick:()=>showPreview(),onKeydown:e=>{if(canOpen&&e.target===holder.value&&['Enter',' '].includes(e.key)){e.preventDefault();showPreview()}}},[
      ready.value&&p.src&&status.value!=='error'&&h('img',{key:attempt.value,crossorigin:p.crossorigin,src:p.src,alt:p.alt||'',loading:p.loading||(p.lazy?'lazy':'eager'),style:{objectFit:p.fit},
        onLoad:e=>{status.value='loaded';emit('load',e)},onError:e=>{status.value='error';emit('error',e)}}),
      !p.src||status.value==='error'?s.error?.({reload})||glyph('media',24):status.value==='loading'&&s.placeholder?.(),
      visible.value&&h(MuImageViewer,{...Object.fromEntries(keys.map(k=>[k,p[k]])),ref:viewer,urlList:p.previewSrcList,initialIndex:start.value,teleported:p.previewTeleported,
        onClose:closePreview,onSwitch:i=>emit('switch',i),onRotate:d=>emit('rotate',d),onZoom:z=>emit('zoom',z)},
        {toolbar:s.toolbar,viewer:s.viewer,progress:s.progress,'viewer-error':s['viewer-error']})],'span')
  }}
})
