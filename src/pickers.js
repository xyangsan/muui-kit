import {h,ref,watch} from 'vue'
import {MuSelect} from './selection.js'
import {mu,btn,glyph,array,outside} from './base.js'

const two=n=>String(n).padStart(2,'0')
const tokens=/YYYY|MM|DD|HH|mm|ss/g
function format(date,fmt){
  if(!date)return ''
  if(!fmt)return date
  if(fmt==='x')return date.getTime()
  const values={YYYY:date.getFullYear(),MM:date.getMonth()+1,DD:date.getDate(),HH:date.getHours(),mm:date.getMinutes(),ss:date.getSeconds()}
  return fmt.replace(tokens,k=>two(values[k]))
}
function parse(value,fmt){
  if(value==null||value==='')return null
  if(value instanceof Date||typeof value==='number'||fmt==='x'){
    const d=new Date(fmt==='x'?Number(value):value)
    return isNaN(d)?null:d
  }
  const keys=fmt?.match(tokens)||[],nums=String(value).match(/\d+/g)||[]
  const parts={}
  if(fmt){
    let cursor=0
    for(const key of keys){
      const i=fmt.indexOf(key,cursor)
      parts[key]=+String(value).slice(i,i+key.length);cursor=i+key.length
    }
  }else (nums[0]?.length===4?['YYYY','MM','DD','HH','mm','ss']:['HH','mm','ss']).forEach((k,i)=>parts[k]=nums[i])
  const now=new Date()
  const d=new Date(parts.YYYY??now.getFullYear(),(parts.MM??now.getMonth()+1)-1,parts.DD??now.getDate(),parts.HH||0,parts.mm||0,parts.ss||0)
  return isNaN(d)?null:d
}
function picker(name,kind,panel=false){
  return mu(name,'modelValue:v type='+kind+' format valueFormat isRange:b rangeSeparator placeholder startPlaceholder endPlaceholder clearable:b=true disabled:b disabledDate:f disabledHours:f disabledMinutes:f disabledSeconds:f shortcuts:a size',
    'default prefix footer','focus blur change clear visible-change calendar-change panel-change','focus() blur() handleOpen() handleClose() clear()',({p,s,emit,root,bind,blur,cfg,t,size})=>{
    const el=ref(),input=ref(),open=ref(panel),draft=ref([]),month=ref(new Date()),index=ref(0)
    const range=()=>p.isRange||p.type.endsWith('range')
    const dates=()=>array(p.modelValue).map(v=>parse(v,p.valueFormat)).filter(Boolean)
    function reset(){
      draft.value=dates()
      month.value=new Date(draft.value[0]||Date.now())
      index.value=0
    }
    reset()
    watch(()=>[p.modelValue,p.valueFormat],reset,{deep:true})
    watch(()=>p.disabled,disabled=>{if(disabled)visible(false)})
    function visible(v){
      if(panel||open.value===v||p.disabled&&v)return
      if(v)reset()
      open.value=v;emit('visible-change',v)
    }
    if(!panel)outside(el,()=>visible(false))
    function blocked(d){
      if(!d||p.disabled||p.disabledDate?.(d))return true
      const hour=d.getHours(),minute=d.getMinutes()
      return !!(p.disabledHours?.()?.includes(hour)||p.disabledMinutes?.(hour)?.includes(minute)||p.disabledSeconds?.(hour,minute)?.includes(d.getSeconds()))
    }
    function commit(){
      if(draft.value.some(blocked))return
      const values=draft.value.filter(Boolean).sort((a,b)=>a-b).map(d=>format(d,p.valueFormat))
      if(range()&&values.length<2)return
      bind(range()?values:values[0]);visible(false)
    }
    function choose(d,instant){
      const arr=draft.value.slice()
      if(range()&&index.value===0&&instant)arr.length=0
      arr[index.value]=d;draft.value=arr;emit('calendar-change',arr)
      if(range()&&index.value===0&&instant){index.value=1;return}
      if(instant)commit()
    }
    function move(delta){
      const d=month.value
      month.value=new Date(d.getFullYear(),d.getMonth()+delta,1)
      emit('panel-change',month.value)
    }
    const clear=()=>{draft.value=[];bind(range()?[]:null);emit('clear')}
    return {clear,focus:()=>input.value?.focus(),blur:()=>input.value?.blur(),handleOpen:()=>visible(true),handleClose:()=>visible(false),draw:()=>{
      const date=p.type.includes('date'),time=p.type.includes('time'),locale=cfg.locale?.name||'zh-CN'
      const fmt=p.format||(date?'YYYY-MM-DD'+(time?' ':''):'')+(time?'HH:mm:ss':'')
      const d=month.value,y=d.getFullYear(),m=d.getMonth(),current=draft.value[index.value]||new Date(y,m,d.getDate())
      const selected=dates(),calendar=()=>h('div',{class:'muui-calendar'},[
        h('header',[btn(glyph('chevron-left'),()=>move(-1)),d.toLocaleDateString(locale,{year:'numeric',month:'long'}),btn(glyph('chevron-right'),()=>move(1))]),
        h('section',[...Array.from({length:7},(_,i)=>h('small',new Date(2023,0,i+1).toLocaleDateString(locale,{weekday:'short'}))),
        ...Array.from({length:42},(_,i)=>{
          const day=new Date(y,m,i+1-new Date(y,m,1).getDay(),current.getHours(),current.getMinutes(),current.getSeconds())
          return btn(s.default?.({date:day})||String(day.getDate()),()=>{choose(day,!time);month.value=day},{disabled:p.disabled||p.disabledDate?.(day),
            class:{muted:day.getMonth()!==m,between:range()&&day>draft.value[0]&&day<draft.value[1]},'aria-pressed':draft.value.some(x=>x?.toDateString()===day.toDateString())})
        })])])
      const clock=()=>h('div',{class:'muui-clock'},['Hours','Minutes','Seconds'].slice(0,fmt.includes('ss')?3:2).map((key,k)=>{
        const disabled=p['disabled'+key]?.(...[current.getHours(),current.getMinutes()].slice(0,k))||[]
        return h('div',{onKeydown:e=>{
          if(!['ArrowUp','ArrowDown'].includes(e.key))return
          e.preventDefault()
          const available=[...e.currentTarget.querySelectorAll('button:not(:disabled)')]
          const pos=available.indexOf(e.target)
          const next=available[(pos+(e.key==='ArrowUp'?-1:1)+available.length)%available.length]
          next?.focus();next?.click()
        }},Array.from({length:k?60:24},(_,i)=>btn(two(i),()=>{
          const next=new Date(current);next['set'+key](i);choose(next,false)
        },{'aria-pressed':current['get'+key]()===i,disabled:p.disabled||disabled.includes(i),onVnodeMounted:v=>{
          if(current['get'+key]()===i)v.el.parentElement.scrollTop=Math.max(0,v.el.offsetTop-64)
        }})))
      }))
      return root('anchor',{ref:el,'data-size':size()},[
        !panel&&h('div',{class:['muui-field',{focused:open.value,disabled:p.disabled}],onClick:()=>visible(true)},[
          s.prefix?.()||glyph(date?'calendar':'clock'),...Array.from({length:range()?2:1},(_,i)=>[
            i>0&&h('small',p.rangeSeparator||'–'),h('input',{ref:i?undefined:input,readonly:true,disabled:p.disabled,placeholder:(i?p.endPlaceholder:p.startPlaceholder)||p.placeholder||t('select'),
              value:format(selected[i],fmt),onFocus:e=>emit('focus',e),onBlur:blur,onClick:()=>{visible(true);index.value=i},onKeydown:e=>{if(e.key==='Enter'||e.key==='ArrowDown')visible(true)}})]),
          p.clearable&&selected.length&&!p.disabled?btn(glyph('x',13),e=>{e.stopPropagation();clear()},{class:'muui-clear','aria-label':t('clear')}):null]),
        open.value&&h('div',{class:panel?'muui-inline':'muui-panel fit',style:{zIndex:cfg.zIndex}},[
          p.shortcuts?.map(item=>btn(item.text,()=>{
            const values=array(typeof item.value==='function'?item.value():item.value).map(v=>parse(v,p.valueFormat))
            if(!values.length||values.some(blocked))return
            draft.value=values;commit()
          },{disabled:p.disabled})),
          range()&&h('header',[0,1].map(i=>btn(format(draft.value[i],fmt)||[p.startPlaceholder||'起始',p.endPlaceholder||'结束'][i],()=>index.value=i,{'aria-pressed':index.value===i}))),
          h('div',{class:'muui-dates'},[date&&calendar(),time&&clock()]),
          h('footer',s.footer?.()||[date&&btn(t('today'),()=>choose(new Date(),!time),{disabled:p.disabled||p.disabledDate?.(new Date())}),
            time&&btn(t('confirm'),()=>{if(!draft.value[index.value])choose(current,false);if(range()&&draft.value.filter(Boolean).length<2)index.value=1-index.value;else commit()},{disabled:blocked(current)})])])])
    }}
  })
}
export const MuTimePicker=picker('TimePicker','time'),MuDatePicker=picker('DatePicker','date'),MuDateTimePicker=picker('DateTimePicker','datetime'),MuDatePickerPanel=picker('DatePickerPanel','date',true)
export const MuTimeSelect=mu('TimeSelect','modelValue:v start=09:00 end=18:00 step=00:30 minTime maxTime disabled:b placeholder clearable:b size',
  'prefix empty','change clear focus blur visible-change','focus() blur() clear() toggle(visible)',({p,attrs,s,emit})=>{
    const select=ref()
    const minutes=str=>{const [hh,mm]=str.split(':').map(Number);return hh*60+mm}
    return {
      focus:()=>select.value?.focus(),blur:()=>select.value?.blur(),
      clear:()=>select.value?.clear(),toggle:v=>select.value?.toggle(v),
      draw(){
        const options=[],step=Math.max(1,minutes(p.step)),end=Math.min(1439,minutes(p.end))
        for(let i=Math.max(0,minutes(p.start));i<=end;i+=step){
          const value=two(Math.floor(i/60))+':'+two(i%60)
          options.push({value,disabled:!!((p.minTime&&value<p.minTime)||(p.maxTime&&value>p.maxTime))})
        }
        // MuSelect handles form validation. Forward the public events only once.
        return h(MuSelect,{...attrs,ref:select,options,modelValue:p.modelValue,size:p.size,
          disabled:p.disabled,placeholder:p.placeholder,clearable:p.clearable,
          'onUpdate:modelValue':v=>emit('update:modelValue',v??''),onChange:v=>emit('change',v??''),
          onFocus:e=>emit('focus',e),onBlur:e=>emit('blur',e),onClear:()=>emit('clear'),
          onVisibleChange:v=>emit('visible-change',v)
        },{prefix:s.prefix,empty:s.empty})
      }
    }
  })
const tones=['#ff4500','#ff8c00','#ffce00','#90ee90','#00ced1','#2196f3','#c71585','#ff450080','#ff8c0080','#ffd70080','#90ee9080','#00ced180','#2196f380','#c7158580']
const clamp=(v,max=1)=>Math.min(max,Math.max(0,v))
const hex=n=>Math.round(n).toString(16).padStart(2,'0')
function colors(name,panel){
  return mu(name,'modelValue:s disabled:b showAlpha:b predefine:a clearable:b=true','footer','change active-change clear visible-change','show() hide() clear()',({p,s,bind,root,emit,t,attrs})=>{
    const el=ref(),open=ref(panel),hue=ref(217),sat=ref(0),light=ref(1),alpha=ref(1)
    function rgb(){
      return [5,3,1].map(n=>{
        const k=(n+hue.value/60)%6
        return Math.round(255*light.value*(1-sat.value*clamp(Math.min(k,4-k))))
      })
    }
    function load(channels){
      const [r,g,b]=channels,max=Math.max(...channels),delta=max-Math.min(...channels)
      light.value=max/255
      sat.value=max?delta/max:0
      if(delta)hue.value=((max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta)*60+360)%360
    }
    function reset(v){
      let code=String(v||'').replace(/^#/,'')
      if(code.length===3||code.length===4)code=Array.from(code,x=>x+x).join('')
      if(!/^[a-f0-9]{6}([a-f0-9]{2})?$/i.test(code))code='3a83f7'
      const channels=code.match(/../g).map(x=>parseInt(x,16))
      load(channels.slice(0,3));alpha.value=(channels[3]??255)/255
    }
    const value=()=>'#'+rgb().map(hex).join('')+(p.showAlpha?hex(alpha.value*255):'')
    watch(()=>p.modelValue,v=>{if(v!==value())reset(v)},{immediate:true})
    const hide=()=>{if(!panel&&open.value){open.value=false;emit('visible-change',false)}}
    const show=()=>{if(!p.disabled&&!open.value){reset(p.modelValue);open.value=true;emit('visible-change',true)}}
    const clear=()=>{if(!p.disabled){bind('');emit('clear');hide()}}
    if(!panel)outside(el,hide)
    const update=()=>{emit('active-change',value());if(panel)bind(value())}
    function move(e){
      if(p.disabled)return
      const rect=e.currentTarget.getBoundingClientRect()
      sat.value=clamp((e.clientX-rect.left)/rect.width)
      light.value=1-clamp((e.clientY-rect.top)/rect.height)
      update()
    }
    async function sample(){
      try {const {sRGBHex}=await new window.EyeDropper().open();reset(sRGBHex);update()}catch{}
    }
    return {show,hide,clear,draw:()=>root('palette',{ref:el},[
      !panel&&btn([h('i',{class:'muui-swatch',style:{background:p.modelValue}}),p.modelValue||t('select'),glyph('chevron-down',15,{rotate:open.value?180:0})],()=>open.value?hide():show(),{class:'muui-button',disabled:p.disabled,'aria-label':attrs['aria-label'],'aria-expanded':open.value}),
      open.value&&h('div',{class:panel?'muui-inline':'muui-panel fit'},[
        h('div',{class:'muui-spectrum',style:{backgroundColor:'hsl('+hue.value+' 100% 50%)'},tabindex:p.disabled?-1:0,'aria-label':'左右调整饱和度，上下调整亮度',
          onPointerdown:e=>{if(!p.disabled){e.currentTarget.setPointerCapture(e.pointerId);move(e)}},
          onPointermove:e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)},
          onKeydown:e=>{if(!p.disabled&&e.key.startsWith('Arrow')){
            e.preventDefault()
            sat.value=clamp(sat.value+(e.key==='ArrowRight'?.01:e.key==='ArrowLeft'?-.01:0))
            light.value=clamp(light.value+(e.key==='ArrowUp'?.01:e.key==='ArrowDown'?-.01:0));update()
          }}},[h('i',{style:{left:sat.value*100+'%',top:(1-light.value)*100+'%',background:value()}})]),
        h('div',{class:'muui-spectrum-tools'},[
          typeof window!=='undefined'&&window.EyeDropper&&btn(glyph('drop',18),sample,{'aria-label':'吸取屏幕颜色',disabled:p.disabled}),
          h('i',{class:'muui-current-color',style:{backgroundColor:value()}}),
          h('div',[[hue,360,'色相'],...(p.showAlpha?[[alpha,1,'透明度']]:[])].map(([v,max,label])=>
            h('input',{type:'range',class:max===1?'opacity':'hue',min:0,max,step:max===1?.01:1,value:v.value,disabled:p.disabled,'aria-label':label,
              style:{'--opaque':'#'+rgb().map(hex).join('')},onInput:e=>{v.value=+e.target.value;update()}})))]),
        h('div',{class:'muui-rgb'},rgb().map((n,i)=>h('label',[h('input',{type:'number',value:n,min:0,max:255,disabled:p.disabled,onChange:e=>{
          const next=rgb();next[i]=clamp(Math.round(+e.target.value),255);e.target.value=next[i];load(next);update()
        }}),'RGB'[i]]))),
        h('div',{class:'muui-presets'},(p.predefine??tones).map(v=>btn(h('i',{style:{background:v}}),()=>{reset(v);update()},{'aria-label':v,'aria-pressed':value()===v.toLowerCase(),disabled:p.disabled}))),
        h('footer',s.footer?.({value:value(),clear})||[h('code',value()),p.clearable&&btn(t('clear'),clear,{disabled:p.disabled}),!panel&&btn(t('confirm'),()=>{bind(value());hide()},{disabled:p.disabled})])])])}
  })
}
export const MuColorPicker=colors('ColorPicker',false),MuColorPickerPanel=colors('ColorPickerPanel',true)
