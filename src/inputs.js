import {h,ref,provide,inject,nextTick,watch} from 'vue'
import {mu,px,glyph,btn,array,toggle,field} from './base.js'
import {MuTag} from './basic.js'

const common='modelValue:v disabled:b size placeholder readonly:b clearable:b '
const inputEvents='input change clear focus blur '
const actions='focus() blur() select() clear()'
export const MuInput=mu('Input',common+'type=text radius:u maxlength:n minlength:n autosize:v resize=vertical rows:n=3 showWordLimit:b showPassword:b prefixIcon suffixIcon formatter:f parser:f',
  'prefix suffix prepend append',inputEvents+'keydown',actions,({p,s,emit,bind,blur,size,attrs,t})=>{
  const el=ref(),visible=ref(false),item=inject(field,null)
  const focus=()=>el.value?.focus(),clear=()=>{bind('');emit('input','');emit('clear');focus()}
  const resize=()=>{
    if(!el.value||!(p.autosize||p.autosize==='')||p.type!=='textarea')return
    const node=el.value
    node.style.height='auto'
    const css=getComputedStyle(node),pad=parseFloat(css.paddingTop)+parseFloat(css.paddingBottom)
    node.style.height=Math.min(Math.max(node.scrollHeight,(p.autosize.minRows||1)*22+pad),(p.autosize.maxRows||100)*22+pad)+'px'
  }
  watch(()=>[p.modelValue,p.autosize,p.maxlength,p.showWordLimit,p.type],()=>nextTick(resize),{immediate:true})
  return {focus,blur:()=>el.value?.blur(),select:()=>el.value?.select(),clear,draw:()=>{
    const value=p.modelValue??'',multi=p.type==='textarea'
    return h('div',{class:['muui muui-field',attrs.class,{disabled:p.disabled,multi,counted:multi&&p.showWordLimit&&p.maxlength}],style:[{borderRadius:px(p.radius)},attrs.style],'data-size':size()},[
      s.prepend?.(),s.prefix?.()||(p.prefixIcon&&glyph(p.prefixIcon)),
      h(multi?'textarea':'input',{...attrs,style:multi?{resize:p.resize}:null,class:null,ref:el,...(multi?{rows:p.rows}:{type:visible.value?'text':p.type}),
        value:p.formatter?p.formatter(value):value,disabled:p.disabled,readonly:p.readonly,placeholder:p.placeholder,maxlength:p.maxlength,minlength:p.minlength,
        'aria-label':attrs['aria-label']||item?.label,onFocus:e=>emit('focus',e),onBlur:blur,onKeydown:e=>emit('keydown',e),
        onCompositionstart:e=>e.target.composing=true,onCompositionend:e=>{e.target.composing=false;e.target.dispatchEvent(new Event('input'))},
        onInput:e=>{if(!e.target.composing)bind(p.parser?p.parser(e.target.value):e.target.value,'input')},onChange:e=>emit('change',p.parser?p.parser(e.target.value):e.target.value)}),
      p.showWordLimit&&p.maxlength&&h('small',String(value).length+'/'+p.maxlength),
      p.clearable&&!p.readonly&&!p.disabled&&value!==''&&btn(glyph('x'),clear,{class:'muui-clear','aria-label':t('clear'),onMousedown:e=>e.preventDefault()}),
      p.showPassword&&btn(glyph('eye'),()=>visible.value=!visible.value,{'aria-label':'显示密码'}),
      s.suffix?.()||(p.suffixIcon&&glyph(p.suffixIcon)),s.append?.()])
  }}
})
export const MuInputNumber=mu('InputNumber',common+'min:n max:n step:n=1 precision:n stepStrictly:b controls:b=true controlsPosition=right',
  'prefix suffix increase-icon decrease-icon',inputEvents,'focus() blur() increase() decrease()',({p,s,emit,bind,blur,root,size,attrs})=>{
  const el=ref()
  function commit(n){
    const step=Math.abs(p.step)||1
    if(n===''||!Number.isFinite(+n))return bind(null)
    if(p.stepStrictly)n=Math.round(n/step)*step
    n=Math.max(p.min??-Infinity,Math.min(p.max??Infinity,Number((+n).toFixed(Math.min(18,Math.max(0,p.precision??12))))))
    bind(n);emit('input',n)
    if(el.value)el.value.value=display(n)
  }
  const display=n=>n==null?'':p.precision==null?n:Number(n).toFixed(Math.max(0,Math.min(18,p.precision)))
  const move=d=>{if(!p.disabled&&!p.readonly)commit((+p.modelValue||0)+d*p.step)}
  const side=()=>p.controlsPosition!=='right'
  const control=d=>btn(s[d>0?'increase-icon':'decrease-icon']?.()||glyph(side()?d>0?'plus':'minus':d>0?'chevron-up':'chevron-down',14),()=>move(d),{
    'aria-label':d>0?'增加':'减少',disabled:p.disabled||p.readonly||(d>0?p.modelValue>=p.max:p.modelValue<=p.min)})
  return {focus:()=>el.value?.focus(),blur:()=>el.value?.blur(),increase:()=>move(1),decrease:()=>move(-1),draw:()=>root('field',{'data-size':size(),class:'muui-number'},[
    p.controls&&side()&&control(-1),s.prefix?.(),h('input',{ref:el,value:display(p.modelValue),inputmode:'decimal',role:'spinbutton','aria-label':attrs['aria-label'],'aria-valuenow':p.modelValue,'aria-valuemin':p.min,'aria-valuemax':p.max,placeholder:p.placeholder,disabled:p.disabled,readonly:p.readonly,
      onFocus:e=>emit('focus',e),onBlur:blur,onChange:e=>commit(e.target.value),onKeydown:e=>{if(!p.readonly&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(e.key==='ArrowUp'?1:-1)}}}),s.suffix?.(),
    p.controls&&(side()?control(1):h('div',[control(1),control(-1)]))])}
})
export const MuInputTag=mu('InputTag',common+'max:n draggable:b','tag prefix suffix',inputEvents+'add-tag remove-tag','focus() blur() clear()',({p,s,bind,emit,blur,root,t,size})=>{
  const el=ref(),drag=ref()
  const remove=i=>{emit('remove-tag',p.modelValue[i]);bind(p.modelValue.filter((_,j)=>i!==j))}
  const clear=()=>{bind([]);emit('clear')}
  return {focus:()=>el.value?.focus(),blur:()=>el.value?.blur(),clear,draw:()=>root('field',{class:'wrap','data-size':size()},[
    s.prefix?.(),...array(p.modelValue).map((v,i)=>h('span',{draggable:p.draggable&&!p.disabled,onDragstart:()=>drag.value=i,onDragover:e=>e.preventDefault(),onDrop:()=>{
      if(drag.value==null)return
      const a=p.modelValue.slice();a.splice(i,0,a.splice(drag.value,1)[0]);bind(a);drag.value=null
    }},[h(MuTag,{closable:!p.disabled&&!p.readonly,onClose:()=>remove(i)},()=>s.tag?.({value:v,index:i})||v)])),
    h('input',{ref:el,placeholder:p.placeholder,disabled:p.disabled,readonly:p.readonly,onBlur:blur,onFocus:e=>emit('focus',e),onInput:e=>emit('input',e.target.value),
      onKeydown:e=>{if(e.key==='Enter'&&!e.isComposing&&!p.readonly){e.preventDefault();const v=e.target.value.trim(),items=array(p.modelValue)
        if(v&&!items.includes(v)&&(!p.max||items.length<p.max)){bind([...items,v]);emit('add-tag',v);e.target.value=''}}}}),
    p.clearable&&p.modelValue?.length&&!p.disabled&&!p.readonly?btn(glyph('x',13),clear,{class:'muui-clear','aria-label':t('clear')}):null,s.suffix?.()])}
})
export const MuInputOtp=mu('InputOtp','modelValue:s length:n=6 disabled:b mask:b','separator','change finish focus blur','focus() clear()',({p,s,bind,root,emit,blur})=>{
  const el=ref()
  return {focus:()=>el.value?.focus(),clear:()=>bind(''),draw:()=>root('otp',{},[
    ...Array.from({length:p.length},(_,i)=>[i>0&&s.separator?.({index:i}),h('span',{class:{current:i===(p.modelValue||'').length}},p.modelValue?.[i]?(p.mask?'•':p.modelValue[i]):'')]),
    h('input',{ref:el,inputmode:'numeric',autocomplete:'one-time-code',value:p.modelValue,disabled:p.disabled,maxlength:p.length,onBlur:blur,onFocus:e=>emit('focus',e),
      onInput:e=>{const v=e.target.value=e.target.value.replace(/\D/g,'');bind(v);if(v.length===p.length)emit('finish',v)}})])}
})
const group=Symbol('options')
function choices(kind){
  return mu(kind+'Group','modelValue:v disabled:b size min:n max:n','default','change','',ctx=>{
    provide(group,{...ctx,kind})
    return ()=>ctx.root('choices',{role:kind==='Radio'?'radiogroup':'group'},ctx.s.default?.())
  })
}
function choice(kind,button=false){
  const many=kind==='Checkbox'
  return mu(kind+(button?'Button':''),'modelValue:v value:v label:v disabled:b indeterminate:b size','default','change','',({p,s,root,size,bind,emit})=>{
    const parent=inject(group,null)
    return ()=>{
      const value=p.value??p.label,owner=parent?.kind===kind?parent:null,current=owner?owner.p.modelValue:p.modelValue
      const checked=many?Array.isArray(current)?current.includes(value):!!current:current===value
      const disabled=p.disabled||owner?.p.disabled||many&&owner&&(checked?current?.length<=owner.p.min:current?.length>=owner.p.max)
      return root('choice',{'data-size':p.size||owner?.p.size||size(),class:{button,checked,disabled}},[
        h('input',{type:many?'checkbox':'radio',disabled,checked,indeterminate:p.indeterminate,onChange:()=>{
          const next=many?(owner||Array.isArray(current)?toggle(array(current),value):!checked):value
          if(owner){owner.bind(next);emit('change',next)}else bind(next)
        }}),s.default?.()||p.label||String(value??'')],'label')
    }
  })
}
export const MuCheckboxGroup=choices('Checkbox'),MuRadioGroup=choices('Radio')
export const MuCheckbox=choice('Checkbox'),MuCheckboxButton=choice('Checkbox',true),MuRadio=choice('Radio'),MuRadioButton=choice('Radio',true)
export const MuSwitch=mu('Switch','modelValue:v disabled:b loading:b inlinePrompt:b width:u activeText inactiveText activeValue:v inactiveValue:v beforeChange:f',
  'active-action inactive-action active inactive','change input change-error','focus() blur() toggle()',({p,s,bind,root,emit,attrs})=>{
  const el=ref(),busy=ref(false)
  async function change(){
    if(p.disabled||busy.value||p.loading)return
    const next=p.modelValue===(p.activeValue??true)?p.inactiveValue??false:p.activeValue??true
    try{busy.value=true;if(!p.beforeChange||await p.beforeChange()){bind(next);emit('input',next)}}catch(error){emit('change-error',error)}finally{busy.value=false}
  }
  return {focus:()=>el.value?.focus(),blur:()=>el.value?.blur(),toggle:change,draw:()=>{
    const active=p.modelValue===(p.activeValue??true),key=active?'active':'inactive',text=active?p.activeText:p.inactiveText
    return root('switch',{ref:el,type:'button',role:'switch','aria-checked':active,'aria-label':attrs['aria-label']||text,disabled:p.disabled||p.loading||busy.value,onClick:change},[
      h('span',{style:{width:px(p.width)}},[h('i',p.loading||busy.value?[glyph('loader',12,{spin:true})]:s[key+'-action']?.()),p.inlinePrompt&&text]),
      !p.inlinePrompt&&(s[key]?.()||text)],'button')
  }}
})
export const MuSlider=mu('Slider','modelValue:v min:n=0 max:n=100 step:n=1 range:b disabled:b showStops:b formatTooltip:f showValue:b=true',
  'output','input change focus blur','focus(index) blur()',({p,s,root,bind,emit,blur,attrs})=>{
    const track=ref()
    const inputs=()=>track.value?.querySelectorAll('input')
    const values=()=>p.range&&Array.isArray(p.modelValue)?p.modelValue:p.range?[p.min,p.max]:[p.modelValue??p.min]
    function change(e,i,event){
      const n=e.target.valueAsNumber,v=values()
      const next=p.range?i?[v[0],Math.max(n,v[0])]:[Math.min(n,v[1]),v[1]]:n
      e.target.value=p.range?next[i]:next
      if(event==='input')bind(next,'input')
      else emit('change',next)
    }
    const percent=v=>Math.min(100,Math.max(0,100*(v-p.min)/Math.max(.0001,p.max-p.min)))+'%'
    return {focus:(i=0)=>inputs()?.[i]?.focus(),blur:()=>inputs()?.forEach(node=>node.blur()),draw:()=>{
      const v=values(),labels=v.map(n=>p.formatTooltip?.(n)??String(n))
      return root('slider',{ref:track,class:{disabled:p.disabled}},[
        h('div',{class:'muui-track',style:{'--lo':p.range?percent(v[0]):'0%','--hi':percent(v[v.length-1]),
          '--step':p.showStops?percent(p.min+p.step):undefined}},
          v.map((n,i)=>h('input',{type:'range',min:p.min,max:p.max,value:n,step:p.step,disabled:p.disabled,title:labels[i],
            'aria-valuetext':labels[i],'aria-label':p.range?[attrs['aria-label'],i?'最大值':'最小值'].filter(Boolean).join(' '):attrs['aria-label']||'数值',style:{zIndex:!i&&n>=p.max?2:1},
            onInput:e=>change(e,i,'input'),onChange:e=>change(e,i,'change'),onFocus:e=>emit('focus',e),onBlur:blur}))),
        p.showValue&&h('output',s.output?.({value:p.modelValue})||labels.join(' – '))])
    }}
  })
export const MuRate=mu('Rate','modelValue:n=0 max:n=5 disabled:b allowHalf:b showScore:b clearable:b texts:a',
  'icon score','change hover','clear() focus()',({p,s,root,bind,emit})=>{
    const el=ref(),hover=ref(null)
    const number=(e,i)=>i+(p.allowHalf&&(e.type==='mousemove'||e.detail!==0)&&e.clientX<e.currentTarget.getBoundingClientRect().left+e.currentTarget.clientWidth/2 ? .5 : 1)
    const clear=()=>{if(!p.disabled)bind(0)}
    return {clear,focus:()=>el.value?.querySelector('button')?.focus(),draw:()=>{
      const value=hover.value??p.modelValue
      return root('rate',{ref:el,onMouseleave:()=>hover.value=null},[
        ...Array.from({length:p.max},(_,i)=>btn(s.icon?.({active:value>i,index:i,value})||'★',e=>{
          const n=number(e,i)
          hover.value=null;bind(p.clearable&&p.modelValue===n?0:n)
        },{disabled:p.disabled,'aria-label':String(i+1),'aria-pressed':p.modelValue>=i+1,
          onMousemove:e=>{if(!p.disabled){const n=number(e,i);if(n!==hover.value){hover.value=n;emit('hover',n)}}},
          style:{'--score':Math.max(0,Math.min(1,value-i))*100+'%'}})),
        (p.showScore||p.texts||s.score)&&h('span',s.score?.({value})||p.texts?.[Math.ceil(value)-1]||String(value))])
    }}
  })
