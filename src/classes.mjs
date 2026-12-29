// Generate the utility CSS and its searchable reference from one source.
export const classes={}
function add(group,name,css,description){
  classes[group]??=[]
  classes[group].push({name:'mu-'+name,css,description})
}
add('border','border','border:1px solid var(--mu-border-color)','默认描边')
for(const [name,label,color] of [
  ['primary','品牌','primary'],['success','成功','success'],['warning','警告','warning'],['danger','危险','danger']
]){
  const value='var(--mu-color-'+color+')'
  add('color','text-'+name,'color:'+value,label+'文字')
  add('color','bg-'+name,'background-color:'+value,label+'背景')
  add('color','bg-'+name+'-soft','background-color:color-mix(in srgb,'+value+' 12%,var(--mu-bg-color))',label+'浅色背景')
  add('border','border-'+name,'border-color:'+value,label+'描边颜色，搭配 mu-border')
}
add('color','text-secondary','color:var(--mu-text-secondary)','次要文字')
add('color','bg-surface','background-color:var(--mu-bg-color)','主题表面')
add('border','border-dashed','border-style:dashed','虚线描边')
add('border','rounded','border-radius:var(--mu-radius)','主题圆角')
add('border','rounded-full','border-radius:999px','胶囊形圆角')
add('border','shadow','box-shadow:var(--mu-shadow)','浮层阴影')
for(const [prefix,prop,label] of [['m','margin','外边距'],['p','padding','内边距']]){
  for(const [side,suffix,where] of [['','','四周'],['x','-inline','水平'],['y','-block','垂直'],['t','-top','顶部'],['b','-bottom','底部'],['l','-left','左侧'],['r','-right','右侧']]){
    for(const i of [0,1,2,3,4,5,6,8,10,12])add('spacing',prefix+side+'-'+i,prop+suffix+':'+4*i+'px',where+label+' '+4*i+'px')
  }
}
add('spacing','mx-auto','margin-inline:auto','水平居中')
for(const [name,css,label] of [
  ['flex','display:flex','弹性布局'],['flex-col','flex-direction:column','纵向排列'],['flex-wrap','flex-wrap:wrap','允许换行'],
  ['flex-1','flex:1;min-width:0','分配剩余宽度'],['items-center','align-items:center','交叉轴居中'],
  ['justify-between','justify-content:space-between','两端对齐'],['justify-center','justify-content:center','主轴居中'],
  ['w-full','width:100%','占满可用宽度'],['text-center','text-align:center','文字居中']
])add('utilities',name,css,label)
for(const i of [1,2,3,4,5,6,8,10,12])add('utilities','gap-'+i,'gap:'+4*i+'px','间隔 '+4*i+'px')
for(const i of [2,3,4])add('utilities','grid-'+i,'display:grid;grid-template-columns:repeat('+i+',minmax(0,1fr))',i+' 列网格')
add('ellipsis','ellipsis','display:block;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis','单行省略')
for(const i of [2,3,4,5])add('ellipsis','ellipsis-'+i,'overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:'+i,i+' 行省略')
const motion='opacity var(--mu-motion-duration,220ms) ease,transform var(--mu-motion-duration,220ms) ease'
for(const [name,effect,label] of [['fade','','淡入淡出'],['slide-up',';transform:translateY(12px)','向上滑动'],['zoom',';transform:scale(.9)','缩放']]){
  for(const state of ['enter-active','leave-active','enter-from','leave-to']){
    add('transition',name+'-'+state,state.endsWith('active')?'transition:'+motion:'opacity:0'+effect,label+' · '+state)
  }
}
export const utilityCSS=Object.values(classes).flat().map(({name,css})=>'.'+name+' { '+css+'; }').join('\n')+
  '\n@media(prefers-reduced-motion:reduce){'+classes.transition.filter(c=>c.name.endsWith('active')).map(c=>'.'+c.name).join(',')+'{transition:none}}\n'
