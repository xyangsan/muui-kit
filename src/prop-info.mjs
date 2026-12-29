// Shared by the documentation, example controls and declaration generator.
// Presets are suggestions for open inputs. Tokens can be combined in one string.
const registry=new Map()
function define(names,key,description,values,mode='enum',type){
  for(const name of names.split(' ')){
    const id='Mu'+name+'.'+key
    if(registry.has(id))throw Error('Duplicate property '+id)
    registry.set(id,{description,values,mode:values?mode:null,type})
  }
}
export const propInfo=(component,key)=>registry.get(component+'.'+key)
export function validateProps(library){
  for(const id of registry.keys()){
    const [name,key]=id.split('.')
    if(!library[name]?.spec.props.some(([k])=>k===key))throw Error('Unknown property '+id)
  }
}

const sizes={small:'小号',default:'常规',large:'大号'}
const tone={primary:'主要',success:'成功',warning:'警告',danger:'危险',info:'信息'}
const axis={horizontal:'横向',vertical:'纵向'}
const align={left:'左对齐',center:'居中',right:'右对齐'}
const sides={top:'上方',bottom:'下方',left:'左侧',right:'右侧'}
const effects={light:'浅色',dark:'深色'}
const positions=Object.fromEntries(Object.entries(sides).flatMap(([side,label],i)=>[
  [side,label+'居中'],[side+'-start',label+(i<2?'靠左':'靠上')],[side+'-end',label+(i<2?'靠右':'靠下')]
]))
define('ConfigProvider','size','设置后代组件的默认尺寸，组件自身的 size 优先。',sizes)
define('Button ButtonGroup Typography Input InputTag InputNumber Select SelectV2 Cascader CascaderPanel Radio RadioGroup RadioButton Checkbox CheckboxGroup CheckboxButton TimePicker TimeSelect DatePicker DatePickerPanel DateTimePicker Form Tag CheckTag Segmented Descriptions','size',
  '组件尺寸。未指定时继承上层尺寸，最终使用 default。',sizes)
define('Button ButtonGroup Link Tag CheckTag Badge TimelineItem','type','选择组件的语义色。',tone)
define('Button','native-type','按钮在表单中的行为。',{button:'普通按钮',submit:'提交表单',reset:'重置表单'})
define('Typography','type','文字的语义色。',{...tone,secondary:'次要文字'})
define('Typography','variant','决定排版样式和默认标签。',{text:'行内文字',title:'标题',paragraph:'段落',link:'链接'})
define('Typography','level','标题层级，仅在 variant 为 title 时生效。',Object.fromEntries([1,2,3,4,5,6].map(n=>[n,'h'+n])))
define('Typography Link','target','链接的打开位置，也可指定窗口名。',{_self:'当前窗口',_blank:'新窗口',_parent:'父窗口',_top:'顶层窗口'},'preset')
define('Row','gutter','列间距，单位为 px。传入数组时依次设置水平和垂直间距。',null,null,'number | [number, number]')
define('Row','justify','主轴分布方式，支持 CSS justify-content。',{'flex-start':'起点','center':'居中','flex-end':'终点','space-between':'两端对齐','space-around':'两侧等距','space-evenly':'均匀分布'},'preset')
define('Row','align','交叉轴对齐方式，支持 CSS align-items。',{'flex-start':'顶部',center:'居中','flex-end':'底部',stretch:'拉伸',baseline:'基线'},'preset')
define('Container','direction','未指定时根据页头、页脚自动决定排列方向。',axis)
define('Card','shadow','卡片显示阴影的时机。',{always:'始终显示',hover:'悬停时显示',never:'始终隐藏'})
define('Divider','direction','分割线方向。',axis)
define('Divider','content-position','水平分割线上的文字位置。',align)
define('Divider','border-style','线条样式，支持 CSS border-style。',{solid:'实线',dashed:'虚线',dotted:'点线',double:'双线'},'preset')
define('Input','model-value','文本输入值。通过 input 事件写回，格式化时可用 parser 转换。',null,null,'string | number')
define('InputNumber','model-value','绑定数值，清空后返回 null。',null,null,'number | null')
define('InputTag','model-value','按显示顺序保存的标签字符串。',null,null,'string[]')
define('Slider','model-value','单个数值，开启 range 时按下限、上限的顺序传入。',null,null,'number | [number, number]')
define('TimeSelect','model-value','绑定 HH:mm 格式的时间，清空后返回空字符串。',null,null,'string')
define('Cascader CascaderPanel','props','可映射 value、label、children 字段。multiple 启用多选，checkStrictly 允许选中父节点，emitPath 控制是否返回完整路径。',null,null,'{ value?: string, label?: string, children?: string, multiple?: boolean, checkStrictly?: boolean, emitPath?: boolean }')
define('Input','type','textarea 使用多行文本框，其他值传给原生 input。',{text:'单行文本',textarea:'多行文本',password:'密码',search:'搜索',email:'电子邮件',tel:'电话',url:'网址',number:'数字'},'preset')
define('Input','autosize','多行输入框自动增高。可用对象设置最小行数和最大行数。',null,null,'boolean | { minRows?: number, maxRows?: number }')
define('Input','resize','多行输入框允许拖动的方向。',{vertical:'纵向',horizontal:'横向',both:'双向',none:'禁用'})
define('InputNumber','controls-position','controls 开启时的步进按钮位置。空字符串也使用两侧按钮。',{right:'右侧上下箭头',both:'两侧加减号'})
define('TimeSelect','step','选项之间的时间间隔，格式 HH:mm，须大于零。',{'00:15':'15 分钟','00:30':'30 分钟','01:00':'1 小时'},'preset')
for(const [name,type,label] of [['TimePicker','time','时间'],['DatePicker DatePickerPanel','date','日期'],['DateTimePicker','datetime','日期时间']]){
  define(name,'type','选择内容和范围。is-range 也能启用范围选择。',{[type]:'单个'+label,[type+'range']:label+'范围'})
}
define('Upload','accept','可传扩展名或 MIME 类型，多项用英文逗号分隔。file 表示不限制类型。',{file:'任意文件',image:'所有图片','.png,.jpg':'PNG 或 JPG','.pdf,.txt':'PDF 或文本','image/*':'图片 MIME'},'preset')
define('Upload','method','上传请求的 HTTP 方法，取决于上传接口。',{POST:'提交文件',PUT:'写入资源',PATCH:'部分更新'},'preset')
define('Upload','list-type','上传列表的展示方式。',{text:'文件名',picture:'缩略图列表','picture-card':'照片墙'})
define('Upload Avatar Image','fit','图片在指定宽高内的缩放方式。',{cover:'裁切铺满',contain:'完整显示',fill:'拉伸铺满',none:'原始尺寸','scale-down':'仅缩小'})
define('Form','label-position','表单项标签的位置和对齐方式。',{right:'右对齐',left:'左对齐',top:'置顶'})
define('TableColumn','type','列的用途，未设置时渲染数据列。',{default:'数据',selection:'多选',index:'序号',expand:'展开'})
define('TableColumn','fixed','固定到表格的一侧。布尔值用 :fixed 绑定，单写 fixed 等同于 true。建议同时指定 width。',{left:'固定在左侧',right:'固定在右侧',true:'固定在左侧',false:'不固定'},'enum','boolean | string')
define('TableColumn Descriptions DescriptionsItem','align','内容的水平对齐方式。',align)
define('Descriptions DescriptionsItem','label-align','标签的水平对齐方式。',align)
define('Tag CheckTag','effect','标签的背景和边框效果。可选标签选中后应用。',{...effects,plain:'描边'})
define('Progress','type','进度图形。',{line:'直线',circle:'圆环',dashboard:'仪表盘'})
define('Progress','status','状态色，未设置时使用主题色。',{success:'成功',warning:'警告',exception:'异常'})
define('Pagination','layout','按显示顺序用英文逗号连接。开启 show-jumper 后，未指定位置的跳转框追加在末尾。',{total:'总页数',sizes:'页容量',prev:'上一页',pager:'页码',next:'下一页',jumper:'跳转',slot:'默认插槽'},'tokens')
define('TimelineItem','placement','时间戳相对内容的位置。',{top:'上方',bottom:'下方'})
define('Carousel','arrow','左右切换箭头的显示时机。',{hover:'悬停显示',always:'始终显示',never:'隐藏'})
define('Carousel','indicator-position','轮播指示器的显示位置。',{inside:'内部',none:'隐藏'})
define('Toast Notification','type','消息状态。',{info:'信息',success:'成功',warning:'警告',error:'错误'})
define('Notification','position','通知在窗口中的停靠位置。',{'top-right':'右上角','top-left':'左上角','bottom-right':'右下角','bottom-left':'左下角'})
const bubbles='Tooltip Popover Popconfirm Dropdown'
define(bubbles,'placement','浮层相对触发元素的位置。后缀控制沿边缘的对齐方式。',positions)
define(bubbles,'trigger','触发浮层的交互方式。',{click:'点击',hover:'悬停',focus:'聚焦'})
define(bubbles,'arrow-position','箭头在浮层边缘的位置，需开启 show-arrow。',{auto:'自动',start:'起点',center:'居中',end:'终点'})
define(bubbles+' AvatarGroup','effect','浮层配色。',effects)
define(bubbles,'visible','传入布尔值启用受控显示，配合 update:visible 同步状态。',null,null,'boolean')
define('NavMenu','mode','菜单排列方向。',axis)
define('Tabs','tab-position','页签栏相对内容的位置。',sides)
define('Steps Segmented Descriptions','direction','内容排列方向。',axis)
define('Steps','finish-status','已完成步骤的状态色。',tone)
define('Step','status','指定单个步骤的状态色，覆盖按进度计算的状态。',tone)
define('Drawer','direction','从窗口哪一侧进入。',{rtl:'从右向左',ltr:'从左向右',ttb:'从上向下',btt:'从下向上'})
define('Backtop','behavior','滚动方式。系统偏好减少动画时直接定位。',{smooth:'平滑滚动',instant:'立即定位',auto:'跟随 CSS'})
define('Affix','position','固定到滚动容器的哪一侧。',{top:'顶部',bottom:'底部'})
define('SkeletonItem','variant','骨架占位元素形状。',{text:'行内文字',p:'段落',h1:'大标题',h3:'小标题',caption:'说明文字',circle:'圆形',avatar:'头像',image:'图片',button:'按钮',rect:'矩形',range:'滑块'})
define('Image','loading','浏览器的图片加载策略。',{eager:'立即加载',lazy:'延迟加载'})
define('Image ImageViewer','crossorigin','请求图片时的跨域凭据策略。',{anonymous:'匿名','use-credentials':'携带凭据'})
define('Calendar','first-day-of-week','设置每周第一天，0 表示周日。',{0:'周日',1:'周一',2:'周二',3:'周三',4:'周四',5:'周五',6:'周六'})
define('Calendar','controller-type','年月切换方式。',{button:'翻页按钮',select:'年月下拉框'})
define('Avatar AvatarGroup','shape','头像外形。',{circle:'圆形',square:'方形'})
define('Avatar AvatarGroup','size','可用预设尺寸、数字像素值或 CSS 长度。单个头像优先于组设置。',sizes,'preset')
define('AvatarGroup','placement','折叠头像列表的位置。',{top:'上方',bottom:'下方'})
