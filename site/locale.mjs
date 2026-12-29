import {ref} from 'vue'
import messages from './en.json'

const key='muui-preview-language'
const language=ref('zh-CN')
try{if(localStorage.getItem(key)==='en-US')language.value='en-US'}catch{}
export const english=()=>language.value==='en-US'
export const t=(label,translation)=>english()?translation??messages[label]??label:label
export function setLanguage(value){
  if(!['zh-CN','en-US'].includes(value))return
  language.value=value
  document.documentElement.lang=value
  try{localStorage.setItem(key,value)}catch{}
  document.dispatchEvent(new CustomEvent('mu-language',{detail:value}))
}
document.documentElement.lang=language.value
