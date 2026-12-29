import {MuImage} from './media.js'
import {h,ref,provide,inject,onBeforeUnmount,reactive,watch,TransitionGroup} from 'vue'
import {mu,fields,field,px,array,btn,glyph,toggle} from './base.js'
const path=(data,key)=>String(key).split('.').reduce((o,k)=>o?.[k],data)
const clone=v=>Array.isArray(v)?v.map(clone):v instanceof Date?new Date(v):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,clone(x)])):v
export const MuForm=mu('Form','model:o rules:o disabled:b size labelPosition=right labelWidth:u showMessage:b=true inline:b scrollToError:b','default','validate submit reset',
  'validate() validateField(props) resetFields(props) clearValidate(props) scrollToField(prop) getField(prop)',({p,s,emit,root})=>{
  const items=new Set()
  provide(fields,{p,items,emit})
  const list=keys=>[...items].filter(o=>o.key&&(!keys||array(keys).includes(o.key)))
  const getField=prop=>list(prop)[0]
  const scrollToField=prop=>getField(prop)?.el.value?.scrollIntoView({block:'center',behavior:'smooth'})
  const validateField=async (keys,callback)=>{
    const errors={}
    await Promise.all(list(keys).map(async o=>{if(!await o.validate())errors[o.key]=o.error.value}))
    const first=Object.keys(errors)[0]
    if(first&&p.scrollToError)scrollToField(first)
    callback?.(!first,errors)
    if(first&&!callback)throw errors
    return !first
  }
  return {validate:cb=>validateField(null,cb),validateField,getField,scrollToField,resetFields:keys=>list(keys).forEach(o=>o.resetField()),
    clearValidate:keys=>list(keys).forEach(o=>o.clearValidate()),draw:()=>root('form',{class:{inline:p.inline},onSubmit:e=>{e.preventDefault();if(!p.disabled)emit('submit',e)},onReset:e=>{e.preventDefault();list().forEach(o=>o.resetField());emit('reset',e)}},s.default?.(),'form')}
})
async function check(rule,value){
  const empty=value==null||value===''||Array.isArray(value)&&!value.length
  if(empty&&!rule.required&&!rule.validator)return
  const size=typeof value==='number'?value:value?.length
  if(empty&&rule.required||rule.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||rule.type==='number'&&typeof value!=='number'||
    rule.pattern&&!rule.pattern.test(value)||size<rule.min||size>rule.max||rule.len!=null&&size!==rule.len)
    throw Error(rule.message||'请检查此字段')
  if(rule.validator){
    const result=await new Promise((resolve,reject)=>{
      const returned=rule.validator(rule,value,error=>error?reject(error):resolve(true))
      if(returned!==undefined||rule.validator.length<3)resolve(returned)
    })
    if(result===false||result instanceof Error)throw result||Error(rule.message||'校验失败')
  }
}
export const MuFormItem=mu('FormItem','label prop rules:v required:b error labelWidth:u showMessage:b=true','default label error','',
  'validate(trigger) resetField() clearValidate()',({p,s,root})=>{
  const form=inject(fields,null),f=form?.p||{},error=ref(''),el=ref()
  const initial=clone(path(f.model,p.prop))
  let count=0
  const clearValidate=()=>{count++;error.value=''}
  const resetField=()=>{
    if(p.prop&&f.model){
      const keys=p.prop.split('.'),key=keys.pop(),parent=keys.length?path(f.model,keys.join('.')):f.model
      if(parent)parent[key]=clone(initial)
    }
    clearValidate()
  }
  const rules=()=>[...(p.required?[{required:true}]:[]),...array(p.rules||f.rules?.[p.prop])]
  async function validate(trigger){
    const checks=rules().filter(r=>!trigger||!r.trigger||array(r.trigger).includes(trigger))
    if(!checks.length)return true
    const ticket=++count
    let message=''
    try{for(const r of checks)await check(r,path(f.model,p.prop))}
    catch(e){message=e?.message||String(e)}
    if(ticket===count){error.value=message;form?.emit('validate',p.prop,!message,message)}
    return !message
  }
  const item={get key(){return p.prop},get label(){return p.label},el,error,validate,resetField,clearValidate,trigger:key=>validate(key)}
  provide(field,item);form?.items.add(item)
  onBeforeUnmount(()=>form?.items.delete(item))
  return {validate,resetField,clearValidate,draw:()=>root('form-item',{ref:el,class:[f.labelPosition,{invalid:error.value||p.error}],
    style:{'--label':px(p.labelWidth??f.labelWidth)}},[
    h('span',{class:{required:rules().some(r=>r.required)}},s.label?.({label:p.label})||p.label),
    h('div',[s.default?.(),p.showMessage&&f.showMessage!==false&&(p.prop||p.error)&&h('small',{class:['muui-feedback',{'muui-error':p.error||error.value}],role:'alert'},(p.error||error.value)?s.error?.({error:p.error||error.value})||p.error||error.value:'')])])}
})
export const MuTransfer=mu('Transfer','modelValue:a disabled:b data:a titles:a filterable:b filterMethod:f filterPlaceholder props:o','default left-footer right-footer left-empty right-empty',
  'change left-check-change right-check-change','clearQuery(direction)',({p,s,root,bind,emit,t})=>{
  const queries=reactive(['','']),checked=reactive([[],[]])
  const key=o=>o[p.props?.key||'key'],label=o=>o[p.props?.label||'label']
  function move(i){
    const keys=checked[i]
    const next=i?array(p.modelValue).filter(k=>!keys.includes(k)):[...new Set([...array(p.modelValue),...keys])]
    bind(next,null);emit('change',next,i?'left':'right',keys);checked[i]=[]
  }
  function side(i){
    const name=i?'right':'left',q=queries[i]
    const items=array(p.data).filter(o=>array(p.modelValue).includes(key(o))===!!i&&(!q||(p.filterMethod?p.filterMethod(q,o):String(label(o)).includes(q))))
    return h('section',[h('strong',[(p.titles||['可选','已选'])[i],h('small',checked[i].length+' / '+items.length)]),
      p.filterable&&h('input',{type:'search',disabled:p.disabled,value:q,placeholder:p.filterPlaceholder||'搜索',onInput:e=>queries[i]=e.target.value}),
      h('div',items.length?items.map(o=>h('label',[h('input',{type:'checkbox',checked:checked[i].includes(key(o)),disabled:p.disabled||o[p.props?.disabled||'disabled'],
        onChange:()=>{checked[i]=toggle(checked[i],key(o));emit(name+'-check-change',checked[i])}}),s.default?.({option:o})||label(o)])):s[name+'-empty']?.()||t('empty')),s[name+'-footer']?.()])
  }
  return {clearQuery:direction=>queries[direction==='right'?1:0]='',draw:()=>root('transfer',{},[side(0),h('div',[0,1].map(i=>btn(glyph(i?'arrow-left':'arrow-right'),()=>move(i),{disabled:p.disabled||!checked[i].length,'aria-label':i?'移除':'添加',class:'muui-button'}))),side(1)])}
})
function acceptList(pattern){
  const types=String(pattern||'file').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
  if(types.includes('file'))return []
  return types.map(v=>v==='image'?'image/*':v.includes('/')||v.startsWith('.')?v:'.'+v)
}
const imageFile=f=>f.type?.startsWith('image/')||/\.(png|jpe?g|gif|bmp|tiff?|webp|svg|avif|ico|heic)$/i.test(f.name)
function accepts(file,types){
  return !types.length||types.some(v=>v==='image/*'?imageFile(file):v.startsWith('.')?file.name.toLowerCase().endsWith(v):
    v.endsWith('/*')?file.type.startsWith(v.slice(0,-1)):file.type===v)
}
async function readEntry(entry){
  if(entry.isFile){
    const file=await new Promise((yes,no)=>entry.file(yes,no))
    Object.defineProperty(file,'webkitRelativePath',{value:entry.fullPath.slice(1)})
    return [file]
  }
  const reader=entry.createReader(),files=[]
  while(true){
    const batch=await new Promise((yes,no)=>reader.readEntries(yes,no))
    if(!batch.length)return files
    for(const child of batch)files.push(...await readEntry(child))
  }
}
export const MuUpload=mu('Upload','fileList:a action method=POST name=file headers:o data:o httpRequest:f beforeUpload:f beforeRemove:f autoUpload:b=true multiple:b limit:n maxSize:n paste:b=true drag:b=true disabled:b accept=file directory:b withCredentials:b width:u height:u fit=cover listType=text showFileList:b=true hideOnLimit:b=true preview:b=true',
  'default trigger tip file thumbnail','update:fileList reject paste-files change preview remove success error progress exceed','open() abort(file) submit() clearFiles() handleStart(file) handleRemove(file)',({p,s,root,emit,t})=>{
  const input=ref(),files=ref([]),over=ref(false),requests=new Map(),urls=new Set()
  let uid=0
  let disposed=false
  watch(()=>p.fileList,v=>{files.value=v||[]},{immediate:true})
  const list=()=>files.value
  const sync=next=>{files.value=next;emit('update:fileList',next)}
  const release=file=>{if(urls.delete(file.url))URL.revokeObjectURL(file.url)}
  const abort=file=>{
    for(const [item,task] of requests)if(!file||item===file||file.uid!=null&&item.uid===file.uid){
      requests.delete(item);item.status='ready';item.percentage=0
      task.cancel?.(Error('已取消'));task.req?.abort?.()
    }
  }
  const clearFiles=()=>{abort();list().forEach(release);sync([])}
  onBeforeUnmount(()=>{disposed=true;abort();urls.forEach(url=>URL.revokeObjectURL(url))})
  async function handleRemove(file){
    if(p.disabled)return
    try{if(p.beforeRemove&&await p.beforeRemove(file,list())===false)return}catch{return}
    abort(file);release(file)
    const next=list().filter(o=>o!==file);sync(next);emit('remove',file,next)
  }
  async function send(file){
    if(p.disabled||!file.raw||file.status==='uploading'||file.status==='success')return
    const task={}
    requests.set(file,task)
    const active=()=>requests.get(file)===task
    file.status='uploading'
    try{
      const checked=p.beforeUpload?await p.beforeUpload(file.raw):true
      if(!active())return
      if(checked===false){file.status='ready';return}
      const raw=checked instanceof Blob?checked:file.raw
      const onProgress=e=>{if(!active())return;file.percentage=e.percent;emit('progress',e,file,list())}
      const response=await new Promise((resolve,reject)=>{
        task.cancel=reject
        const options={file:raw,withCredentials:p.withCredentials,action:p.action,headers:p.headers,data:p.data,method:p.method,filename:p.name,onProgress,onSuccess:resolve,onError:reject}
        if(p.httpRequest){
          const req=p.httpRequest(options);task.req=req
          req?.then?.(resolve,reject);return
        }
        if(!p.action)return reject(Error('请设置 action 或 http-request'))
        const xhr=new XMLHttpRequest(),body=new FormData()
        Object.entries(p.data||{}).forEach(([key,value])=>body.append(key,value))
        body.append(p.name,raw,raw.name||file.name)
        if(file.path)body.append('relativePath',file.path)
        xhr.open(p.method,p.action);xhr.withCredentials=p.withCredentials
        Object.entries(p.headers||{}).forEach(([key,value])=>xhr.setRequestHeader(key,value))
        xhr.upload.onprogress=e=>onProgress({percent:e.total?100*e.loaded/e.total:0})
        xhr.onerror=xhr.onabort=()=>reject(Error('上传中断'))
        xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve(xhr.response):reject(Error(String(xhr.status)))
        task.req=xhr;xhr.send(body)
      })
      if(!active())return
      file.percentage=100;file.status='success';file.response=response;emit('success',response,file,list())
    }catch(e){if(!active())return;file.status='fail';emit('error',e,file,list())}
    finally{if(active()){requests.delete(file);emit('change',file,list())}}
  }
  function add(raw,paste=false){
    if(p.disabled||disposed)return
    const types=acceptList(p.accept),candidates=Array.from(raw||[])
    const valid=candidates.filter(f=>accepts(f,types))
    if(valid.length!==candidates.length)emit('reject',candidates.filter(f=>!valid.includes(f)),p.accept)
    const selected=valid.slice(0,p.multiple||p.directory?undefined:1)
    if(!selected.length)return
    if(p.limit&&list().length+selected.length>p.limit)return emit('exceed',selected,list())
    const items=[]
    for(const f of selected){
      if(p.maxSize&&f.size>p.maxSize*1024*1024){emit('error',Error('文件过大'),f,list());continue}
      const file=reactive({raw:f,uid:Date.now()+'-'+uid++,name:f.name,path:f.webkitRelativePath,size:f.size,status:'ready',percentage:0})
      if(imageFile(f)){file.url=URL.createObjectURL(f);urls.add(file.url)}
      items.push(file)
    }
    const next=[...list(),...items]
    sync(next)
    if(paste)emit('paste-files',items.map(o=>o.raw))
    for(const file of items){emit('change',file,next);if(p.autoUpload&&(p.action||p.httpRequest))send(file)}
  }
  async function drop(e){
    if(!p.drag)return
    e.preventDefault();over.value=false
    if(p.disabled)return
    const entries=p.directory&&Array.from(e.dataTransfer.items||[]).map(i=>i.webkitGetAsEntry?.()).filter(Boolean)
    if(!entries?.length)return add(e.dataTransfer.files)
    try{add((await Promise.all(entries.map(readEntry))).flat())}catch(error){emit('error',error,null,list())}
  }
  const open=()=>{if(!p.disabled)input.value?.click()}
  const wall=()=>p.listType==='picture-card'
  const dimensions=()=>({width:px(p.width|| (wall()?112:60)),height:px(p.height|| (wall()?112:60))})
  function trigger(){
    if(p.hideOnLimit&&p.limit&&list().length>=p.limit)return null
    const custom=s.trigger||s.default
    const props={key:'trigger',class:['muui-trigger',{custom:!!custom,over:over.value,disabled:p.disabled}],
      style:wall()&&p.accept==='image'?dimensions():undefined,onClick:open}
    return custom?h('div', {...props,role:'button',tabindex:p.disabled?-1:0,onKeydown:e=>{
      if(e.target===e.currentTarget&&['Enter',' '].includes(e.key)){e.preventDefault();open()}
    }},custom()):btn(glyph('plus',27),open,{...props,disabled:p.disabled,'aria-label':t('upload')})
  }
  function row(file,index){
    const image=file.url&&(!file.raw||imageFile(file.raw))&&p.listType!=='text'
    const photos=list().filter(f=>f.url)
    const remove=()=>handleRemove(file)
    const preview=()=>emit('preview',file,list())
    const slot={file,index,remove,preview}
    const state=file.status==='uploading'?Math.round(file.percentage)+'%':file.status==='fail'?'上传失败':file.status==='success'?'已上传':file.size!=null?Math.ceil(file.size/1024)+' KB':''
    return h('div',{key:file.uid??file.url??file.name+index,class:['muui-file',{photo:wall()&&image,failed:file.status==='fail'}],
      style:wall()&&image?dimensions():null},s.file?.(slot)||[
      image&&h('div',{class:'muui-thumb',style:dimensions(),onClick:preview},s.thumbnail?.(slot)||[
        h(MuImage,{src:file.url,alt:file.name,fit:p.fit,previewSrcList:p.preview?photos.map(f=>f.url):[],initialIndex:photos.indexOf(file)})]),
      !(wall()&&image)&&btn(file.path||file.name,preview,{class:'muui-filename'}),
      state&&h('small',state),
      file.status==='fail'&&btn(glyph('refresh'),()=>send(file),{disabled:p.disabled,'aria-label':'重试'}),
      !p.disabled&&btn(glyph('x',14),remove,{class:'muui-remove','aria-label':'移除 '+file.name})
    ])
  }
  return {open,abort,submit:()=>Promise.all(list().map(send)),clearFiles,handleStart:file=>add([file]),handleRemove,draw:()=>root('upload',{
    tabindex:p.paste&&!p.disabled?0:undefined,onPaste:e=>{if(p.paste&&!p.disabled&&e.clipboardData.files.length){e.preventDefault();add(e.clipboardData.files,true)}},
    onDragover:e=>{if(p.drag&&!p.disabled){e.preventDefault();over.value=true}},onDragleave:()=>over.value=false,onDrop:drop},[
    h('input',{hidden:true,type:'file',ref:input,multiple:p.multiple||p.directory,webkitdirectory:p.directory?'':null,disabled:p.disabled,
      accept:acceptList(p.accept).join(',')||undefined,onChange:e=>{add(e.target.files);e.target.value=''}}),
    !wall()&&trigger(),s.trigger&&s.default?.(),s.tip?.(),
    h(TransitionGroup,{name:'muui-upload',tag:'div',class:['muui-files',{wall:wall()}]},()=>[
      ...(p.showFileList?list().map(row):[]),wall()&&trigger()
    ].filter(Boolean))
  ])}
})
