// Standalone helpers. No Vue runtime or DOM access at import time.
export function debounce(fn,wait=250,immediate=false){
  let timer
  function wrapped(...args){
    const first=timer===undefined
    clearTimeout(timer)
    timer=setTimeout(()=>{
      timer=undefined
      if(!immediate)fn.apply(this,args)
    },wait)
    if(immediate&&first)return fn.apply(this,args)
  }
  wrapped.cancel=()=>{clearTimeout(timer);timer=undefined}
  return wrapped
}
export function throttle(fn,wait=250,immediate=true){
  let timer,lastArgs,receiver
  function wrapped(...args){
    if(!immediate){lastArgs=args;receiver=this}
    if(timer!==undefined)return
    timer=setTimeout(()=>{
      const values=lastArgs,context=receiver
      timer=lastArgs=receiver=undefined
      if(!immediate)fn.apply(context,values)
    },wait)
    if(immediate)return fn.apply(this,args)
  }
  wrapped.cancel=()=>{clearTimeout(timer);timer=lastArgs=receiver=undefined}
  return wrapped
}
export function formatTime(value,format='YYYY-MM-DD HH:mm:ss'){
  const date=new Date(value)
  if(!Number.isFinite(date.getTime()))throw new RangeError('日期无效')
  const parts={YYYY:date.getFullYear(),MM:date.getMonth()+1,DD:date.getDate(),HH:date.getHours(),mm:date.getMinutes(),ss:date.getSeconds()}
  return format.replace(/YYYY|MM|DD|HH|mm|ss/g,key=>String(parts[key]).padStart(key.length,'0'))
}
export function randomInt(min,max){
  if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min>max||!Number.isSafeInteger(max-min+1))throw new RangeError('请输入有效的整数范围')
  return min+Math.floor(Math.random()*(max-min+1))
}
export function shuffle(items){
  if(!Array.isArray(items))throw new TypeError('需要数组')
  const list=items.slice()
  for(let i=list.length-1;i>0;i--){
    const j=randomInt(0,i),v=list[i]
    list[i]=list[j];list[j]=v
  }
  return list
}
export function guid(){
  if(!globalThis.crypto?.randomUUID)throw new Error('当前环境不支持 crypto.randomUUID()')
  return globalThis.crypto.randomUUID()
}
let count=0
export function uniqueId(prefix='mu'){
  return prefix+'-'+Date.now().toString(36)+'-'+(++count).toString(36)
}
export function hexToRgb(hex){
  if(!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex))throw new TypeError('请输入 #RGB 或 #RRGGBB')
  const value=hex.length===4?hex.slice(1).replace(/./g,'$&$&'):hex.slice(1)
  return value.match(/../g).map(s=>parseInt(s,16))
}
export function rgbToHex(r,g,b){
  return '#'+[r,g,b].map(n=>{
    if(!Number.isInteger(n)||n<0||n>255)throw new RangeError('颜色分量应为 0 至 255 的整数')
    return n.toString(16).padStart(2,'0')
  }).join('')
}
export function trim(value,mode='both'){
  return mode==='all'?value.replace(/\s+/g,''):mode==='start'?value.trimStart():mode==='end'?value.trimEnd():value.trim()
}
const rules={email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,integer:/^[+-]?\d+$/,mobile:/^1[3-9]\d{9}$/,hex:/^#(?:[\da-f]{3}|[\da-f]{6})$/i}
export function validate(value,rule){
  if(rule instanceof RegExp)return new RegExp(rule.source,rule.flags).test(value)
  return Object.hasOwn(rules,rule)&&rules[rule].test(value)
}
export function toQuery(params){
  const query=new URLSearchParams()
  for(const [key,value] of Object.entries(params)){
    for(const v of Array.isArray(value)?value:[value])if(v!=null)query.append(key,String(v))
  }
  return query.toString()
}
export function parseQuery(query){
  const params=new URLSearchParams(query.split('#')[0].replace(/^[^?]*\?/,''))
  return Object.fromEntries([...new Set(params.keys())].map(k=>[k,params.getAll(k).length===1?params.get(k):params.getAll(k)]))
}
export function withQuery(url,params){
  const i=url.indexOf('#'),base=i<0?url:url.slice(0,i),suffix=i<0?'':url.slice(i)
  const query=toQuery(params)
  return base+(query?(base.includes('?')?'&':'?')+query:'')+suffix
}
export function deepClone(value){
  return structuredClone(value)
}
export function deepMerge(target,source){
  const plain=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
  if(!plain(target)||!plain(source))throw new TypeError('需要两个普通对象')
  const result=deepClone(target)
  for(const [key,v] of Object.entries(source)){
    if(['__proto__','constructor','prototype'].includes(key))continue
    result[key]=plain(v)&&plain(result[key])?deepMerge(result[key],v):deepClone(v)
  }
  return result
}
export function getRect(el){
  const node=typeof el==='string'?globalThis.document?.querySelector(el):el
  if(!node)return null
  const {x,y,width,height,top,right,bottom,left}=node.getBoundingClientRect()
  return {x,y,width,height,top,right,bottom,left}
}
export function range(min,max,value){
  if(![min,max,value].every(Number.isFinite)||min>max)throw new RangeError('范围无效')
  return Math.min(max,Math.max(min,value))
}
export function addUnit(value,unit='px'){
  const text=String(value).trim()
  return /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(text)?text+unit:text
}
export function sleep(ms=0){
  if(!Number.isFinite(ms)||ms<0)throw new RangeError('等待时间必须是非负数')
  return new Promise(resolve=>setTimeout(resolve,ms))
}
export function priceFormat(value,decimals=2,locale='zh-CN'){
  if(!Number.isFinite(value))throw new TypeError('金额必须是数字')
  if(!Number.isInteger(decimals)||decimals<0||decimals>20)throw new RangeError('小数位数应为 0 至 20')
  return new Intl.NumberFormat(locale,{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value)
}
const colors={primary:'color-primary',success:'color-success',danger:'color-danger',warning:'color-warning',
  link:'color-link',text:'text-primary',regular:'text-regular',secondary:'text-secondary',background:'bg-color',border:'border-color'}
export function themeColor(name,root=globalThis.document?.documentElement){
  if(!root||!Object.hasOwn(colors,name))return ''
  return getComputedStyle(root).getPropertyValue('--mu-'+colors[name]).trim()
}
export const utils=Object.freeze({range,addUnit,sleep,priceFormat,themeColor,debounce,throttle,formatTime,randomInt,shuffle,guid,uniqueId,hexToRgb,rgbToHex,trim,validate,toQuery,parseQuery,withQuery,deepClone,deepMerge,getRect})
