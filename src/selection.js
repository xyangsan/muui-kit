import {h,ref,nextTick,watch} from 'vue'
import {mu,marker,nodes,array,flag,btn,glyph,outside,px} from './base.js'
import {MuTag} from './basic.js'
export const MuOption=marker('Option','label value:v disabled:b')
export const MuOptionGroup=marker('OptionGroup','label disabled:b')
export const MuOptions=marker('Options','options:a label value:v disabled:b','default item')
function fromSlots(children){
  return nodes(children).map(n=>{
    const children=n.options||(n.kind!=='MuOption'&&n.slots.default?fromSlots(n.slots.default()):null)
    return {value:n.value,label:n.label,disabled:flag(n.disabled),children,item:n.slots.item,content:n.slots.default}
  })
}
function flatten(items,group,disabled,slot){
  return items.flatMap(o=>{
    const item=typeof o==='object'?o:{label:String(o),value:o}
    const off=disabled||item.disabled
    if(item.children)return flatten(item.children,item.label||group,off,item.item||slot)
    return [{...item,label:item.label??String(item.value),disabled:off,group,item:slot||item.item}]
  })
}
const common='modelValue:v options:a disabled:b filterable:b clearable:b placeholder size '
const events='change clear focus blur visible-change '
function select(name,virtual){
  return mu(name,common+'multiple:b multipleLimit:n=0 valueKey=id allowCreate:b filterMethod:f remote:b remoteMethod:f loading:b collapseTags:b maxCollapseTags:n=1 collapseTagsTooltip:b height:n=224',
    'default prefix header footer tag empty loading label',events+'remove-tag end-reached','focus() blur() clear() toggle(visible)',({p,s,attrs,emit,root,bind,blur,size,t,cfg})=>{
    const el=ref(),field=ref(),list=ref(),open=ref(false),query=ref(''),active=ref(-1),start=ref(0)
    let disabledKeys=new Set(),activeRows=[]
    const key=v=>v&&typeof v==='object'?v[p.valueKey]:v
    const values=()=>p.multiple?array(p.modelValue):p.modelValue==null||p.modelValue===''?[]:[p.modelValue]
    const selected=v=>values().some(x=>key(x)===key(v))
    const reset=()=>{active.value=-1;start.value=0;if(list.value)list.value.scrollTop=0}
    function toggle(v=!open.value){
      if(p.disabled&&v||v===open.value)return
      open.value=v;emit('visible-change',v);reset()
      if(v&&!p.multiple&&!query.value){
        active.value=activeRows.findIndex(o=>selected(o.value)&&!o.disabled)
        if(virtual&&active.value>0)start.value=Math.max(0,active.value-Math.ceil(p.height/72))
      }
      if(v)nextTick(()=>{
        if(!open.value)return
        field.value?.focus({preventScroll:true})
        if(virtual&&list.value&&start.value)list.value.scrollTop=(start.value+1)*36
        const current=list.value?.querySelector('.highlight,[aria-selected=true]')
        if(current&&list.value.scrollHeight>list.value.clientHeight){
          const offset=current.getBoundingClientRect().top-list.value.getBoundingClientRect().top
          if(offset<0||offset+current.offsetHeight>list.value.clientHeight)list.value.scrollTop+=offset-(list.value.clientHeight-current.offsetHeight)/2
        }
      })
      else query.value=''
    }
    outside(el,()=>toggle(false))
    watch(()=>p.disabled,v=>v&&toggle(false))
    function remove(v){if(p.disabled||disabledKeys.has(key(v)))return;bind(values().filter(x=>key(x)!==key(v)));emit('remove-tag',v)}
    function pick(o){
      if(!o||o.disabled)return
      if(p.multiple){
        if(selected(o.value))remove(o.value)
        else if(!p.multipleLimit||values().length<p.multipleLimit)bind([...values(),o.value])
        query.value='';field.value?.focus()
      }else{bind(o.value);toggle(false)}
    }
    const clear=()=>{
      if(p.disabled)return
      bind(p.multiple?values().filter(v=>disabledKeys.has(key(v))):null)
      query.value='';emit('clear')
    }
    function search(e){
      const v=query.value=e.target.value
      toggle(true);reset()
      if(p.remote)p.remoteMethod?.(v)
      else p.filterMethod?.(v)
    }
    function keyboard(e,rows){
      if(p.disabled||e.isComposing)return
      if(e.key==='Backspace'&&p.multiple&&!query.value){
        const last=values().slice().reverse().find(v=>!disabledKeys.has(key(v)))
        if(last!==undefined)remove(last)
        return
      }
      if(e.key==='Tab'||e.key==='Escape')return toggle(false)
      if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return
      e.preventDefault()
      if(!open.value){toggle(true);if(e.key==='Enter')return}
      if(p.loading||!rows.length)return
      const enabled=o=>!o.disabled&&(!p.multiple||!p.multipleLimit||selected(o.value)||values().length<p.multipleLimit)
      if(e.key==='Enter')return pick(active.value<0?rows.find(enabled):rows[active.value])
      if(e.key==='ArrowUp'&&active.value===-1)active.value=0
      for(let i=0;i<rows.length;i++){
        active.value=(active.value+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length
        if(enabled(rows[active.value]))break
      }
      if(virtual&&list.value)list.value.scrollTop=Math.max(0,active.value*36-72)
      nextTick(()=>list.value?.querySelector('.highlight')?.scrollIntoView({block:'nearest'}))
    }
    return {focus:()=>field.value?.focus(),blur:()=>{field.value?.blur();toggle(false)},toggle,clear,draw:()=>{
      const all=flatten(p.options||fromSlots(s.default?.())),q=query.value.trim()
      disabledKeys=new Set(all.filter(o=>o.disabled).map(o=>key(o.value)))
      const rows=(!q||p.filterMethod||p.remote)?all.slice():all.filter(o=>String(o.label).toLowerCase().includes(q.toLowerCase()))
      if(q&&p.allowCreate&&!rows.some(o=>o.label===q))rows.unshift({label:q,value:q})
      activeRows=rows
      const tags=values().map(v=>all.find(o=>key(o.value)===key(v))||{label:v?.label??v?.title??String(v),value:v})
      const from=virtual?Math.min(start.value,rows.length):0,end=virtual?Math.min(rows.length,from+Math.ceil(p.height/36)+3):rows.length
      const options=rows.slice(from,end).map((o,j)=>{
        const i=j+from,chosen=selected(o.value),off=!!o.disabled||!!(p.multiple&&p.multipleLimit&&tags.length>=p.multipleLimit&&!chosen)
        return [o.group&&o.group!==rows[i-1]?.group?h('small',o.group):null,
          btn([o.item?.({option:o})||o.content?.()||(p.options&&s.default?.({item:o,index:i}))||o.label,chosen&&glyph('check')],()=>pick(o),{
            role:'option',tabindex:-1,disabled:off,class:{highlight:active.value===i},'aria-selected':chosen,onMousemove:()=>{if(!off)active.value=i}})]
      })
      return root('anchor',{ref:el,'data-size':size()},[
        h('div',{class:['muui-field muui-select',{disabled:p.disabled,focused:open.value}],onClick:()=>{if(!p.disabled){toggle();field.value?.focus()}}},[
          s.prefix?.(),h('div',{class:['muui-values',{single:!p.multiple}]},[
            p.multiple?(s.tag?.({value:values(),removeTag:remove})||tags.slice(0,p.collapseTags?p.maxCollapseTags:tags.length).map(o=>h(MuTag,{key:key(o.value),closable:!p.disabled&&!o.disabled,onClose:()=>remove(o.value)},()=>o.label))):
            tags.length&&!q?h('span',s.label?.(tags[0])||tags[0].label):null,
            p.collapseTags&&tags.length>p.maxCollapseTags?h('small',{title:p.collapseTagsTooltip?tags.map(o=>o.label).join('、'):undefined},'+'+(tags.length-p.maxCollapseTags)):null,
            h('input',{ref:field,'aria-label':attrs['aria-label'],role:'combobox','aria-expanded':open.value,disabled:p.disabled,readonly:!p.filterable,placeholder:tags.length?'':p.placeholder||t('select'),value:query.value,
              onInput:search,onFocus:e=>emit('focus',e),onBlur:blur,onKeydown:e=>keyboard(e,rows)})]),
          p.clearable&&!p.disabled&&tags.some(o=>!p.multiple||!o.disabled)?btn(glyph('x',13),e=>{e.stopPropagation();clear()},{class:'muui-clear','aria-label':t('clear')}):null,
          glyph('chevron-down',17,{rotate:open.value?180:0})]),
        open.value&&h('div',{class:'muui-panel',style:{zIndex:cfg.zIndex},onMousedown:e=>{if(!e.target.closest('input,textarea,select,[contenteditable]'))e.preventDefault()}},[
          s.header?.(),h('div',{role:'listbox',class:'muui-list',ref:list,style:{maxHeight:px(p.height)},onScroll:e=>{
            const l=e.target
            if(virtual)start.value=Math.max(0,Math.floor(l.scrollTop/36)-1)
            if(l.scrollTop+l.clientHeight>=l.scrollHeight-2)emit('end-reached')
          }},p.loading?s.loading?.()||t('loading'):!rows.length?s.empty?.()||t('empty'):[
            virtual&&h('div',{style:{height:px(from*36)}}),options,virtual&&h('div',{style:{height:px((rows.length-end)*36)}})]),s.footer?.()])])
    }}
  })
}
export const MuSelect=select('Select',false),MuSelectV2=select('SelectV2',true)

function cascader(name,panel){
  return mu(name,common+'props:o showAllLevels:b=true separator','default empty footer',events+'expand-change','getCheckedNodes() togglePopperVisible(visible) clear()',({p,s,bind,root,emit,t,blur,size,attrs})=>{
    const el=ref(),show=ref(panel),trail=ref([]),filter=ref('')
    const config=()=>({value:'value',label:'label',children:'children',emitPath:true,...p.props})
    const togglePopperVisible=(v=!show.value)=>{if(panel||show.value===v||p.disabled&&v)return;show.value=v;filter.value='';emit('visible-change',v)}
    if(!panel)outside(el,()=>togglePopperVisible(false))
    const paths=()=>{
      const c=config(),result=[]
      function visit(items,parent){
        for(const data of items||[]){
          const path=parent.concat(data)
          if(c.checkStrictly||!data[c.children]?.length)result.push(path)
          visit(data[c.children],path)
        }
      }
      visit(p.options,[])
      return result
    }
    const value=path=>config().emitPath?path.map(o=>o[config().value]):path[path.length-1][config().value]
    const chosen=path=>(config().multiple?array(p.modelValue):[p.modelValue]).some(v=>JSON.stringify(v)===JSON.stringify(value(path)))
    const getCheckedNodes=()=>paths().filter(chosen).map(path=>({path,data:path[path.length-1],value:value(path)}))
    const clear=()=>{trail.value=[];bind(config().multiple?[]:null);emit('clear')}
    return {getCheckedNodes,togglePopperVisible,clear,draw:()=>{
      const c=config(),join=path=>path.map(o=>o[c.label]).join(p.separator||' / ')
      const display=getCheckedNodes().map(n=>p.showAllLevels?join(n.path):n.data[c.label]).join('、')
      const option=path=>{
        const o=path[path.length-1],has=o[c.children]?.length>0
        return btn([filter.value?join(path):s.default?.({data:o,node:{path,isLeaf:!has}})||o[c.label],chosen(path)&&glyph('check'),has&&glyph('chevron-right')],()=>{
          trail.value=has?path:path.slice(0,-1);emit('expand-change',trail.value.map(o=>o[c.value]))
          if(has&&!c.checkStrictly)return
          if(c.multiple)bind(chosen(path)?array(p.modelValue).filter(v=>JSON.stringify(v)!==JSON.stringify(value(path))):[...array(p.modelValue),value(path)])
          else{bind(value(path));if(!has)togglePopperVisible(false)}
        },{disabled:p.disabled||path.some(n=>n.disabled),role:'option','aria-selected':chosen(path)||trail.value.includes(o)})
      }
      const cols=filter.value?[paths().filter(path=>join(path).includes(filter.value)).map(option)]:[p.options||[],...trail.value.map(o=>o[c.children]||[])].map((items,i)=>items.map(o=>option([...trail.value.slice(0,i),o])))
      return root('anchor',{ref:el,'data-size':size()},[!panel&&h('div',{class:'muui-field',onClick:()=>togglePopperVisible(true)},[
        h('input',{'aria-label':attrs['aria-label'],'aria-expanded':show.value,role:'combobox',value:filter.value||(!show.value||!p.filterable?display:''),readonly:!p.filterable,disabled:p.disabled,placeholder:display||p.placeholder||t('select'),onBlur:blur,onFocus:e=>emit('focus',e),onInput:e=>filter.value=e.target.value}),
        display&&p.clearable&&!p.disabled&&btn(glyph('x',13),e=>{e.stopPropagation();clear()},{class:'muui-clear','aria-label':t('clear')}),glyph('chevron-down',16,{rotate:show.value?180:0})]),
        show.value&&h('div',{class:panel?'muui-inline':'muui-panel fit'},[h('div',{class:'muui-columns'},cols.map(items=>h('div',{class:'muui-list'},items.length?items:s.empty?.()||t('empty')))),s.footer?.()])])
    }}
  })
}
export const MuCascader=cascader('Cascader',false),MuCascaderPanel=cascader('CascaderPanel',true)
