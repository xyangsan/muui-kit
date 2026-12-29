// Authored examples are compiled at build time. The editor only changes ref values.
import { basics } from './basics.mjs'
import { extensions } from './extensions.mjs'
import { recipes } from './advanced.mjs'
const demos=[...basics]
function demo(page,title,state,template,script='',description=''){
  demos.push({page,title,state,template,script,description})
}
const size=['default','small','large']
const type=['primary','success','warning','danger','info']
const choice=(label,value,options)=>[label,value,options]
const disabled=['禁用',false],clearable=['允许清空',true],loading=['加载中',false],multiple=['多选',true]
const radius=['圆角',12,[0,32]],round=['圆角样式',false],label=['按钮文字','新建项目']
const tags=['设计','开发','测试','发布']
const rows=[
  {id:1,title:'桌面工作台',team:'产品设计',progress:82},
  {id:2,title:'组件文档',team:'前端开发',progress:56},
  {id:3,title:'图标规范',team:'视觉设计',progress:100},
  {id:4,title:'项目归档',team:'质量保障',progress:20}
]
const tree=[{id:1,label:'工作区',children:[{id:2,label:'设计资源',children:[{id:3,label:'图标规范.svg'},{id:4,label:'配色方案.pdf'}]},{id:5,label:'项目文档.md'}]}]
const list=(name,values)=>'const '+name+' = '+JSON.stringify(values,null,2)
const commonSize=choice('尺寸','default',size)
const tone=choice('类型','primary',type)
demo('button','按钮与图标',{type:tone,size:commonSize,plain:['朴素',false],round,loading,disabled,label},`<mu-button :type="type" :size="size" :plain="plain" :loading="loading" :round="round" :disabled="disabled" @click="toast.success(label)">
  <template #icon><mu-icon name="plus" :size="16" /></template>
  {{ label }}
</mu-button>`,'import { toast } from "muui-kit"')
demo('button','组合操作',{disabled},`<mu-button-group>
  <mu-button :disabled="disabled" @click="toast.info('上一步')">上一步</mu-button>
  <mu-button type="primary" :disabled="disabled" @click="toast.success('已保存')">保存</mu-button>
</mu-button-group>`,'import { toast } from "muui-kit"')
demo('link','链接状态',{type:tone,disabled,label:['文字','浏览组件目录']},'<mu-link href="#overview" :type="type" :disabled="disabled">{{ label }} <mu-icon name="arrow-right" :size="16" /></mu-link>')
demo('icon','图标设置',{name:['图标名称','layers'],size:['尺寸',48,[12,100]],stroke:['线宽',1.8,[.5,4,.1]],color:['颜色',''],spin:['连续旋转',false],rotate:['旋转角度',0,[0,360,15]]},'<mu-icon :name="name" :size="size" :stroke="stroke" :color="color" :spin="spin" :rotate="rotate" />')
demo('color','状态与浅色背景',{},`<div class="mu-grid-2 mu-gap-3 mu-w-full">
  <div class="mu-text-primary mu-bg-primary-soft mu-rounded mu-p-4">进行中</div>
  <div class="mu-text-success mu-bg-success-soft mu-rounded mu-p-4">已完成</div>
  <div class="mu-text-warning mu-bg-warning-soft mu-rounded mu-p-4">待审核</div>
  <div class="mu-text-danger mu-bg-danger-soft mu-rounded mu-p-4">已失效</div>
</div>`)
demo('spacing','水平与垂直留白',{x:['水平间距',4,[1,6]],y:['垂直间距',2,[1,6]]},`<div class="mu-bg-warning-soft mu-rounded">
  <div :class="['mu-bg-primary-soft', 'mu-mx-' + x, 'mu-my-' + y, 'mu-px-' + x, 'mu-py-' + y]">内容区域</div>
</div>`)
demo('utilities','工具栏与自适应网格',{count:['列数',3,[2,4]]},`<div class="mu-w-full">
  <div class="mu-flex mu-justify-between mu-items-center mu-mb-3">
    <strong>最近浏览</strong><mu-link href="#overview">全部组件</mu-link>
  </div>
  <div :class="['mu-gap-2','mu-grid-' + count]">
    <div v-for="n in 6" :key="n" class="mu-bg-primary-soft mu-rounded mu-p-3 mu-text-center">{{ n }}</div>
  </div>
</div>`)
demo('ellipsis','限定摘要行数',{lines:['行数',2,[2,5]]},`<div :class="'mu-ellipsis-' + lines" style="max-width:200px">
  项目概览只保留关键内容。为文档摘要指定最大可见行数，即使不同卡片的文字长短不一，列表也能保持整齐。需要显示更多信息时，可以使用排版组件的展开与收起功能。
</div>`)
demo('transition','切换效果与时长',{effect:['效果','mu-slide-up',['mu-slide-up','mu-fade','mu-zoom']],duration:['毫秒',350,[100,1000,50]],value:['显示',true]},`<div class="mu-flex mu-flex-col mu-gap-4 mu-items-center" :style="{ '--mu-motion-duration': duration + 'ms' }">
  <mu-button @click="value=!value">{{ value ? '隐藏' : '显示' }}面板</mu-button>
  <div style="min-height:56px">
    <transition :name="effect">
      <div v-if="value" class="mu-rounded mu-p-4 mu-bg-surface mu-shadow">{{ effect }}</div>
    </transition>
  </div>
</div>`)
demo('typography','标题与正文',{level:['标题层级',2,[1,6]]},`<div class="mu-flex mu-flex-col mu-gap-2">
  <mu-typography variant="title" :level="level">团队知识库</mu-typography>
  <mu-typography variant="paragraph">在这里整理文档、记录决策，并与团队分享进度。</mu-typography>
  <mu-typography type="secondary">最近更新 · 10 分钟前</mu-typography>
  <mu-typography variant="link" href="#guide">阅读使用指南</mu-typography>
</div>`)
demo('typography','行内标记与语义色',{type:tone,strong:['加粗',true],italic:['斜体',false],underline:['下划线',false],strike:['删除线',false],mark:['标记',false]},`<mu-typography :type="type" :strong="strong" :italic="italic" :underline="underline" :delete="strike" :mark="mark">关键内容</mu-typography>
<mu-typography code>npm i muui-kit</mu-typography>
<mu-typography keyboard>Ctrl K</mu-typography>`)
demo('typography','编辑与复制',{value:['内容','可编辑的项目名称'],editable:['编辑',true],copyable:['复制',true]},`<mu-typography v-model="value" :editable="editable" :copyable="copyable" :maxlength="56" />`,'','按 Enter 保存、Esc 取消。复制需要浏览器授予剪贴板权限。')
demo('typography','文字层级',{type:tone,size:commonSize,text:['文字','让内容清晰易读'],truncated:['超出省略',true]},'<mu-typography style="max-width: 240px" :type="type" :size="size" :truncated="truncated">{{ text }}</mu-typography>')
demo('border','边框与投影',{dashed:['虚线',true],shadow:['投影',false]},`<div class="mu-border mu-border-primary mu-rounded mu-bg-surface"
  :class="{ 'mu-border-dashed': dashed, 'mu-shadow': shadow }">项目资料</div>`)
demo('layout','响应式栅格',{gutter:['间距',12,[0,36]],span:['首列宽度',8,[4,20]]},`<mu-row :gutter="gutter" style="width:100%">
  <mu-col :span="span" :xs="24"><div class="mu-bg-primary-soft mu-text-center mu-p-3 mu-rounded">侧栏 · {{ span }}</div></mu-col>
  <mu-col :span="24-span" :xs="24"><div class="mu-bg-primary-soft mu-text-center mu-p-3 mu-rounded">内容 · {{ 24-span }}</div></mu-col>
</mu-row>`)
demo('layout','自动换行',{span:['每列占用栏数',8,[1,24]],count:['列数',5,[2,24]]},`<mu-row :gutter="[8, 12]">
  <mu-col v-for="n in count" :key="n" :span="span">
    <div class="mu-bg-primary-soft mu-rounded mu-py-3 mu-text-center">{{ n }}</div>
  </mu-col>
</mu-row>`,'','同一行的 span 与 offset 总和超过 24 时，下一列自动换行。span 设为 1 时最多可排 24 列。')
demo('container','上下与左右布局',{width:['侧栏宽度',110,[60,180]],footer:['显示底栏',true]},`<mu-container style="width:100%; border:1px solid var(--mu-border-color);border-radius:14px;overflow:hidden">
  <mu-header style="background:var(--mu-tint);line-height:60px">项目管理</mu-header>
  <mu-container>
    <mu-aside :width="width+'px'" style="padding:18px;background:var(--mu-soft)">目录</mu-aside>
    <mu-main>工作台</mu-main>
  </mu-container>
  <mu-footer v-if="footer" height="40px">状态栏</mu-footer>
</mu-container>`)
demo('card','卡片与操作',{shadow:['阴影','hover',['always','never','hover']],title:['标题','项目概览'],text:['内容','同步规范、开发计划和交付进度。'],percent:['完成度',72,[0,100]]},`<mu-card :shadow="shadow" style="width:min(100%,380px)">
  <template #header><strong>{{ title }}</strong></template>
  {{ text }}
  <template #footer><mu-progress :percentage="percent" /></template>
</mu-card>`)
demo('divider','分隔内容',{position:['文字位置','center',['left','center','right']],text:['标题','项目记录']},'<mu-divider :content-position="position">{{ text }}</mu-divider>')
demo('input','输入与清空',{value:['绑定值','studio.muai'],placeholder:['占位文字','输入域名'],radius,clearable,disabled,prefix:['前缀','https://'],suffix:['后缀','.com']},`<mu-input v-model="value" :radius="radius" :clearable="clearable" :disabled="disabled" :placeholder="placeholder">
  <template #prefix>{{ prefix }}</template>
  <template #suffix>{{ suffix }}</template>
</mu-input>`)
demo('input','自适应多行文本',{value:['内容','输入内容后自动增高'],limit:['字数限制',120,[20,240]]},'<mu-input v-model="value" type="textarea" :autosize="{ minRows: 3, maxRows: 7 }" :maxlength="limit" show-word-limit />')
demo('input','标签输入',{value:['标签',['设计','开发']],disabled},'<mu-input-tag v-model="value" draggable clearable :disabled="disabled" placeholder="回车添加标签" />')
demo('input','验证码输入',{value:['验证码',''],length:['位数',6,[4,8]]},'<mu-input-otp v-model="value" :length="length" />')
demo('inputnumber','精度与严格步长',{value:['数值',3,{min:0,max:100}],step:['步长',.5,[.1,5,.1]],precision:['小数位',2,[1,4]],right:['内部上下箭头',true],disabled},`<mu-input-number v-model="value" :min="0" :max="100" :step="step" :precision="precision"
  :controls-position="right?'right':'both'" step-strictly :disabled="disabled" />`)
demo('select','分组与多选',{value:['已选',['ui','web']],size:commonSize,limit:['最多选择',3,[1,5]],filterable:['搜索',true],create:['允许创建',false],collapse:['折叠选项',false],clearable,disabled},`<mu-select v-model="value" :size="size" multiple :multiple-limit="limit" :filterable="filterable" :allow-create="filterable && create"
  :collapse-tags="collapse" collapse-tags-tooltip :clearable="clearable" :disabled="disabled" placeholder="选择成员职责">
  <mu-options label="设计组">
    <mu-option label="交互设计" value="ux" />
    <mu-option label="视觉设计" value="ui" />
  </mu-options>
  <mu-option-group label="研发组">
    <mu-option label="前端开发" value="web" />
    <mu-option label="客户端" value="app" />
  </mu-option-group>
</mu-select>`)
demo('select','远程搜索与对象绑定',{value:['所选对象',null],loading},`<mu-select v-model="value" value-key="id" filterable remote clearable :remote-method="search" :loading="loading" placeholder="输入项目名">
  <mu-option v-for="project in results" :key="project.id" :value="project" :label="project.title" />
</mu-select>`,list('projects',rows)+`
const results = ref(projects)
let request = 0
async function search(query) {
  const id = ++request
  loading.value = true
  // 以本地数据模拟请求，忽略过期结果
  await new Promise(resolve => setTimeout(resolve, 250))
  if (id !== request) return
  results.value = projects.filter(row => row.title.includes(query))
  loading.value = false
}`)
demo('select','虚拟列表',{value:['已选编号',20,{min:0,max:9999}],disabled},'<mu-select-v2 v-model="value" :options="options" filterable :disabled="disabled" />',`const options = Array.from({ length: 10000 }, (_, i) => ({ label: '项目 ' + i, value: i }))`)
demo('cascader','级联路径',{value:['路径',[1,2,3]],strict:['可选任意层级',false],filterable:['允许搜索',true],clearable},`<mu-cascader v-model="value" :options="items" :props="{value:'id',checkStrictly:strict}" :filterable="filterable" :clearable="clearable" />`,list('items',tree))
for(const kind of ['checkbox','radio']){
  const many=kind==='checkbox'
  demo(kind,many?'分组多选':'分组单选',{value:['绑定值',many?tags.slice(0,2):tags[0],{choices:tags}],buttons:['按钮样式',many],disabled,size:commonSize},`<mu-${kind}-group v-model="value" :disabled="disabled" :size="size">
  <template v-for="item in options" :key="item">
    <mu-${kind}-button v-if="buttons" :value="item">{{ item }}</mu-${kind}-button>
    <mu-${kind} v-else :value="item">{{ item }}</mu-${kind}>
  </template>
</mu-${kind}-group>`,list('options',tags))
}
demo('switch','切换图标',{value:['启用',true],loading,disabled},`<mu-switch v-model="value" inline-prompt :width="54" :loading="loading" :disabled="disabled">
  <template #active-action><mu-icon name="sun" :size="14" /></template>
  <template #inactive-action><mu-icon name="moon" :size="14" /></template>
</mu-switch>`)
demo('slider','范围选择',{value:['范围',[20,70]],step:['步长',5,[1,20]],stops:['刻度',true],disabled},'<mu-slider v-model="value" range :step="step" :show-stops="stops" :disabled="disabled" />')
for(const [page,caption,tag,start,format,binding] of [
  ['timepicker','时间','time-picker','14:30:00','HH:mm','HH:mm:ss'],
  ['datepicker','日期','date-picker','2026-06-18','YYYY 年 MM 月 DD 日','YYYY-MM-DD'],
  ['datetimepicker','日期时间','date-time-picker','2026-06-18 14:30:00','YYYY/MM/DD HH:mm','YYYY-MM-DD HH:mm:ss']
]){
  demo(page,caption+'显示与绑定',{value:['绑定值',start],format:['显示格式',format],clearable,disabled},`<mu-${tag} v-model="value" :format="format" value-format="${binding}" :disabled="disabled" :clearable="clearable" />`)
  demo(page,caption+'范围',{value:['起止值',[]],disabled},`<mu-${tag} v-model="value" ${page==='timepicker'?'is-range':'type="'+(page==='datepicker'?'daterange':'datetimerange')+'"'} range-separator="至" value-format="${binding}" :disabled="disabled" />`)
}
demo('upload','本地文件与粘贴',{files:['文件列表',[]],drag:['拖拽',true],paste:['粘贴',true],limit:['数量上限',4,[1,8]],disabled},`<mu-upload v-model:file-list="files" action="#" :auto-upload="false" :limit="limit" multiple
  :drag="drag" :paste="paste" :disabled="disabled" accept="image/*,.pdf" list-type="picture">
  <mu-icon name="upload" :size="28" />
  <div>选择文件{{ drag ? '或拖入此处' : '' }}</div>
  <template #tip>仅本地预览。{{ paste ? '聚焦后可粘贴图片。' : '' }}最多 {{ limit }} 个文件。</template>
</mu-upload>`)
demo('rate','半星评分',{value:['评分',3.5,[0,5,.5]],half:['允许半星',true],score:['显示分数',true],disabled},'<mu-rate v-model="value" :allow-half="half" :show-score="score" :disabled="disabled" clearable />')
demo('colorpicker','色板与透明度',{value:['颜色','#3a83f7'],alpha:['透明度',true],disabled},`<mu-color-picker v-model="value" :show-alpha="alpha" :predefine="['#3a83f7','#7c5ce3','#14976a','#f39b32']" :disabled="disabled" />`)
demo('transfer','权限分配',{value:['已授权',[1,3]],filterable:['筛选',true]},`<mu-transfer v-model="value" :filterable="filterable" :data="permissions" :titles="['可选权限','已授权']" />`,list('permissions',['查看','编辑','发布','删除','邀请成员'].map((label,i)=>({key:i+1,label}))))
demo('form','提交与校验',{model:['表单数据',{name:'',email:''}],top:['标签置顶',false]},`<mu-form ref="form" :model="model" :rules="rules" label-width="88px" :label-position="top?'top':'right'" style="width:min(100%,440px)" @submit.prevent="submit">
  <mu-form-item label="项目名称" prop="name"><mu-input v-model="model.name" clearable /></mu-form-item>
  <mu-form-item label="联系邮箱" prop="email"><mu-input v-model="model.email" /></mu-form-item>
  <mu-form-item>
    <mu-button type="primary" native-type="submit">提交</mu-button>
    <mu-button @click="form.resetFields()">重置</mu-button>
  </mu-form-item>
</mu-form>`,`import { toast } from 'muui-kit'
const form = ref()
const rules = {
  name: [{ required: true, message: '请输入项目名称' }, { min: 2, message: '至少两个字', trigger: 'blur' }],
  email: [{ required: true, type: 'email', message: '请输入有效邮箱', trigger: 'blur' }]
}
async function submit() {
  if (await form.value.validate().catch(() => false)) toast.success('校验通过')
}`,'项目名称至少填 2 个字符，联系邮箱需符合邮箱格式。试着输入一个字后移开焦点，或直接提交空表单查看错误提示。')
demo('table','多选、排序与自定义列',{radius,stripe:['斑马纹',true],border:['列边框',false],selected:['已选行',[]]},`<mu-table :data="rows" :radius="radius" :stripe="stripe" :border="border" row-key="id" @selection-change="selected = $event.map(row => row.id)">
  <mu-table-column type="selection" width="46" reserve-selection />
  <mu-table-column prop="title" label="项目" min-width="140" sortable />
  <mu-table-column prop="team" label="负责人" min-width="110" />
  <mu-table-column prop="progress" label="进度" min-width="145" sortable>
    <template #default="{ row }"><mu-progress :percentage="row.progress" /></template>
  </mu-table-column>
</mu-table>`,list('rows',rows))
demo('table','前端筛选与分页',{query:['关键词',''],page:['当前页',1],pageSize:['每页条数',2,[1,4]]},`<div style="width:100%">
  <mu-input v-model="query" clearable placeholder="搜索项目" @input="page=1" />
  <mu-table style="margin:16px 0" :data="filtered.slice((page-1)*pageSize,page*pageSize)">
    <mu-table-column prop="title" label="项目" />
    <mu-table-column prop="team" label="团队" />
  </mu-table>
  <mu-pagination v-model:current-page="page" :page-size="pageSize" :total="filtered.length" layout="total,prev,pager,next" />
</div>`,list('rows',rows)+`
import { computed } from 'vue'
const filtered = computed(() => rows.filter(row => row.title.includes(query.value)))`)
demo('tag','单值标签',{text:['标签','已交付'],type:['语义','success',type],effect:['效果','light',['light','dark','plain']],round,closable:['可关闭',true],visible:['显示',true]},`<mu-tag v-if="visible" :type="type" :effect="effect" :round="round" :closable="closable" @close="visible=false">{{ text }}</mu-tag>
<mu-button v-else @click="visible=true">恢复标签</mu-button>`)
demo('progress','高亮滚动',{percentage:['完成度',68,[0,100]],shimmer:['滚动高亮',true],speed:['周期（秒）',2,[.5,5,.25]],color:['进度颜色','#3a83f7']},'<mu-progress style="width:100%" :percentage="percentage" :stroke-width="12" :color="color" :shimmer="shimmer" :speed="speed" />')
demo('progress','环形与仪表盘',{percentage:['完成度',80,[0,100]],type:['形态','circle',['circle','dashboard']]},'<mu-progress :type="type" :percentage="percentage" :shimmer="false" />')
demo('tree','自定义树节点',{checked:['勾选节点',[3]],strict:['独立勾选',false]},`<mu-tree :data="items" node-key="id" :default-checked-keys="checked" default-expand-all
  :check-strictly="strict" show-checkbox @check="(_, data) => checked = data.checkedKeys">
  <template #item="{ node, data }">
    <mu-icon :name="node.isLeaf?'file-text':'folder'" :size="16" />
    <span style="margin-left:8px">{{ data.label }}</span>
  </template>
</mu-tree>`,list('items',tree))
demo('tree','关键字过滤',{query:['搜索','']},`<div style="width:100%">
  <mu-input v-model="query" placeholder="输入节点名称" clearable @input="treeRef.filter($event)" />
  <mu-tree ref="treeRef" :data="items" default-expand-all :filter-node-method="match" />
</div>`,list('items',tree)+`
const treeRef = ref()
const match = (keyword, data) => data.label.includes(keyword)`)
demo('pagination','分页与页容量',{page:['当前页',1],size:['每页',10,{choices:[10,20,50]}],total:['总数',240,[10,500,10]],count:['页码按钮数',5,[5,11,2]],jump:['显示前往',true],small:['精简',false]},`<mu-pagination v-model:current-page="page" v-model:page-size="size" :total="total" :pager-count="count"
  :page-sizes="[10,20,50]" :show-jumper="jump" :layout="small?'prev,slot,next':'total,sizes,prev,pager,next,jumper'" background>
  {{ page }} / {{ Math.ceil(total / size) }}
</mu-pagination>`)
demo('badge','消息计数',{count:['数量',12,[0,150]],dot:['圆点',false]},'<mu-badge :value="count" :is-dot="dot" :max="99"><mu-button @click="count++">收件箱</mu-button></mu-badge>')
demo('timeline','节点与时间',{position:['时间位置','top',['top','bottom']],hollow:['空心节点',false]},`<mu-timeline>
  <mu-timeline-item v-for="(event,index) in events" :key="event" :timestamp="'10:0'+index" :placement="position" type="primary" :hollow="hollow">
    {{ event }}
  </mu-timeline-item>
</mu-timeline>`,list('events',['创建项目','邀请成员','同步工作区']))
demo('carousel','自动播放与指示器',{arrow:['切换箭头','hover',['hover','always','never']],indicator:['指示器','inside',['inside','none']],autoplay:['自动播放',false],interval:['间隔（毫秒）',3000,[1000,6000,500]],loop:['循环',true],current:['当前索引',0,'output']},`<mu-carousel style="width:100%" height="190px" :arrow="arrow" :indicator-position="indicator" :autoplay="autoplay" :interval="interval" :loop="loop" @change="current=$event">
  <mu-carousel-item v-for="(item,index) in slides" :key="item">
    <div style="height:100%;display:grid;place-items:center;background:var(--mu-tint);border-radius:16px">
      <strong>{{ index+1 }} · {{ item }}</strong>
    </div>
  </mu-carousel-item>
</mu-carousel>`,list('slides',tags))
demo('toast','命令式调用',{message:['消息','设置已保存'],duration:['毫秒',2400,[0,5000,100]],grouping:['合并相同消息',true]},`<mu-button type="primary" @click="show">显示提示</mu-button>
<mu-button @click="toast.closeAll()">关闭全部</mu-button>`,`import { toast } from 'muui-kit'
function show() {
  toast({ type: 'success', message: message.value, duration: duration.value, grouping: grouping.value, showClose: true })
}`)
demo('toast','声明式触发',{message:['提示','已添加到收藏']},'<mu-toast :message="message">收藏项目</mu-toast>')
demo('loading','局部加载',{busy:['加载中',true],text:['说明','正在同步…']},`<mu-loading v-model="busy" :text="text">
  <div class="mu-bg-primary-soft mu-text-center mu-p-3 mu-rounded">同步最新项目、团队成员和工作区设置</div>
</mu-loading>
<mu-button @click="busy=!busy">切换</mu-button>`)
demo('popconfirm','气泡确认',{title:['标题','确认移除当前记录？'],confirmed:['已移除',false]},`<mu-popconfirm v-if="!confirmed" :title="title" confirm-button-text="移除" cancel-button-text="取消" @confirm="confirmed=true">
  <template #reference><mu-button type="danger" plain>移除记录</mu-button></template>
</mu-popconfirm>
<mu-button v-else @click="confirmed=false">恢复记录</mu-button>`)
const placements=['top','bottom','left','right'].flatMap(p=>[p,p+'-start',p+'-end'])
demo('tooltip','位置与箭头',{placement:['方向','top',placements],arrow:['箭头位置','auto',['auto','start','center','end']],effect:['外观','dark',['dark','light']],content:['提示内容','保存后同步到团队工作区'],showArrow:['显示箭头',true]},`<mu-tooltip :placement="placement" :arrow-position="arrow" :effect="effect" :content="content" :show-arrow="showArrow">
  <mu-button>悬停查看说明</mu-button>
</mu-tooltip>`)
demo('popover','自定义浮层',{placement:['弹出位置','bottom',placements],trigger:['触发方式','click',['click','hover','focus']],width:['宽度',240,[160,360]]},`<mu-popover title="项目成员" :placement="placement" :trigger="trigger" :width="width">
  <template #reference><mu-button>查看成员</mu-button></template>
  <p>林晓 · 产品设计</p><p>周予 · 前端开发</p>
</mu-popover>`)
demo('navmenu','多层导航',{active:['当前项','1',{choices:['1','2','3','4']}],unique:['同级互斥',true],collapse:['收起',false]},`<mu-nav-menu style="max-width:100%" :default-active="active" :default-openeds="['team']" :unique-opened="unique" :collapse="collapse" @select="active=$event">
  <mu-menu-item index="1"><mu-icon name="home" /><template #title>工作台</template></mu-menu-item>
  <mu-sub-menu index="team">
    <template #title><mu-icon name="people" />团队中心</template>
    <mu-menu-item index="2">项目列表</mu-menu-item>
    <mu-sub-menu index="settings">
      <template #title>权限设置</template>
      <mu-menu-item index="3">成员与角色</mu-menu-item>
      <mu-menu-item index="4">访问记录</mu-menu-item>
    </mu-sub-menu>
  </mu-sub-menu>
</mu-nav-menu>`)
demo('tabs','标题模板与切换',{value:['选中项','project',{choices:['project','files','feed']}],stretch:['铺满',false],position:['位置','top',['top','bottom','left','right']]},`<mu-tabs v-model="value" :stretch="stretch" :tab-position="position" style="width:100%">
  <template #header="{ label, index }">{{ index + 1 }} · {{ label }}</template>
  <mu-tab-pane label="项目" name="project">团队工作台</mu-tab-pane>
  <mu-tab-pane label="文件" name="files">项目规范与资源</mu-tab-pane>
  <mu-tab-pane label="动态" name="feed">最近的交付记录</mu-tab-pane>
</mu-tabs>`)
demo('breadcrumb','路径导航',{separator:['分隔符','/']},`<mu-breadcrumb :separator="separator">
  <mu-breadcrumb-item href="#overview">组件库</mu-breadcrumb-item>
  <mu-breadcrumb-item>导航</mu-breadcrumb-item>
  <mu-breadcrumb-item>面包屑</mu-breadcrumb-item>
</mu-breadcrumb>`)
demo('dropdown','菜单分组与命令',{value:['最近命令','','output'],disabled},`<mu-dropdown trigger="click" :disabled="disabled" @command="value=$event">
  <mu-button :disabled="disabled">项目操作 <mu-icon name="chevron-down" :size="15" /></mu-button>
  <template #dropdown>
    <mu-dropdown-menu>
      <mu-dropdown-group label="共享">
        <mu-dropdown-item command="share">邀请成员</mu-dropdown-item>
        <mu-dropdown-item command="copy">复制链接</mu-dropdown-item>
      </mu-dropdown-group>
      <mu-dropdown-group label="管理">
        <mu-dropdown-item command="archive">归档项目</mu-dropdown-item>
      </mu-dropdown-group>
    </mu-dropdown-menu>
  </template>
</mu-dropdown>`)
demo('steps','步骤图标与方向',{active:['当前步骤',1,[0,3]],vertical:['纵向',false]},`<mu-steps :active="active" finish-status="success" :direction="vertical?'vertical':'horizontal'" :style="{width:'100%',height:vertical?'260px':'auto'}">
  <mu-step v-for="item in steps" :key="item.title" :title="item.title">
    <template #icon><mu-icon :name="item.icon" :size="18" /></template>
  </mu-step>
</mu-steps>
<mu-button @click="active=(active+1)%4">下一步</mu-button>`,list('steps',[{title:'创建',icon:'folder'},{title:'配置',icon:'settings'},{title:'完成',icon:'check'}]))
for(const tag of ['dialog','drawer']){
  const drawer=tag==='drawer'
  const options=drawer?{direction:['方向','rtl',['rtl','ltr','ttb','btt']]}:{draggable:['允许拖动',true],fullscreen:['全屏',false]}
  demo(tag,drawer?'方向与圆角':'编辑资料',{open:['打开',false],name:['项目名称','MuUI'],radius:drawer?['圆角',0,[0,32]]:radius,...options},`<mu-button type="primary" @click="open=true">${drawer?'打开抽屉':'打开对话框'}</mu-button>
<mu-${tag} v-model="open" title="编辑项目" :radius="radius" ${drawer?'size="400px" :direction="direction"':'width="450px" :draggable="draggable" :fullscreen="fullscreen"'} destroy-on-close>
  <mu-input v-model="name" clearable aria-label="项目名称" />
  <template #footer>
    <mu-button @click="open=false">关闭</mu-button>
    <mu-button type="primary" :disabled="!name.trim()" @click="save">保存</mu-button>
  </template>
</mu-${tag}>`,`import { toast } from 'muui-kit'
function save() {
  open.value = false
  toast.success('已保存 ' + name.value)
}`)
}
demo('dialog','嵌入表格',{open:['打开',false]},`<mu-button @click="open=true">查看项目</mu-button>
<mu-dialog v-model="open" title="项目清单" width="560px">
  <mu-table :data="rows"><mu-table-column prop="title" label="名称" /><mu-table-column prop="team" label="团队" /></mu-table>
</mu-dialog>`,list('rows',rows))
demo('dialog','二次确认',{open:['打开',false]},`<mu-button type="danger" plain @click="open=true">归档</mu-button>
<mu-dialog v-model="open" width="380px" title="归档项目" :close-on-click-modal="false">
  归档后仍可查看历史记录。
  <template #footer><mu-button @click="open=false">取消</mu-button><mu-button type="danger" @click="open=false;toast.success('已归档')">确认归档</mu-button></template>
</mu-dialog>`,'import { toast } from "muui-kit"')
demo('collapse','标题、状态与图标',{value:['选中项','1',{choices:['1','2'],clearable:true}],title:['标题','项目说明'],status:['状态','已完成'],disabled},`<mu-collapse v-model="value" accordion style="width:100%">
  <mu-collapse-item name="1" :disabled="disabled">
    <template #header><strong>{{ title }}</strong></template>
    <template #value><mu-tag type="success">{{ status }}</mu-tag></template>
    <template #icon="{ isActive }"><mu-icon name="chevron-down" :rotate="isActive ? 180 : 0" /></template>
    自定义头部、右侧状态和展开图标。
  </mu-collapse-item>
  <mu-collapse-item name="2" title="成员与权限">管理员可邀请新成员。</mu-collapse-item>
</mu-collapse>`)

demo('input','实例方法与密码',{value:['内容','sample-42'],clearable},`<mu-input ref="field" v-model="value" type="password" show-password :clearable="clearable" />
<mu-button @click="field.select()">全选</mu-button>
<mu-button @click="field.clear()">清空并聚焦</mu-button>`,'const field = ref(null)')
demo('select','选项模板',{value:['已选项目',1],items:['项目选项',rows.map(r=>({value:r.id,label:r.title,team:r.team})),'items'],heading:['顶部说明','选择项目'],clearable},`<mu-select v-model="value" :clearable="clearable" filterable>
  <template #header><small>{{ heading }}</small></template>
  <mu-options :options="items">
    <template #item="{ option }">
      <span>{{ option.label }}</span><small>{{ option.team }}</small>
    </template>
  </mu-options>
</mu-select>`)
demo('table','展开行与汇总',{items:['项目数据',rows,'items'],summary:['显示汇总',true],note:['展开说明','交付团队']},`<mu-table :data="items" row-key="id" :show-summary="summary" :summary-method="summaryRow">
  <mu-table-column type="expand" width="44">
    <template #default="{ row }">{{ note }} · {{ row.team }}</template>
  </mu-table-column>
  <mu-table-column prop="title" label="项目" />
  <mu-table-column prop="progress" label="完成度" sortable>
    <template #default="{ row }">{{ row.progress }}%</template>
  </mu-table-column>
</mu-table>`,`function summaryRow({ data }) {
  const total = data.reduce((sum, row) => sum + row.progress, 0)
  return ['', '平均进度', data.length ? Math.round(total / data.length) + '%' : '—']
}`)
demo('table','虚拟滚动',{height:['高度',280,[160,440,20]]},`<mu-table-v2 :data="data" :columns="columns" :height="height" row-key="id" />`,`const columns = [{ dataKey: 'id', title: '序号' }, { dataKey: 'label', title: '文件名' }]
const data = Array.from({ length: 2000 }, (_, id) => ({ id, label: '文档 ' + id }))`)
demo('tabs','动态页签',{value:['当前项',1],items:['页签内容',rows.map(r=>({id:r.id,title:r.title,team:r.team})),'items'],heading:['页签前缀','']},`<mu-tabs v-model="value" :closable="items.length > 1" @tab-remove="close" style="width:100%">
  <template #header="{ label }">{{ heading }}{{ label }}</template>
  <mu-tab-pane v-for="item in items" :key="item.id" :name="item.id" :label="item.title">
    {{ item.team }}
  </mu-tab-pane>
</mu-tabs>`,`function close(id) {
  items.value = items.value.filter(item => item.id !== id)
  if (value.value === id) value.value = items.value[0]?.id
}`)
demo('upload','自定义上传与大小限制',{files:['文件',[]],maxSize:['上限 MB',5,[1,25]],value:['状态','等待文件','output']},`<mu-upload v-model:file-list="files" multiple :max-size="maxSize" :http-request="simulate"
  @success="value='已完成'" @error="value='文件超过限制或上传失败'">
  选择文件模拟上传
  <template #tip>仅在本地演示，单个文件最大 {{ maxSize }} MB</template>
</mu-upload>`,`async function simulate({ file, onProgress }) {
  for (let percent = 20; percent <= 100; percent += 20) {
    await new Promise(resolve => setTimeout(resolve, 160))
    onProgress({ percent })
  }
  return { name: file.name }
}`)
demo('tree','虚拟树与定位',{height:['树高度',240,[140,380,20]],value:['定位编号',320,[1,999]]},`<mu-tree-v2 ref="tree" :data="items" :height="height" highlight-current />
<mu-button @click="locate">定位节点 {{ value }}</mu-button>`,`const tree = ref(null)
const items = Array.from({ length: 1000 }, (_, id) => ({ id, label: '文件夹 ' + id }))
function locate() {
  tree.value.setCurrentKey(value.value)
  tree.value.scrollToNode(value.value)
}`)
demo('timepicker','固定时间段',{value:['绑定值','09:30'],size:commonSize,clearable,disabled,step:['间隔','00:30',['00:15','00:30','01:00']]},`<mu-time-select v-model="value" start="08:00" end="18:00" :step="step" min-time="08:30"
  :size="size" :clearable="clearable" :disabled="disabled" placeholder="选择预约时间" />`)
demo('datepicker','禁用周末',{value:['绑定值','2026-06-18'],weekends:['禁用周末',true]},`<mu-date-picker v-model="value" :disabled-date="disabledDate" value-format="YYYY-MM-DD" />`,`function disabledDate(date) {
  return weekends.value && [0, 6].includes(date.getDay())
}`)
demo('carousel','手动切换',{items:['轮播内容',rows.map(r=>({id:r.id,title:r.title,team:r.team})),'items'],current:['当前索引',0,'output']},`<mu-carousel ref="carousel" height="156px" :autoplay="false" arrow="never" @change="current=$event">
  <mu-carousel-item v-for="item in items" :key="item.id">
    <div style="height:100%;display:grid;place-content:center;text-align:center;background:var(--mu-tint)">
      <strong>{{ item.title }}</strong><small>{{ item.team }}</small>
    </div>
  </mu-carousel-item>
</mu-carousel>
<mu-button @click="carousel.prev()">上一张</mu-button>
<mu-button @click="carousel.next()">下一张</mu-button>`,'const carousel = ref(null)')

demos.push(...recipes)
demos.push(...extensions)

export const styleSections={
  color:['色彩','design'],border:['边框','border'],spacing:['边距','move'],
  utilities:['布局工具','grid'],ellipsis:['文字省略','more'],transition:['过渡动画','layers']
}
export const examples=[
  ...demos.filter(e=>!Object.hasOwn(styleSections,e.page)),
  ...Object.keys(styleSections).flatMap(group=>demos.filter(e=>e.page===group)
    .map(e=>({...e,page:'styles',group,title:e.basic?styleSections[group][0]:e.title})))
]
