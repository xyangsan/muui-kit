import {h,ref,provide,inject} from 'vue'
import {mu,px,glyph,btn,state} from './base.js'

const group=Symbol('buttonGroup')
export const MuButtonGroup=mu('ButtonGroup','type size disabled:b','default','','',({p,s,root})=>{
  provide(group,p)
  return ()=>root('group',{role:'group'},s.default?.())
})
export const MuButton=mu('Button','type nativeType=button size disabled:b loading:b plain:b round:b circle:b text:b icon autofocus:b','default icon loading','click','focus() blur()',({p,s,root,emit,size})=>{
  const parent=inject(group,{}),el=ref()
  return {focus:()=>el.value?.focus(),blur:()=>el.value?.blur(),draw:()=>root('button',{ref:el,type:p.nativeType,disabled:p.disabled||parent.disabled||p.loading,autofocus:p.autofocus,
    'data-tone':p.type||parent.type,'data-size':p.size||parent.size||size(),'aria-busy':p.loading,
    class:{plain:p.plain,round:p.round,circle:p.circle,text:p.text},onClick:e=>emit('click',e)},
    [p.loading?s.loading?.()||glyph('loader',16,{spin:true}):s.icon?.()||(p.icon&&glyph(p.icon)),s.default?.()],'button')}
})
export const MuLink=mu('Link','href type=primary underline:b disabled:b target','default icon','click','',({root,s,p,emit})=>()=>root('link',{
  href:p.disabled?undefined:p.href,target:p.target,'aria-disabled':p.disabled,'data-tone':p.type,class:{underline:p.underline},onClick:e=>p.disabled?e.preventDefault():emit('click',e)
},[s.icon?.(),s.default?.()],'a'))
const columns=n=>Math.min(24,Math.max(1,Math.trunc(n)||24))
export const MuRow=mu('Row','gutter:v=0 justify align wrap:b=true tag=div','default','','',({root,p,s})=>()=>{
  const [x,y]=Array.isArray(p.gutter)?p.gutter:[p.gutter,p.gutter]
  return root('row',{style:{'--gap':px(Math.max(0,+x||0)),rowGap:px(Math.max(0,+y||0)),flexWrap:p.wrap?'wrap':'nowrap',justifyContent:p.justify,alignItems:p.align}},s.default?.(),p.tag)
})
export const MuCol=mu('Col','span:n=24 offset:n=0 order:n xs:n sm:n md:n lg:n xl:n tag=div','default','','',({p,s,root})=>()=>root('col',{style:{
  '--span':columns(p.span),...Object.fromEntries(['xs','sm','md','lg','xl'].map(k=>['--'+k,p[k]==null?undefined:columns(p[k])])),
  order:p.order,marginInlineStart:Math.min(23,Math.max(0,Math.trunc(p.offset)||0))/24*100+'%'}},s.default?.(),p.tag))
function area(name,tag,spec){
  return mu(name,spec,'default','','',({p,s,root})=>()=>root(name.toLowerCase(),{style:{width:px(p.width),height:px(p.height),flexDirection:p.direction==='horizontal'?'row':p.direction==='vertical'?'column':undefined}},s.default?.(),tag))
}
export const MuContainer=area('Container','section','direction')
export const MuHeader=area('Header','header','height:u=60')
export const MuAside=area('Aside','aside','width:u=220')
export const MuMain=area('Main','main','')
export const MuFooter=area('Footer','footer','height:u=50')
export const MuCard=mu('Card','header footer shadow=hover bodyStyle:o radius:u collapsible:b collapsed:b',
  'default header footer toggle','update:collapsed collapse-change','toggle(collapsed)',({p,s,root,emit})=>{
    const closed=state(p,emit,false,'collapsed')
    function toggle(v=!closed.value){
      if(!p.collapsible||v===closed.value)return
      closed.value=v;emit('collapse-change',v)
    }
    return {toggle,draw:()=>{
      const hidden=p.collapsible&&closed.value,scope={collapsed:hidden,toggle}
      return root('card',{class:'shadow-'+p.shadow,style:{borderRadius:px(p.radius)}},[
        (s.header||p.header||p.collapsible)&&h('header',[s.header?.(scope)||p.header,
          p.collapsible&&btn(s.toggle?.(scope)||glyph('chevron-down',16,{rotate:hidden?-90:0}),()=>toggle(),{'aria-expanded':!hidden,'aria-label':hidden?'展开':'收起'})]),
        h('div',{style:p.bodyStyle,hidden},s.default?.(scope)),(s.footer||p.footer)&&h('footer',{hidden},s.footer?.(scope)||p.footer)])
    }}
  })
export const MuDivider=mu('Divider','direction=horizontal contentPosition=center borderStyle=solid','default','','',({p,s,root})=>()=>root('divider',{role:'separator','aria-orientation':p.direction,class:[p.direction,p.contentPosition],style:{'--line-style':p.borderStyle}},s.default?.()))
export const MuTag=mu('Tag','type=primary effect=light size round:b closable:b','default','click close','',({p,s,root,emit,size,t})=>()=>root('tag',{
  class:[p.effect,{round:p.round}],'data-tone':p.type,'data-size':size(),onClick:e=>emit('click',e)},[s.default?.(),p.closable&&btn(glyph('x',13),e=>{e.stopPropagation();emit('close',e)},{'aria-label':t('close')})],'span'))
export const MuCheckTag=mu('CheckTag','checked:b type=primary effect=light size round:b disabled:b','default','change update:checked','',({p,s,root,emit,size})=>()=>root('tag',{type:'button',class:['muui-check-tag',p.checked?p.effect:'light',{round:p.round}],'data-size':size(),disabled:p.disabled,'aria-pressed':p.checked,'data-tone':p.checked?p.type:'info',onClick:()=>{emit('change',!p.checked);emit('update:checked',!p.checked)}},s.default?.(),'button'))
export const MuBadge=mu('Badge','value:u max:n=99 isDot:b hidden:b type=danger showZero:b=true','default content','','',({p,s,root})=>()=>root('badge',{},[s.default?.(),!p.hidden&&(p.isDot||p.value||p.showZero)?h('sup',{'data-tone':p.type,class:{dot:p.isDot}},p.isDot?'':s.content?.()||(Number(p.value)>p.max?p.max+'+':p.value)):null],'span'))
export const MuProgress=mu('Progress','percentage:n=0 type=line shimmer:b=true speed:n=2 color:v status strokeWidth:n=8 width:n=126 showText:b=true format:f','default','','',({p,s,root})=>()=>{
  const v=Math.min(100,Math.max(0,p.percentage)),text=s.default?.({percentage:v})??p.format?.(v)??v+'%'
  const color=typeof p.color==='function'?p.color(v):Array.isArray(p.color)?p.color.find(x=>x.percentage>=v)?.color:p.color
  const circle=p.type!=='line',arc=p.type==='dashboard'?75:100
  return root('progress',{role:'progressbar','aria-valuenow':v,'aria-valuemin':0,'aria-valuemax':100,'data-tone':p.status==='exception'?'danger':p.status||'primary',
    class:{'muui-shimmer':p.shimmer,circular:circle},style:{'--progress':color,'--speed':Math.max(.3,p.speed)+'s',width:circle?px(p.width):'100%'}},[
      circle?h('svg',{viewBox:'0 0 120 120'},[false,true].map(filled=>h('circle',{cx:60,cy:60,r:52,pathLength:100,fill:'none',stroke:filled?'var(--progress,var(--tone))':'var(--mu-soft)','stroke-width':p.strokeWidth,'stroke-linecap':'round','stroke-dasharray':(filled?arc*v/100:arc)+' 100',transform:'rotate('+(arc===75?135:-90)+' 60 60)'}))):
      h('div',{style:{height:px(p.strokeWidth)}},[h('i',{style:{width:v+'%'}})]),p.showText&&h('span',text)])
})
export const MuLoading=mu('Loading','modelValue:b text background','default loading','','',({root,p,s,t})=>()=>root('loading',{'aria-busy':p.modelValue},[h('div',{inert:p.modelValue?'':undefined},s.default?.()),p.modelValue&&h('div',{role:'status',style:{background:p.background}},s.loading?.()||[glyph('loader',18,{spin:true}),p.text||t('loading')])]))
