import {MuSelect} from './selection.js'
import {h,ref,watch,nextTick,onBeforeUnmount} from 'vue'
import {mu,marker,nodes,px,btn,glyph} from './base.js'

export const MuSkeletonItem=mu('SkeletonItem','variant=text width:u height:u radius:u','default','','',({p,root,s})=>()=>root('skeleton-item',{
  class:p.variant,style:{width:px(p.width),height:px(p.height),borderRadius:px(p.radius)},'aria-hidden':true
},s.default?.()||(p.variant==='image'?[glyph('media',26)]:null),'span'))
export const MuSkeleton=mu('Skeleton','loading:b=true rows:n=3 count:n=1 animated:b=true throttle:v=0','default template','visible-change','',({p,s,root,emit})=>{
  const shown=ref(!!p.throttle?.initVal)
  let timer
  function update(){
    clearTimeout(timer)
    const pending=p.loading
    const wait=typeof p.throttle==='object'?(pending?p.throttle?.leading:p.throttle?.trailing):(pending?p.throttle:0)
    const apply=()=>{if(shown.value!==pending){shown.value=pending;emit('visible-change',pending)}}
    if(wait>0)timer=setTimeout(apply,wait)
    else apply()
  }
  watch(()=>[p.loading,p.throttle],update,{immediate:true,deep:true})
  onBeforeUnmount(()=>clearTimeout(timer))
  return ()=>shown.value?root('skeleton',{'aria-busy':true,class:{animated:p.animated}},Array.from({length:p.count},(_,index)=>h('div',{key:index},
    s.template?.({index})||Array.from({length:p.rows},(_,i)=>h(MuSkeletonItem,{key:i,width:i===0?'38%':i===p.rows-1?'68%':'100%'}))))):s.default?.({loading:p.loading})
})

export const MuDescriptionsItem=marker('DescriptionsItem','label span:n=1 rowspan:n=1 width:u minWidth:u labelWidth:u align labelAlign className labelClassName','default label')
export const MuDescriptions=mu('Descriptions','title extra column:n=3 border:b direction=horizontal size labelWidth:u labelAlign align','default title extra','','',({p,s,size,root})=>()=>{
  const cols=Math.max(1,Math.floor(p.column))
  return root('descriptions',{'data-size':size(),class:[p.direction,{border:p.border}]},[
    (s.title||p.title||p.extra||s.extra)&&h('header',[h('strong',s.title?.()||p.title),s.extra?.()||p.extra]),
    h('dl',{style:{'--cols':cols}},nodes(s.default?.()).filter(c=>c.kind==='MuDescriptionsItem').map((item,index)=>{
      const scope={index,label:item.label}
      return h('div',{style:{'--span':Math.max(1,Math.min(+item.span||1,cols)),'--rows':Math.max(1,+item.rowspan||1)}},[
        h('dt',{class:item.labelClassName,style:{width:px(item.labelWidth??p.labelWidth),textAlign:item.labelAlign||p.labelAlign}},item.slots.label?.(scope)||item.label),
        h('dd',{class:item.className,style:{width:px(item.width),minWidth:px(item.minWidth),textAlign:item.align||p.align}},item.slots.default?.(scope))
      ])
    }))
  ])
})

const stamp=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const dateOf=value=>{
  const d=typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)?new Date(value+'T00:00:00'):new Date(value??Date.now())
  return isNaN(d)?new Date():d
}
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)
export const MuCalendar=mu('Calendar','modelValue:v firstDayOfWeek:n=1 disabledDate:f range:a controllerType=button formatter:f showAdjacent:b=true',
  'header date-cell','change panel-change','selectDate(action) pickDay(date) getSelectedDay() calculateValidatedDateRange(start,end)',({p,s,root,bind,emit,cfg,t})=>{
  const selected=ref(dateOf(p.modelValue)),month=ref(selected.value),cursor=ref(selected.value),el=ref()
  const startDay=()=>((p.firstDayOfWeek%7)+7)%7
  function calculateValidatedDateRange(from,to){
    const start=dateOf(from),end=dateOf(to)
    if(start>end||end>new Date(start.getFullYear(),start.getMonth()+2,0))return []
    return [addDays(start,-((start.getDay()-startDay()+7)%7)),addDays(end,(startDay()+6-end.getDay()+7)%7)]
  }
  const range=()=>p.range?.length===2?calculateValidatedDateRange(...p.range):[]
  function disabled(d,limited=!!range().length){
    return !!p.disabledDate?.(d)||limited&&(stamp(d)<stamp(dateOf(p.range[0]))||stamp(d)>stamp(dateOf(p.range[1])))
  }
  watch(()=>p.modelValue,v=>{selected.value=dateOf(v);month.value=cursor.value=selected.value})
  function setMonth(d){
    const changed=d.getMonth()!==month.value.getMonth()||d.getFullYear()!==month.value.getFullYear()
    month.value=cursor.value=d
    if(changed)emit('panel-change',new Date(d))
  }
  function pickDay(value){
    const d=dateOf(value)
    if(disabled(d))return
    selected.value=d;setMonth(d);bind(new Date(d))
  }
  function selectDate(action){
    if(action==='today'){pickDay(new Date());return}
    const delta={'prev-year':-12,'prev-month':-1,'next-month':1,'next-year':12}[action]
    if(delta&&!range().length)setMonth(new Date(month.value.getFullYear(),month.value.getMonth()+delta,1))
  }
  function navigate(e,date){
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
    if(!step)return
    e.preventDefault()
    let d=addDays(date,step)
    for(let i=0;i<42&&disabled(d);i++)d=addDays(d,step)
    if(disabled(d))return
    cursor.value=d
    if(!range().length)setMonth(d)
    nextTick(()=>el.value?.querySelector('[aria-label="'+stamp(d)+'"]')?.focus({preventScroll:true}))
  }
  return {pickDay,selectDate,getSelectedDay:()=>new Date(selected.value),calculateValidatedDateRange,draw:()=>{
    const [from,to]=range(),base=from?dateOf(p.range[0]):month.value,year=base.getFullYear(),m=base.getMonth()
    const day=startDay(),start=(new Date(year,m,1).getDay()+7-day)%7
    const english=cfg.locale?.name==='en-US'
    const weeks=english?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:[...'日一二三四五六']
    const today=stamp(new Date()),title=from?p.range.map(d=>stamp(dateOf(d))).join(' – '):base.toLocaleString(cfg.locale?.name||'zh-CN',{year:'numeric',month:'long'})
    const dates=Array.from({length:from?Math.round((to-from)/86400000)+1:42},(_,i)=>from?addDays(from,i):new Date(year,m,i+1-start))
    const cells=dates.map((date,i)=>{
      const key=stamp(date),current=!!from||date.getMonth()===m
      const data={date,day:key,isSelected:key===stamp(selected.value),isToday:key===today,disabled:disabled(date,!!from),type:current?'current-month':i<start?'prev-month':'next-month'}
      return {date,data,key,current}
    })
    const available=cells.filter(o=>!o.data.disabled&&(o.current||p.showAdjacent))
    const active=available.find(o=>o.key===stamp(cursor.value))||available.find(o=>o.current)||available[0]
    const select=(type,current,items,change)=>h(MuSelect,{modelValue:current,size:'small',onChange:change,
      options:items.map(n=>({value:n,label:p.formatter?.(n,type)??(english?String(n):n+(type==='year'?'年':'月'))}))})
    const header=from?[h('strong',title)]:p.controllerType==='select'?[
      select('year',year,Array.from({length:41},(_,i)=>year-20+i),n=>setMonth(new Date(n,m,1))),
      select('month',m+1,Array.from({length:12},(_,i)=>i+1),n=>setMonth(new Date(year,n-1,1))),
      btn(t('today'),()=>selectDate('today'))
    ]:[h('strong',title),btn(glyph('chevron-left'),()=>selectDate('prev-month'),{'aria-label':english?'Previous month':'上个月'}),
      btn(t('today'),()=>selectDate('today')),btn(glyph('chevron-right'),()=>selectDate('next-month'),{'aria-label':english?'Next month':'下个月'})]
    return root('month',{ref:el},[
      h('header',s.header?.({date:title,selectDate,pickDay,selectedDay:selected.value})||header),
      h('div',[...weeks.map((_,i)=>h('small',weeks[(day+i)%7])),...cells.map(({date,data,key,current})=>
        !current&&!p.showAdjacent?h('span',{key}):btn(s['date-cell']?.({date,data})||String(date.getDate()),()=>pickDay(date),{
          key,disabled:data.disabled,tabindex:key===active?.key?0:-1,onKeydown:e=>navigate(e,date),
          'aria-label':key,'aria-pressed':data.isSelected,'aria-current':data.isToday?'date':null,class:{muted:!current}}))])
    ])
  }}
})
