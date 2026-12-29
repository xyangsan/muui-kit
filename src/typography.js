import {h,ref,watch,nextTick,onBeforeUnmount,onUpdated,onMounted} from 'vue'
import {mu,btn,glyph} from './base.js'
import {MuInput} from './inputs.js'

export const MuTypography=mu('Typography',
  'modelValue tag variant=text level:n=1 href target type size strong:b italic:b underline:b delete:b mark:b code:b keyboard:b disabled:b copyable:b editable:b maxlength:n ellipsis:b truncated:b lineClamp:n expandable:b expanded:b',
  'default copy-icon edit-icon expand','copy copy-error edit-start change cancel expand update:expanded','copy() edit() save() cancel() toggle()',({p,s,root,bind,emit,size})=>{
    const body=ref(),editor=ref(),draft=ref(''),editing=ref(false),saved=ref(),copied=ref(false)
    const open=ref(p.expanded),overflow=ref(false)
    let timer,observer
    watch(()=>p.expanded,v=>open.value=v)
    watch(()=>p.modelValue,()=>saved.value=undefined)
    const text=()=>String(saved.value??p.modelValue??body.value?.textContent??'')
    function measure(){
      const el=body.value
      if(el&&!open.value)overflow.value=el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1
    }
    function observe(){
      if(!p.expandable)return
      if(!observer&&typeof ResizeObserver!=='undefined')observer=new ResizeObserver(measure)
      if(last!==body.value){
        observer?.disconnect()
        if(body.value)observer?.observe(body.value)
        last=body.value
      }
      measure()
    }
    let last
    onMounted(observe)
    onUpdated(observe)
    onBeforeUnmount(()=>{clearTimeout(timer);observer?.disconnect()})
    async function copy(){
      if(p.disabled)return
      const value=text()
      try{
        await navigator.clipboard.writeText(value)
        copied.value=true
        clearTimeout(timer)
        timer=setTimeout(()=>copied.value=false,1600)
        emit('copy',value)
      }catch(error){emit('copy-error',error)}
    }
    function edit(){
      if(p.disabled||editing.value)return
      draft.value=text();editing.value=true
      emit('edit-start',draft.value)
      nextTick(()=>editor.value?.focus())
    }
    function save(){
      if(!editing.value||p.disabled)return
      editing.value=false;saved.value=draft.value;bind(draft.value)
    }
    function cancel(){
      if(!editing.value)return
      editing.value=false;emit('cancel')
    }
    function toggle(){
      if(p.disabled)return
      open.value=!open.value;emit('update:expanded',open.value);emit('expand',open.value)
    }
    function key(e){
      if(e.isComposing)return
      if(e.key==='Escape'){e.stopPropagation();cancel()}
      if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();save()}
    }
    const action=(label,click,content,extra)=>btn(content,click,{'aria-label':label,disabled:p.disabled,class:'muui-type-action',...extra})
    return {copy,edit,save,cancel,toggle,draw:()=>{
      const kind=p.variant,tag=p.tag||(kind==='title'?'h'+Math.max(1,Math.min(6,Math.floor(p.level)||1)):kind==='paragraph'?'p':'span')
      const rows=Math.max(0,Math.floor(p.lineClamp)||Number(p.ellipsis||p.truncated)),limited=rows&&!open.value
      let content=saved.value??p.modelValue??s.default?.()
      for(const [prop,element] of [['strong','strong'],['italic','em'],['underline','u'],['delete','del'],['mark','mark'],['code','code'],['keyboard','kbd']]){
        if(p[prop])content=h(element,null,content)
      }
      if(kind==='link'||p.href)content=h('a',{href:p.disabled?undefined:p.href,target:p.target,rel:'noopener'},content)
      const tools=p.editable||p.copyable||p.expandable
      return root('type',{'data-tone':p.type,'data-size':size(),'aria-disabled':p.disabled||undefined,
        class:[kind,{editing:editing.value,'has-tools':tools,'has-clamp':rows>0}]},editing.value?[
        h(MuInput,{ref:editor,modelValue:draft.value,'onUpdate:modelValue':v=>draft.value=v,'aria-label':'编辑文字',maxlength:p.maxlength,
          type:kind==='paragraph'?'textarea':'text',autosize:true,onKeydown:key}),
        action('保存',save,glyph('check')),action('取消',cancel,glyph('x'))
      ]:[
        h('span',{ref:body,class:['muui-type-content',{single:limited&&rows===1,multi:limited&&rows>1}],style:limited&&rows>1?{WebkitLineClamp:rows}:null},content),
        p.expandable&&rows>0&&(overflow.value||open.value)&&action(open.value?'收起':'展开',toggle,s.expand?.({expanded:open.value})||(open.value?'收起':'展开'),{'aria-expanded':open.value}),
        p.editable&&action('编辑',edit,s['edit-icon']?.()||glyph('pencil')),
        p.copyable&&action(copied.value?'已复制':'复制',copy,s['copy-icon']?.({copied:copied.value})||glyph(copied.value?'check':'copy'))
      ],tag)
    }}
  })
