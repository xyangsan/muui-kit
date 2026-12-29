import apiEnglish from './api-en.json'
import introductions from './component-en.json'
import {english,t} from './locale.mjs'
import * as ui from './controls.js'
import {propInfo} from '../src/prop-info.mjs'
import {classes} from '../src/classes.mjs'
import {toolsPage,toolResults} from './tools.js'
import { createApp, h, ref, render as renderVue, watchEffect } from 'vue'
import { MuTag, MuLink, MuConfigProvider, MuSegmented, MuAvatarGroup, MuAvatar, MuSkeleton, MuDescriptions, MuDescriptionsItem, MuIcon, en, zhCn, version, toast, notification } from 'muui-kit'
import demos from 'all-examples'
import api from 'web-api'
import { examples,styleSections } from './examples.mjs'
import { source } from './source.mjs'
import { guide, chapters, validationHelp } from './manual.js'

const { $, $$, esc, copy, download } = Mu
const names={props:'属性',events:'事件',slots:'插槽',methods:'方法'}
const docs={
  'model-value':'绑定值，支持 v-model 双向同步','update:model-value':'写回绑定值',value:'绑定或选项值',type:'类型',size:'组件尺寸',name:'实例或子项标识',
  multiple:'允许同时选择多个值',clearable:'显示清空操作',filterable:'启用关键词过滤','value-key':'对象值的唯一标识字段',
  'multiple-limit':'可选上限，0 表示不限',disabled:'禁用交互',placeholder:'空值提示',loading:'正在加载',readonly:'只读模式',
  default:'默认内容',prefix:'前置内容',suffix:'后置内容',header:'自定义头部',footer:'自定义底部',empty:'空状态内容',
  label:'显示名称',icon:'图标',before:'操作前',after:'操作后',options:'选项数据',data:'数据源',rules:'字段校验规则',prop:'数据字段路径',
  radius:'局部圆角，可用数字或 CSS 长度',shimmer:'在已有颜色上滚动高亮',speed:'每轮高亮所需秒数',drag:'启用文件拖拽',paste:'聚焦上传区后允许粘贴文件',
  'paste-files':'接收粘贴的文件数组','arrow-position':'箭头沿浮层边缘的对齐方式',placement:'浮层相对于触发元素的方位',
  format:'输入框显示格式','value-format':'绑定值的读写格式','start-placeholder':'起始值提示','end-placeholder':'结束值提示',
  'show-arrow':'显示箭头',height:'高度',width:'宽度',color:'颜色',direction:'排列或展开方向',align:'对齐方式',
  change:'值变化时触发',click:'点击时触发',close:'关闭时触发',clear:'清空时触发',focus:'获得焦点',blur:'失去焦点',
  'visible-change':'面板显示状态改变',select:'选中项目',input:'输入变化',command:'返回菜单项命令',open:'开始打开',
  'selection-change':'返回当前选中行','sort-change':'返回排序列、属性与顺序',validate:'执行或监听表单校验',resetFields:'恢复表单初值',
  clearValidate:'清除错误提示',validateField:'只校验指定字段',setCurrentRow:'设置当前行',toggleRowSelection:'切换指定行的选择状态',
  'show-overflow-tooltip':'溢出时显示完整内容',teleported:'将浮层挂到指定容器',destroyOnClose:'关闭后释放子树',
  'show-close':'显示关闭按钮','close-on-click-modal':'点击遮罩关闭','close-on-press-escape':'允许 Esc 关闭',
  'row-key':'行的唯一标识',filter:'过滤可见节点',getCheckedKeys:'读取选中的键',setCheckedKeys:'更新选中的键',
  'node-key':'唯一节点字段',active:'当前步骤',gutter:'列间隔，单位 px',offset:'偏移量',span:'占用的栅格数',
  'page-size':'每页记录数','current-page':'当前页码，从 1 开始','pager-count':'最大可见页码数',total:'记录总数',
  'max-size':'单个文件大小上限，单位 MB','file-list':'上传文件列表，可用 v-model:file-list 同步','auto-upload':'配置上传地址或自定义请求后，选择文件即上传',
  'http-request':'自定义请求，可返回 Promise 或调用 onSuccess 和 onError','before-upload':'上传前校验，返回 false 中止','before-remove':'移除前检查，返回 false 保留文件',
  'filter-method':'自定义筛选回调','remote-method':'输入关键词后调用远程查询','allow-create':'允许从搜索词新建选项','collapse-tags':'折叠超出的多选标签',
  'controls-position':'right 为内部上下箭头，both 为左右加减按钮','step-strictly':'限制数值为步长的整数倍',precision:'保留小数位数',
  'disabled-date':'接收日期，返回 true 时禁用该天','show-summary':'在表格底部显示汇总行','summary-method':'接收 columns 和 data，返回每列的汇总内容',
  'show-checkbox':'启用勾选框','check-strictly':'父子节点独立勾选','default-expand-all':'默认展开全部节点','default-checked-keys':'默认选中节点的键数组',
  'tab-remove':'请求关闭页签，参数为页签名称','before-leave':'切换前校验，可返回 Promise','destroy-on-close':'关闭后销毁面板内容',
  'update:file-list':'同步文件列表','update:page-size':'同步每页条数','update:current-page':'同步当前页码',duration:'持续时间，单位毫秒，0 表示持续显示',
  'show-alpha':'支持调整透明度',predefine:'预设色值列表',autosize:'多行输入根据内容调整高度，可传 minRows 和 maxRows',
  toSVG:'取得当前 SVG 标记',submit:'开始上传',abort:'取消指定上传',clearFiles:'清空文件列表',next:'切到下一项',prev:'切到上一项'
}
Object.assign(docs,{
  filters:'表头筛选选项数组，每项含 text 和 value','sort-method':'接收两行数据，返回用于排序的数值',
  max:'最大值',min:'最小值','is-dot':'仅显示圆点',hidden:'隐藏角标','show-zero':'计数为零时仍显示',
  'line-style':'边框线型，如 solid、dashed、dotted',separator:'相邻层级之间的分隔符',to:'链接地址或含 path 的对象',href:'跳转地址',
  'native-type':'原生按钮用途，可选 button、submit、reset',plain:'浅色背景',round:'胶囊圆角',circle:'圆形图标按钮',text:'文字内容或文字按钮模式',
  autofocus:'挂载后自动聚焦',shadow:'阴影显示时机，可选 always、hover、never','body-style':'正文区域的样式对象',collapsible:'允许折叠正文',
  collapsed:'是否收起，可用 v-model:collapsed 同步',autoplay:'自动切换轮播项',interval:'自动切换间隔，单位毫秒','initial-index':'首屏索引，从 0 开始',
  loop:'从末项循环回到首项','pause-on-hover':'指针悬停时暂停播放',arrow:'箭头显示策略，hover、always 或 never','indicator-position':'设为 none 隐藏指示器',
  props:'字段名映射与选择行为配置','show-all-levels':'显示完整父级路径',checked:'选中状态，支持 v-model:checked',indeterminate:'部分选中状态',
  xs:'小于 768px 时所占栏数',sm:'从 768px 起所占栏数',md:'从 992px 起所占栏数',lg:'从 1200px 起所占栏数',xl:'从 1920px 起所占栏数',
  tag:'渲染使用的 HTML 标签',accordion:'每次仅展开一个面板',title:'标题文字',locale:'语言文案对象，内置 zhCn 和 en','z-index':'浮层堆叠层级',
  'is-range':'成对选择起止值','range-separator':'起止值之间的分隔文本','disabled-hours':'返回禁用小时数组','disabled-minutes':'接收小时，返回禁用分钟数组',
  'disabled-seconds':'接收小时和分钟，返回禁用秒数组',shortcuts:'快捷项数组，含 text 和 value，value 可为函数',modal:'显示遮罩',
  'before-close':'关闭前调用，执行 done() 继续关闭',fullscreen:'占满可用视口',draggable:'允许拖动','content-position':'文字位置，可选 left、center、right',
  'border-style':'分割线的 CSS 线型',resizable:'允许拖动分隔条或用方向键调整尺寸','min-size':'允许缩小至的最小尺寸，单位 px',
  trigger:'触发方式，可选 click、hover、focus',effect:'外观风格',content:'提示正文','show-after':'悬停后等待的毫秒数','hide-after':'移出后等待的毫秒数',
  visible:'显示状态，可用 v-model:visible 同步','hide-on-click':'执行命令后自动关闭',divided:'在该项上方添加分隔线',
  model:'与字段路径对应的表单数据','label-position':'标签位置，可选 left、right、top','label-width':'标签区域宽度','show-message':'显示校验错误',inline:'横向排列表单项',
  'scroll-to-error':'校验失败时滚动至错误字段',required:'启用必填校验',error:'外部指定的错误提示',stroke:'图标描边宽度',spin:'持续旋转',rotate:'旋转角度',
  maxlength:'允许输入的最大字符数',minlength:'最小字符数',rows:'多行输入的初始行数','show-word-limit':'显示当前字数与上限','show-password':'显示密码可见性开关',
  'prefix-icon':'输入区前方的图标名称','suffix-icon':'输入区后方的图标名称',formatter:'格式化界面显示值',parser:'将输入内容转换为绑定值',step:'每次调整的间距',
  controls:'显示步进按钮',length:'验证码位数',mask:'遮蔽已输入数字',justify:'主轴对齐方式',underline:'显示下划线',target:'链接打开位置',background:'背景样式',
  index:'菜单项唯一标识','default-active':'默认选中的菜单项','default-openeds':'初始展开的菜单标识数组','unique-opened':'展开一项时关闭其他分支',collapse:'收起导航栏',mode:'导航方向，可选 horizontal、vertical',
  'page-sizes':'每页条数选项数组','page-count':'总页数，优先于 total 推算值',layout:'用逗号分隔 total、prev、pager、next、sizes、jumper、slot','hide-on-single-page':'仅有一页时隐藏',
  'confirm-button-text':'确认按钮文字','cancel-button-text':'取消按钮文字',percentage:'百分比，范围 0 至 100',status:'当前状态','stroke-width':'进度条粗细','show-text':'显示进度文字',
  'allow-half':'支持半分','show-score':'显示数字分值',texts:'各级评分的说明数组',remote:'由远程查询提供结果','max-collapse-tags':'折叠前可见的标签数量','collapse-tags-tooltip':'悬停时显示全部选中项',
  range:'同时选择上下限','show-stops':'在轨道上显示步长刻度','format-tooltip':'将数值转换为可读标签','show-value':'在轨道旁显示数值',
  description:'步骤说明','finish-status':'已完成步骤的语义颜色','align-center':'使步骤标题居中',clickable:'允许点击或用回车键跳转',
  'inline-prompt':'把状态文案放入开关内部','active-text':'开启时的文案','inactive-text':'关闭时的文案','active-value':'开启时写入的值','inactive-value':'关闭时写入的值',
  'before-change':'切换前校验，支持异步返回布尔值',closable:'显示移除操作',lazy:'首次激活后才挂载内容',columns:'列配置数组，与列子组件二选一',
  stripe:'交替显示行底色',border:'显示列分隔线','max-height':'超过该高度后内部滚动','row-height':'虚拟列表中每行的像素高度','empty-text':'无记录时显示的文字',
  'highlight-current-row':'高亮当前行','show-header':'显示列标题','min-width':'最小列宽',sortable:'点击列头切换排序',selectable:'接收行和索引，返回是否可选',
  'reserve-selection':'数据切换后按 row-key 保留勾选',stretch:'让标题均分可用空间','tab-position':'页签栏位置，可选 top、bottom、left、right',addable:'显示新增页签入口',
  start:'最早的选项时间',end:'最晚的选项时间','min-time':'可选择时间下界','max-time':'可选择时间上界',reverse:'反转节点顺序',timestamp:'时间文案',hollow:'使用空心节点',
  'hide-timestamp':'隐藏时间',message:'消息正文',grouping:'合并重复消息并更新次数',titles:'左右两栏的标题数组','filter-placeholder':'筛选框的空值提示',
  'default-expanded-keys':'初始化时展开的节点标识','filter-node-method':'按关键词和节点数据决定是否保留','highlight-current':'高亮当前节点','current-node-key':'当前节点的标识',
  'item-size':'虚拟节点行高，单位 px',truncated:'单行溢出显示省略号','line-clamp':'文字最多显示的行数',action:'文件上传地址',method:'HTTP 请求方法',
  headers:'请求头对象',limit:'文件数量上限',accept:'image 接收图片，file 不限类型。可组合扩展名或 MIME，如 .jpg,.png,application/pdf','list-type':'text 文件列表、picture 图片列表、picture-card 照片墙','show-file-list':'显示已选文件列表'
})
const eventDocs={
  'filter-change':'返回当前筛选条件，键为列字段名',
  'update:collapsed':'写回卡片折叠状态','collapse-change':'折叠状态改变后返回布尔值','expand-change':'展开路径或展开行改变','update:checked':'写回选中状态',
  pick:'点击色块，返回色值','active-change':'实时返回调色结果','calendar-change':'暂存选择发生变化，返回日期数组','panel-change':'日历翻页后返回当前月',
  opened:'打开动画结束',closed:'关闭动画结束','update:size':'同步新的抽屉尺寸','resize-start':'调整前的尺寸',resize:'调整过程中的尺寸，单位 px','resize-end':'调整结束时的尺寸',
  'update:visible':'同步浮层可见性',show:'显示时触发',hide:'隐藏时触发',reset:'原生重置后触发',keydown:'返回键盘事件',finish:'输入达到指定位数时返回验证码',
  'add-tag':'返回新增标签','remove-tag':'返回被删除的标签','size-change':'每页数量变更','current-change':'当前项变更','prev-click':'返回上一页页码','next-click':'返回下一页页码',
  confirm:'用户确认操作',cancel:'用户取消操作',hover:'返回悬停分值','end-reached':'下拉列表滚动到底部','update:active':'写回当前步骤索引','step-click':'点击可用步骤时返回索引',
  'change-error':'切换前的异步检查抛出错误','select-all':'批量选择后返回行数组','row-click':'点击行，返回 row、event','cell-click':'点击单元格，返回 row、column、event',
  scroll:'容器滚动时返回原生事件','tab-change':'激活项变化后返回名称','tab-click':'点击页签时返回页签信息和事件','tab-add':'请求新增页签',
  'left-check-change':'左侧勾选的键数组','right-check-change':'右侧勾选的键数组','node-click':'点击节点，返回 data 和 node',check:'勾选后返回节点数据及选择详情',
  'check-change':'勾选状态改变，返回节点和布尔值','node-expand':'展开时返回数据和节点','node-collapse':'折叠时返回数据和节点','node-drop':'拖放时返回源节点数据和目标数据',
  preview:'请求预览文件',remove:'移除后返回文件与剩余列表',success:'上传成功，返回响应、文件和列表',error:'上传失败，返回错误、文件和列表',progress:'接收进度信息、文件和列表',
  exceed:'超过数量限制，返回新文件和已选文件',submit:'提交表单，接收原生事件',validate:'返回字段路径、是否通过与错误信息'
}
const methodDocs={
  setFilter:'按列字段设置筛选值',clearFilter:'清除指定列筛选，省略参数时清除全部',getFilters:'读取筛选条件',
  toggle:'切换状态',setActiveItem:'按索引或名称切换轮播项',pause:'暂停自动播放',play:'解除播放暂停',getCheckedNodes:'获取已选节点',
  togglePopperVisible:'切换级联面板',setActiveNames:'设置展开项名称',show:'显示组件',hide:'收起组件',handleOpen:'打开浮层',handleClose:'关闭浮层',
  resetPosition:'重置对话框拖动位置',resizeTo:'将抽屉调整至指定像素尺寸',scrollToField:'滚动到指定字段',getField:'获取字段实例',resetField:'恢复字段初值并清除错误',
  increase:'增加一个步长',decrease:'减少一个步长',updateActiveIndex:'按 index 高亮菜单项',goTo:'跳转到可用步骤，索引从零开始',
  clearSelection:'取消所有勾选',getSelectionRows:'读取选中行数组',toggleAllSelection:'切换当前页的勾选状态',toggleRowExpansion:'切换指定行展开状态',
  clearSort:'清除当前排序',sort:'按属性排序，order 可选 ascending、descending',scrollTo:'滚动到指定位置',setScrollTop:'设置垂直偏移',setScrollLeft:'设置水平偏移',
  scrollToRow:'按行索引滚动',setActive:'尝试激活指定页签',clearQuery:'清空 left 或 right 一侧的搜索词',getNode:'按键查找节点',setCheckedNodes:'通过节点数据设置勾选',
  setChecked:'设置单个节点的勾选状态',getCurrentNode:'获取当前节点数据',getCurrentKey:'获取当前节点标识',setCurrentKey:'按标识设置当前节点',setCurrentNode:'按数据设置当前节点',
  getHalfCheckedKeys:'读取半选节点标识',getHalfCheckedNodes:'读取半选节点数据',setExpandedKeys:'设置展开节点的键数组',scrollToNode:'滚动到指定节点',
  handleStart:'向列表添加原始文件',handleRemove:'移除指定文件',focus:'聚焦控件',blur:'移出焦点',select:'选中全部输入文本',clear:'清空当前值'
}
const slotDocs={
  content:'自定义正文',separator:'自定义分隔内容',toggle:'自定义折叠箭头，接收 { collapsed, toggle }',title:'标题模板',dropdown:'放置菜单和菜单项',
  error:'自定义校验提示，接收 { error }',prepend:'输入区前置内容',append:'尾部追加内容','increase-icon':'增加按钮图标','decrease-icon':'减少按钮图标',
  tag:'自定义已选标签',reference:'触发浮层的元素',actions:'自定义操作，接收 { confirm, cancel }',score:'自定义评分结果，接收 { value }',
  output:'自定义数值，接收 { value }',description:'步骤说明模板','active-action':'开启状态的滑块图标','inactive-action':'关闭状态的滑块图标',
  active:'开启状态内容',inactive:'关闭状态内容',cell:'自定义单元格，接收 { row, column, $index }','header-cell':'表头模板，接收 { column, columnIndex }',
  'add-icon':'新增页签按钮图标',dot:'替换时间线节点','left-footer':'左栏底部','right-footer':'右栏底部','left-empty':'左栏空状态','right-empty':'右栏空状态',
  item:'子项模板',trigger:'自定义文件选择入口',tip:'上传提示文案'
}
const scoped={
  'MuTree.item':'自定义树节点，接收 { node, data }','MuTabs.header':'页签标题，接收 { index, label, name }',
  'MuOptions.item':'选项内容，接收 { option }','MuTableColumn.default':'单元格内容，接收 { row, column, $index }',
  'MuCollapseItem.header':'标题，接收 { isActive }','MuCollapseItem.icon':'箭头，接收 { isActive }',
  'MuCollapseItem.value':'标题右侧信息，接收 { isActive }','MuUpload.file':'自定义文件项，接收 { file }',
  'MuTableColumn.filter':'自定义筛选控件，接收 { column, value, change, clear }',
  'MuRate.icon':'自定义评分图标，接收 { index, active, value }','MuSelect.tag':'自定义多选内容，接收 { value, removeTag }',
  'MuSelectV2.tag':'自定义多选内容，接收 { value, removeTag }','MuInputTag.tag':'自定义标签，接收 { value, index }',
  'MuStep.icon':'步骤图标，接收 { index, active }','MuCard.header':'标题区，接收 { collapsed, toggle }',
  'MuFormItem.label':'字段标题，接收 { label }','MuTableColumn.header':'列标题，接收 { column, $index }',
  'MuTooltip.content':'自定义提示正文','MuIcon.default':'未找到图标时的替代内容'
}
function description(component,key,tab){
  const name=key.split('(')[0]
  const details={
    MuUpload:{width:'图片缩略图宽度，数字单位为 px，普通文件不受影响',height:'图片缩略图高度，数字单位为 px，普通文件不受影响',preview:tab==='events'?'点击图片或文件名，返回文件与列表':'点击图片打开预览，可传 false 关闭',directory:'选择整个目录，file.path 保存相对路径。拖入文件夹需要浏览器支持目录读取','with-credentials':'跨域上传时附带凭据','hide-on-limit':'到达上限后隐藏添加按钮，移除文件后恢复',reject:'文件类型未通过 accept 检查，返回被拒文件和 accept',thumbnail:'自定义图片，接收 file、index、remove、preview',open:'打开文件选择器',fit:'缩略图填充模式，例如 cover、contain'},
    MuPagination:{total:'记录条数，页面显示计算后的总页数','show-jumper':'是否显示前往指定页的输入框。默认在页码右侧',layout:'按顺序组合 total、sizes、prev、pager、next、slot、jumper'},
    MuTableColumn:{fixed:'true 或 left 固定在左侧，right 固定在右侧。建议同时指定 width'},
    MuInput:{resize:'多行文本拖拽方向，支持 vertical、none、horizontal、both'},
    MuNotification:{position:'top-right、top-left、bottom-right 或 bottom-left',duration:'停留毫秒数，0 表示手动关闭',offset:'距离窗口上方或下方的像素数'},
    MuCalendar:{'first-day-of-week':'0 为周日，1 为周一','date-cell':'自定义日期，接收 date 和 data，含 day、type、isSelected',selectDate:'切换 prev-month、next-month、prev-year、next-year 或 today',pickDay:'选中指定日期','panel-change':'月份切换时返回新月份'},
    MuImage:{'preview-src-list':'点击后按数组顺序预览图片','initial-index':'首次预览的图片索引，从 0 开始',lazy:'由浏览器延迟加载图片',viewer:'附加在默认工具栏末尾，接收 index、close 等控制方法',showPreview:'打开指定索引的图片',closePreview:'退出图片预览','zoom-rate':'每次缩放的倍率','min-scale':'最小缩放比例','max-scale':'最大缩放比例',infinite:'首尾循环切换','hide-on-click-modal':'点击预览背景关闭'},
    MuBacktop:{target:'滚动容器的选择器或 DOM 节点，默认窗口','visibility-height':'滚动达到该像素值后显示',behavior:'smooth 平滑滚动或 instant 立即滚动',scrollToTop:'滚动到容器顶部'},
    MuAffix:{target:'限制固定范围的容器选择器或元素',position:'固定到 top 或 bottom',offset:'离边缘的像素数',update:'重新计算固定位置',updateRoot:'重新查找滚动容器',scroll:'返回 scrollTop 与 fixed'},
    MuSegmented:{props:'自定义 label、value 和 disabled 字段名',block:'填满容器宽度',default:'选项模板，接收 item、value、label、index'},
    MuSkeleton:{rows:'每组占位行数',template:'自定义骨架内容，接收 index',count:'骨架重复次数',animated:'启用高亮动画'},
    MuSkeletonItem:{variant:'支持 text、circle、image、button 和 h1'},
    MuDescriptions:{column:'每行列数，窄屏下自动转为单列',direction:'horizontal 左右布局或 vertical 上下布局'},
    MuDescriptionsItem:{span:'当前字段占用列数','label-align':'标签对齐方式'},
    MuPageHeader:{back:'点击返回按钮',breadcrumb:'面包屑区域',extra:'页头右侧操作'},
    MuAvatar:{shape:'circle 圆形或 square 方形',size:'头像尺寸，数字单位为 px','src-set':'不同像素密度的图片来源',default:'无图片或加载失败时的内容'}
  }
  const advanced={
    MuRow:{gutter:'水平与垂直间距，单位 px。支持数字或 [水平, 垂直] 数组',wrap:'总栏数超过 24 时自动换行',justify:'主轴排列，如 center、space-between',align:'交叉轴对齐，如 center、stretch',tag:'外层 HTML 标签'},
    MuCol:{span:'占用 1 至 24 栏，默认整行',offset:'左侧空出 0 至 23 栏',order:'同一行内的排列顺序',xs:'小于 768px',sm:'从 768px 起',md:'从 992px 起',lg:'从 1200px 起',xl:'从 1920px 起'},
    MuTypography:{variant:'text 普通文本、title 标题、paragraph 段落、link 链接',level:'标题层级 1 至 6',tag:'覆盖默认语义标签',type:'primary、secondary、success、warning、danger',strong:'强调文字',italic:'斜体',underline:'下划线',delete:'删除线',keyboard:'按键样式',mark:'高亮标记',code:'行内代码',ellipsis:'单行超出省略',expandable:'内容溢出后显示展开与收起按钮',expanded:'可通过 v-model:expanded 控制展开状态','update:expanded':'展开或收起时写回布尔值，支持 v-model:expanded',editable:'原位编辑，Enter 保存，Esc 取消',copyable:'复制完整文字到剪贴板','copy-icon':'复制操作，接收 copied','edit-icon':'自定义编辑图标',expand:tab==='slots'?'操作文字，接收 expanded':'切换展开状态时返回布尔值',copy:tab==='events'?'复制成功后返回文字':'将完整内容复制到剪贴板','copy-error':'无法访问剪贴板时返回错误','edit-start':'开始编辑时返回原文',edit:'进入编辑并聚焦',save:'保存草稿并更新绑定值',cancel:'放弃草稿并退出编辑',toggle:'切换展开状态'},
    MuNotification:{'model-value':'控制显示，关闭时写回 false',message:'正文文本或 VNode，default 插槽优先',type:'info、success、warning、error',progress:'是否在底部显示剩余时间条','pause-on-hover':'悬停暂停，移开后按剩余时间继续','close-icon':'关闭按钮图标名',actions:'操作区，接收 close、pause 和 resume',default:'通知正文，可通过 close 关闭','custom-class':'追加到单条通知的类名','append-to':'挂载容器，支持选择器或 DOM 节点',open:'通知挂载时触发',pause:'暂停自动关闭计时',resume:'从剩余时间继续',close:'关闭当前通知'},
    MuPageHeader:{'show-back':'显示返回入口，可配合 disabled 禁用',content:'当前页面标题，支持同名插槽',extra:'操作区，接收 back 方法',default:'页头下方的摘要内容',back:tab==='events'?'点击返回或调用 back 时触发':'触发返回事件',focus:'聚焦返回按钮'},
    MuSegmented:{'aria-label':'为整组选项提供可访问名称',name:'表单提交字段名','validate-event':'切换选项或失焦时触发表单校验',default:'接收 item、label、value、index、selected 和 disabled',focus:'聚焦选中项或首个可用项',blur:'焦点离开整组选项',direction:'horizontal 或 vertical，方向键自动跳过禁用项'},
    MuBacktop:{'show-progress':'沿按钮描绘滚动进度环',default:'按钮内容，接收 progress 百分数',scroll:'接收 { scrollTop, progress }',update:'内容高度变化后重新计算进度与可见性',bottom:'离窗口底部的像素数',right:'离窗口右侧的像素数'},
    MuAffix:{teleported:'固定时将内容移到 append-to 指定的容器','append-to':'挂载目标，默认为 body',default:'接收 fixed，表示当前是否固定',change:'固定状态变化时返回布尔值',disabled:'暂时恢复正常布局'},
    MuSkeleton:{throttle:'毫秒数，或 { leading, trailing, initVal } 分别控制延迟显示、延迟隐藏与初始可见性',default:'加载完成后的真实内容，接收 loading','visible-change':'骨架实际显示状态改变时返回布尔值'},
    MuSkeletonItem:{variant:'text、p、h1、h3、caption、circle、avatar、image、button、rect、range',default:'替换默认的占位内容，可放入图标'},
    MuDescriptions:{extra:'标题右侧的补充文本，插槽优先','label-align':'所有标签的默认对齐方式',align:'所有内容的默认对齐方式'},
    MuDescriptionsItem:{rowspan:'跨行数，小屏单列时恢复为一行','min-width':'内容最小宽度','class-name':'内容元素的 CSS 类','label-class-name':'标签元素的 CSS 类',default:'字段内容，接收 label、index',label:tab==='slots'?'自定义标签，接收 label、index':'字段名称'},
    MuCalendar:{range:'[开始日期, 结束日期]，支持同月或相邻两月，自动补全首尾周','controller-type':'button 通过按钮翻月，select 使用年月选择器',formatter:'(数值, year 或 month) => 下拉选项文字','show-adjacent':'显示上月和下月的补位日期',header:'接收 date、selectedDay、selectDate 与 pickDay','date-cell':'接收 date 和 data，含 day、type、isSelected、isToday、disabled',calculateValidatedDateRange:'返回对齐首尾周的日期数组，超出两个月返回空数组',getSelectedDay:'返回当前选中日期的副本','disabled-date':'接收 Date，返回 true 禁止选择该日'},
    MuAvatar:{size:'small、default、large、数字或 CSS 长度，优先于组合尺寸',background:'背景色，支持 CSS 颜色值',default:'缺少图片或加载失败时显示，接收 failed 和 reload',reload:'重试当前头像图片'},
    MuAvatarGroup:{size:'组内默认头像尺寸',shape:'circle 或 square',overlap:'相邻头像的重叠宽度','collapse-avatars':'将额外成员合并到数量按钮','max-collapse-avatars':'折叠前可见的成员数','collapse-avatars-tooltip':'悬停或聚焦时显示其余头像',collapse:'折叠按钮，接收 count','collapse-click':'点击时返回折叠数量',effect:'折叠面板使用 light 或 dark',placement:'top 或 bottom',show:'展开隐藏成员',hide:'关闭成员浮层',default:'按顺序放置 mu-avatar 子组件'},
    MuImage:{'preview-teleported':'将图片查看器挂载到 body','scroll-container':'配合 lazy 使用，指定元素或选择器',loading:'原生加载策略 eager 或 lazy',reload:'重试加载当前图片',error:tab==='slots'?'加载失败占位，接收 reload':'图片加载失败时触发'},
    MuImageViewer:{viewer:'在默认工具栏末尾附加内容，接收与 toolbar 相同的参数','url-list':'按浏览顺序传入图片地址数组',teleported:'挂载到 body，关闭后可原地渲染'}
  }
  const media={'show-progress':'预览多张图片时显示当前位置','close-on-press-escape':'允许 Esc 关闭预览',crossorigin:'原生跨域模式 anonymous 或 use-credentials',toolbar:'替换工具栏，接收 activeIndex、scale、prev、next、setActiveItem、zoomIn、zoomOut、rotate、reset、close',progress:'进度文案插槽，接收 activeIndex 和 total','viewer-error':'预览失败占位，接收 src 与 activeIndex',setActiveItem:'按索引切换图片，第一张的索引为 0',prev:'查看上一张',next:'查看下一张',reset:'恢复图片比例、位置与旋转角度',zoomIn:'按倍率放大图片',zoomOut:'按倍率缩小图片',zoom:'缩放时返回当前比例',rotate:tab==='events'?'旋转后返回角度':'顺时针旋转，默认 90 度',show:'打开查看器时返回图片索引',switch:'切换后返回当前图片索引',src:'图片地址',fit:'cover、contain、fill、none 或 scale-down',alt:'图片的替代文本',load:'图片加载完成时触发'}
  if(advanced[component.name]?.[name])return advanced[component.name][name]
  if(['MuAvatar','MuImage','MuImageViewer'].includes(component.name)&&media[name])return media[name]
  if(component.name==='MuImageViewer'&&details.MuImage[name])return details.MuImage[name]
  if(details[component.name]?.[name])return details[component.name][name]
  if(tab==='events'&&eventDocs[key])return eventDocs[key]
  if(tab==='methods'&&methodDocs[name])return methodDocs[name]
  if(tab==='slots')return scoped[component.name+'.'+key]||slotDocs[key]||docs[key]||''
  if(component.name==='MuTableColumn'&&key==='filter-method')return '接收筛选值、行数据和列配置，返回是否保留'
  if(component.name==='MuDrawer'&&key==='max-size')return '允许调整的最大像素尺寸'
  if(component.name==='MuDrawer'&&key==='size')return '横向抽屉的宽度或纵向抽屉的高度'
  return docs[key]||docs[name]||''
}
function usage(section,key){
  if(section==='slots')return `<template #${key}>…</template>`
  if(section==='events')return `@${key}="handleEvent"`
  return 'instance.value.'+key
}
const kinds={enum:'enum',preset:'常用值',tokens:'可组合'}
function typeCell(kind,info,def){
  const type=h('code',info?.type||kind)
  if(!info?.values)return type
  return [
    h('div',{class:'v-type'},[type,h(MuTag,{size:'small',type:info.mode==='enum'?'primary':'info'},()=>t(kinds[info.mode]))]),
    h('dl',{class:'v-values'},Object.entries(info.values).map(([value,label])=>
      h('div',{class:{'is-default':value===def}},[h('dt',[h('code',value)]),h('dd',t(label))])))
  ]
}
function reference(root,page){
  if(page==='styles'){
    const catalog=Object.entries(styleSections).flatMap(([id,[label]])=>classes[id].map(c=>({...c,label})))
    root.innerHTML='<header><div data-heading="2" data-label="内置类名"></div><div data-search></div></header><div class="mu-api-scroll"></div>'
    function update(q){
      const query=q.trim().toLowerCase()
      const rows=catalog.filter(c=>(c.name+c.description+c.label+c.css).toLowerCase().includes(query))
      const scroll=$('.mu-api-scroll',root)
      scroll.innerHTML=rows.length?'<table><thead><tr>'+['类名','分类','用途','CSS'].map(k=>'<th>'+t(k)+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(c=>'<tr><td><code>'+c.name+'</code></td><td>'+t(c.label)+'</td><td>'+c.description+'</td><td><code>'+c.css+'</code></td></tr>').join('')+'</tbody></table>':'<div class="v-empty">没有匹配的类名</div>'
      scroll.scrollTop=0
    }
    update('')
    const search=ui.search($('[data-search]',root),'筛选类名或分类',update)
    const refresh=()=>update($('input',root).value)
    document.addEventListener('mu-language',refresh)
    return ()=>{document.removeEventListener('mu-language',refresh);search.dispose()}
  }
  const components=api.filter(c=>c.page===page||(page==='button'&&c.page==='config'))
  let selected=components[0],tab='props',query=''
  root.innerHTML=`<header><div data-heading="2" data-label="组件 API"></div><code></code><span data-copy-label></span></header>
    <div class="v-api-components"></div>
    <div class="mu-api-panel">
      <div class="v-api-bar"><div class="mu-api-tabs" role="tablist" aria-label="API 分类"></div>
        <div data-search></div></div>
      <div role="tabpanel" class="mu-api-scroll"></div>
    </div>`
  const panel=$('[role=tabpanel]',root)
  const uncopy=ui.buttons($('[data-copy-label]',root),[['',{'aria-label':t('复制标签名'),'data-copy-api':'',class:'mu-icon-btn'},'copy']])
  function render(){
    $('header code',root).textContent='<'+selected.tag+'>'
    for(const button of $$('[data-spec]',root))button.setAttribute('aria-pressed',String(button.dataset.spec===selected.name))
    for(const b of $$('[role=tab]',root)){
      b.setAttribute('aria-selected',String(tab===b.dataset.tab))
      b.tabIndex=tab===b.dataset.tab?0:-1
      $('small',b).textContent=selected[b.dataset.tab].length
    }
    const header=(tab==='props'?['属性','类型 / 可选值','默认值']:[names[tab],'调用方式']).map(k=>t(k))
    const rows=[]
    for(const item of selected[tab]){
      const [key,kind,def]=Array.isArray(item)?item:[item]
      const info=tab==='props'?propInfo(selected.name,key):null
      const label=key.split('(')[0]
      const translated=tab==='props'&&apiEnglish.overrides[selected.name]?.[label]||apiEnglish[tab][label]
      const desc=t(info?.description||description(selected,key,tab),translated)
      const terms=[key,desc,translated,info?.type||kind,def,kinds[info?.mode],...Object.entries(info?.values||{}).flat().flatMap(v=>[v,t(v)])]
      if(!terms.join(' ').toLowerCase().includes(query))continue
      rows.push(h('tr',{key,'data-api-key':key},[
        h('td',[h('code',key),desc&&h('p',desc)]),
        h('td',tab==='props'?typeCell(kind,info,def):h('code',usage(tab,key))),
        tab==='props'&&h('td',[h('code',def)])
      ]))
    }
    renderVue(rows.length?h('table',{'data-section':tab},[
      h('thead',[h('tr',header.map(t=>h('th',t)))]),h('tbody',rows)
    ]):h('div',{class:'v-empty'},query?t('没有匹配的 API'):t('此组件暂无单独的'+names[tab]+'接口','No '+t(names[tab]).toLowerCase()+' for this component.')),panel)
    panel.scrollTop=0
    panel.scrollLeft=0
  }
  const unspec=ui.buttons($('.v-api-components',root),components.map(c=>[c.name,{'data-spec':c.name}]))
  const untabs=ui.buttons($('.mu-api-tabs',root),Object.entries(names).map(([k,v])=>[v,{role:'tab','data-tab':k}]))
  const input=ui.search($('[data-search]',root),'搜索属性、类型或可选值',v=>{query=v.toLowerCase().trim();render()})
  root.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.hasAttribute('data-copy-api'))return copy(selected.tag)
    if(button.dataset.spec){
      selected=components.find(c=>c.name===button.dataset.spec)
      tab='props'
    }else if(button.dataset.tab)tab=button.dataset.tab
    else return
    query='';input.set('')
    render()
  }
  root.onkeydown=e=>{
    if(!e.target.matches('[role=tab]'))return
    const tabs=$$('[role=tab]',root),i=tabs.indexOf(e.target)
    const n={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key]
    if(n==null)return
    e.preventDefault();tabs[n].click();tabs[n].focus()
  }
  render()
  document.addEventListener('mu-language',render)
  return ()=>{document.removeEventListener('mu-language',render);renderVue(null,panel);uncopy();unspec();untabs();input.dispose()}
}

function exampleView(stage,page,glyph,active,index){
  let app,instance,stop,code='',gallery,searchName=glyph
  const isGallery=page==='icon'&&active.title==='图标设置'
  const hash='#'+page+'/demo-'+(index+1)
  stage.id=hash.slice(1)
  stage.className='v-example'+(active.basic?' is-basic':'')
  stage.dataset.example=active.i
  stage.innerHTML=`<header class="v-caption"></header>
    <div class="mu-playground">
      <div class="mu-workspace"><div class="mu-demo-pane">
        <div class="mu-board"><div class="v-live"></div></div>
        <div class="mu-readout" hidden><span>绑定值</span><code></code></div>
      </div>
      <aside class="mu-settings"><div data-heading="3" data-label="示例设置" data-icon="sliders"></div><div class="mu-options"></div></aside></div>
      <div class="mu-playbar"></div>
      <pre id="code-${active.i}" class="mu-code" hidden tabindex="0"></pre>
    </div>`
  const live=$('.v-live',stage),options=$('.mu-options',stage),pre=$('pre',stage),result=$('.mu-readout',stage)
  let unmountSettings
  const cleanup=()=>{stop?.();unmountSettings?.();app?.unmount()}
  let background=[]
  const expand=on=>{
    if(on===toolbar.expanded.value)return
    if(on){
      background=$$('.mu-bar,#sidebar,.v-detail>:not(.v-play),.v-play>.v-example,.v-caption')
        .filter(el=>el!==stage&&!el.inert)
      for(const el of background)el.inert=true
    }else{
      for(const el of background)el.inert=false
      background=[]
    }
    toolbar.expanded.value=on
    $('.mu-playground',stage).classList.toggle('is-expanded',on)
    document.body.classList.toggle('mu-expanded',on)
    $('[data-vexpand]',stage).focus({preventScroll:true})
  }
  const escFull=e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&$('.is-expanded',stage)&&!$('.muui-overlay:not([hidden]),dialog[open],.muui-panel'))expand(false)
  }
  function mount(){
    cleanup()
    const example=active
    const child=ref()
    app=createApp({setup:()=>()=>h(MuConfigProvider,{locale:english()?en:zhCn},()=>h(demos[example.i],{ref:child}))})
    app.mount(live)
    instance=child.value
    unmountSettings=ui.settings(options,example,instance)
    if(isGallery&&MuIcons.names.includes(searchName))instance.name=searchName
    searchName=undefined
    stop=watchEffect(()=>{
      const values=Object.fromEntries(Object.keys(example.state).map(key=>[key,instance[key]]))
      const key=['value','model','files','selected','checked','active','current','page','open','percentage','count'].find(k=>k in values)
      result.hidden=!key||example.basic&&['drawer','dialog'].includes(page)
      if(key){
        const value=values[key]
        $('span',result).textContent=t(example.state[key][2]==='output'?example.state[key][0]:'绑定值')
        $('code',result).textContent=value instanceof Date?value.toLocaleDateString('zh-CN'):JSON.stringify(key==='files'?values.files.map(f=>f.name):value)??'—'
      }
      code=source(example,values,false,ui.composition.value?false:'options')
      pre.textContent=code
      gallery?.sync()
    })
  }
  const toolbar=ui.exampleBar(stage,active,hash,{
    reset:()=>{mount();Mu.toast('已恢复初始设置','success')},
    copy:()=>copy(code,'已复制 Vue 代码'),
    save:()=>download('Mu'+page+'-'+(index+1)+'.vue',code,'text/plain;charset=utf-8'),
    expand:()=>expand(!document.body.classList.contains('mu-expanded'))
  })
  document.addEventListener('keydown',escFull)
  mount()
  if(isGallery){
    const adapter=()=>({name:instance.name,getProps:()=>instance,toSVG:()=>MuIcons.svg(instance.name,instance)})
    gallery=Mu.iconGallery($('.mu-gallery'),adapter,name=>{instance.name=name;history.replaceState(null,'','#icon/'+name)},()=>code)
  }
  return ()=>{gallery?.dispose();expand(false);toolbar.dispose();cleanup();document.removeEventListener('keydown',escFull)}
}
function playground(stage,page,glyph){
  const entries=examples.map((e,i)=>({...e,i})).filter(e=>e.page===page)
  const disposers=entries.map((example,index)=>{
    const section=document.createElement('section')
    if(page==='styles')section.dataset.styleGroup=example.group
    stage.append(section)
    return exampleView(section,page,glyph,example,index)
  })
  return ()=>disposers.forEach(dispose=>dispose())
}
function formatHelp(id){
  const date=id!=='timepicker',time=id!=='datepicker'
  const tokens=[...(date?[['YYYY','年份','2026'],['MM','月份','06'],['DD','日期','18']]:[]),
    ...(time?[['HH','24 小时制','14'],['mm','分钟','30'],['ss','秒','08']]:[])]
  const binding=date?(time?'YYYY-MM-DD HH:mm:ss':'YYYY-MM-DD'):'HH:mm:ss'
  return `<section class="mu-lesson"><div data-heading="2" data-label="格式化说明"></div>
    <p><code>format</code> 控制显示，<code>value-format</code> 控制绑定值。省略绑定格式时返回 Date 对象，设置为 <code>x</code> 时返回毫秒时间戳。范围选择绑定两个值组成的数组。</p>
    <div class="mu-format-grid">${tokens.map(([token,text,sample])=>`<div><code>${token}</code><span>${text}</span><b>${sample}</b></div>`).join('')}</div>
    <p>本例使用 <code>value-format="${binding}"</code>。${time?'在显示格式中加入 ss 可显示秒选择列。':''}</p></section>`
}
function detail(main,c,glyph,entries){
  const intro={
    layout:'使用 MuRow 和 MuCol 组织内容。每行 24 栏，支持响应式列宽、间距和偏移。',
    typography:'使用标题、段落和行内标记建立阅读层级。支持原位编辑、复制和多行展开。',
    styles:'引入 muui-kit/style.css 即可使用下列类名。可按需组合，颜色与圆角跟随当前主题。',
    image:'展示单张图片或打开图片组。支持缩放、旋转、拖动、键盘操作及独立查看器。',
    avatar:'使用图片、图标或文字标识成员，组合头像可以折叠超出数量的成员。',
    calendar:'选择日期、限定排期或标记事件。支持年月下拉选择和键盘导航。',
    skeleton:'用与实际内容尺寸接近的占位元素减少加载时的布局跳动。',
    segmented:'在同一组互斥选项中切换，通过方向键、Home 和 End 快速选择。',
    notification:'在页面四角展示可操作的通知，支持计时暂停、堆叠与实例控制。',
    pageheader:'组织页面层级、返回入口、标题和操作区。',
    backtop:'滚动超过阈值时显示返回入口，可针对指定容器显示阅读进度。',
    affix:'在滚动容器内固定标题或操作栏，指定目标可以限制固定范围。',
    descriptions:'按列展示字段与内容。支持跨行、跨列和独立的标签插槽。',
    upload:'选择、拖拽或粘贴文件。accept="image" 仅接收图片，"file" 不限类型。也可以单独填写 .pdf、.png,.jpg 或 image/*,application/pdf。width 和 height 仅控制图片缩略图尺寸。',
    pagination:'从左到右显示总页数、每页条数、页码和跳转框。使用 layout 调整顺序，使用 show-jumper 控制跳转框。',
    colorpicker:'直接在色域上拖动，调整色相、RGB 或选择预设色块。点击确定写回颜色，点击外部取消。内嵌面板实时写回。',
    table:'通过列定义展示数据，支持选择、排序、筛选、汇总与左右固定列。'
  }
  const id=c.id,idx=entries.indexOf(c),desc=intro[id]||Mu.demos.get(id)?.description||examples.find(e=>e.page===id)?.description||c.label
  const link=(entry,back)=>entry&&h(MuLink,{href:'#'+entry.id},()=>[
    back&&h(MuIcon,{name:'arrow-left',size:16}),english()?entry.name:entry.name+' '+entry.label,!back&&h(MuIcon,{name:'arrow-right',size:16})])
  const themeKey={avatar:'avatar',image:'viewer',calendar:'calendar',segmented:'segmented',skeleton:'skeleton',notification:'notification',pageheader:'page-header',backtop:'backtop',affix:'affix',descriptions:'descriptions',table:'table',upload:'upload',pagination:'pagination',timepicker:'time-selection'}[id]
  const quick=examples.filter(o=>o.page===id&&(id!=='styles'||o.basic))
  const more=id==='form'?validationHelp():['timepicker','datepicker','datetimepicker'].includes(id)?formatHelp(id):''
  main.innerHTML=`<article id="${id}" class="mu-doc v-detail">
    <div class="mu-trail"></div>
    <div class="mu-heading"><div data-title></div><p data-intro></p>
      <div class="mu-icon-links"></div>
    </div>
    <nav class="v-demo-links" aria-label="示例定位" ${quick.length>2?'':'hidden'}></nav>
    <section class="v-play"></section>
    ${id==='icon'?'<section class="mu-gallery"></section>':''}
    ${more}<section class="mu-api v-api"></section>
    <nav class="mu-neighbors"></nav>
  </article>`
  const unintro=ui.mount($('[data-intro]',main),()=>t(desc,introductions[id]))
  const untrail=ui.mount($('.mu-trail',main),()=>[
    h(MuLink,{href:'#overview'},()=>t('组件库')),h(MuIcon,{name:'chevron-right',size:14}),t(c.group),
    Mu.demos.has(id)&&h(MuLink,{class:'v-legacy',href:'#html/'+id},()=>[t('HTML 调试'),h(MuIcon,{name:'arrow-right',size:14})])
  ])
  const unneighbors=ui.mount($('.mu-neighbors',main),()=>[link(entries[idx-1],true),link(entries[idx+1],false)])
  const unquick=ui.mount($('.v-demo-links',main),()=>quick.length>2?quick.map((o,i)=>
    h(MuLink,{href:'#'+id+'/'+(id==='styles'?o.group:'demo-'+(i+1))},()=>[h('small',String(i+1).padStart(2,'0')),t(o.title)])):[])
  const unbuttons=ui.buttons($('.mu-icon-links',main),[
    id==='icon'&&['浏览分类',{'data-vcatalog':''},'grid'],
    id==='form'&&['校验说明',{'data-validation':''},'check'],
    themeKey&&['主题变量',{'data-local-theme':''},'design'],
    [id==='styles'?'内置类名':'组件 API',{'data-vapi':''},'code']
  ])
  if(themeKey)$('[data-local-theme]',main).onclick=()=>Mu.openTheme(themeKey)
  for(const link of $$('.v-demo-links a',main))link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    history.replaceState(null,'',link.hash)
    document.getElementById(link.hash.slice(1))?.scrollIntoView()
  }
  const untitle=ui.title($('[data-title]',main),c.name,c.label,()=>copy(location.href))
  $('[data-vapi]',main).onclick=()=>$('.v-api',main).scrollIntoView()
  if(id==='icon')$('[data-vcatalog]',main).onclick=()=>$('.mu-glyph-tools').scrollIntoView()
  if(id==='form'){
    const help=$('.v-validation',main)
    $('[data-validation]',main).onclick=()=>help.scrollIntoView()
    Mu.bindTopics(help)
  }
  const unreference=reference($('.v-api',main),id)
  const dispose=playground($('.v-play',main),id,glyph)
  if(id==='styles'){
    for(const el of $$('.v-example.is-basic',main)){
      const anchor=document.createElement('div')
      anchor.id='styles/'+el.dataset.styleGroup
      anchor.className='style-anchor'
      el.before(anchor)
    }
  }
  const unheadings=ui.headings(main)
  return ()=>{unintro();untrail();unneighbors();unquick();unheadings();unbuttons();untitle();unreference();dispose();toast.closeAll();notification.closeAll()}
}
function themePreview(host){
  const key=ref(''),mode=ref('周')
  const app=createApp({setup:()=>()=> {
    switch(key.value){
      case 'avatar':return h(MuAvatarGroup,{},()=>['small','default','large'].map((size,i)=>h(MuAvatar,{size},()=>['林','方','许'][i])))
      case 'segmented':return h(MuSegmented,{modelValue:mode.value,'onUpdate:modelValue':v=>mode.value=v,options:['日','周','月']})
      case 'backtop':return h('span',{class:'muui muui-backtop'},[h(MuIcon,{name:'arrow-up'})])
      case 'calendar':return h('section',{class:'muui muui-month'},[h('div',[12,13,14,15,16,17,18].map(n=>h('button',{type:'button','aria-pressed':n===15,'aria-current':n===13?'date':null,tabindex:-1},n)))])
      case 'skeleton':return h(MuSkeleton,{rows:2})
      case 'descriptions':return h(MuDescriptions,{border:true,column:1},()=>h(MuDescriptionsItem,{label:'项目'},()=> 'MuUI Kit'))
      case 'notification':return h('div',{class:'muui muui-notification','data-tone':'success'},[h(MuIcon,{name:'check-circle'}),h('div',[h('strong','同步完成'),'已保存 3 项修改'])])
      case 'page-header':return h('div',{class:'muui muui-heading'},[h('button',{type:'button'},'← 返回'),h('strong','项目设置')])
      case 'affix':return h('div',{class:'muui-affix-inner fixed',style:{padding:'12px',width:'100%'}},'固定标题栏')
      case 'viewer':case 'image':return h('div',{class:'muui-theme-image'},[h('div',{class:'muui-viewer-tools'},['−','100%','＋'])])
      case 'upload':return h('div',{class:'muui muui-upload'},[h('div',{class:'muui-trigger'},[h(MuIcon,{name:'plus'})])])
      case 'pagination':return h('div',{class:'muui muui-pages'},[1,2,3,4].map(n=>h('button',{type:'button','aria-current':n===2?'page':null},n)))
      case 'table':return h('div',{class:'muui muui-table'},[h('table',[h('thead',[h('tr',[h('th','项目名称'),h('th','状态')])]),h('tbody',[h('tr',{class:'current'},[h('td','MuUI Kit'),h('td','已更新')])])])])
      default:return null
    }
  }})
  app.mount(host)
  return name=>{key.value=name}
}
window.MuVue={...ui,english,t,styleSections,toolsPage,toolResults,detail,guide,chapters,version,api,examples,themePreview}
