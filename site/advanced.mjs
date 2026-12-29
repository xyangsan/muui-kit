// Advanced recipes use the same SFC source for the live preview and downloads.
export const recipes=[]
const recipe=(page,title,description,state,template,script='')=>recipes.push({page,title,description,state,template,script})
const active=['当前项',0,[0,2]],disabled=['禁用',false],clearable=['允许清空',true]
const palette=['#3a83f7','#7357db','#0e9279','#d96929']
const members=[{key:1,label:'林晓',team:'设计'},{key:2,label:'江远',team:'开发'},{key:3,label:'方晴',team:'测试',disabled:true}]
const list=(name,items)=>'const '+name+' = '+JSON.stringify(items,null,2)
recipe('button','异步操作与加载插槽','提交时锁定按钮，在 loading 插槽中显示操作进度。',{value:['已保存次数',0,'output']},`<mu-button type="primary" :loading="saving" @click="save">
  <template #loading><mu-icon name="refresh" spin :size="15" /></template>
  {{ saving ? '保存中' : '保存更改' }}
</mu-button>`,`const saving = ref(false)
async function save() {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 700))
  value.value++
  saving.value = false
}`)
recipe('link','图标与点击事件','通过 icon 插槽添加图标，点击后记录访问次数。',{value:['点击次数',0,'output'],disabled},`<mu-link underline :disabled="disabled" @click="value++">
  <template #icon><mu-icon name="file-text" :size="16" /></template>
  查看记录 · {{ value }}
</mu-link>`)
recipe('icon','内联与备用图标','图标跟随文字颜色。未匹配名称时显示默认插槽。',{missing:['使用备用内容',false]},`<mu-button>
  <mu-icon :name="missing ? 'custom-symbol' : 'layers'" :size="18">
    <span>✦</span>
  </mu-icon>
  图层
</mu-button>`)
recipe('color','语义色板','从左到右为品牌、成功、警告和危险状态色。',{},`<div class="mu-flex mu-gap-3 mu-w-full">
  <div v-for="tone in ['primary','success','warning','danger']" :key="tone" class="mu-flex-1 mu-text-center">
    <div :class="['mu-bg-'+tone, 'mu-rounded', 'mu-py-6', 'mu-mb-2']"></div>{{ tone }}
  </div>
</div>`)
recipe('typography','多行截断','调整可见行数。内容超出后可展开全文。',{lines:['最多行数',2,[1,4]]},`<mu-typography variant="paragraph" expandable :line-clamp="lines" style="max-width:260px">
  设计文档包含项目背景、组件清单、交互说明与交付记录。更新前请先核对当前版本，保存后再通知协作成员。
</mu-typography>`)
recipe('border','组合边框','把主题色用在选中项的边界上。',{value:['选中',true]},`<div class="mu-border mu-rounded" :class="{ 'mu-border-primary':value }">
  <mu-checkbox v-model="value">同步到团队空间</mu-checkbox>
</div>`)
recipe('layout','栏偏移与对齐','使用 offset 预留空白，justify 控制整行内容的位置。',{offset:['偏移栏数',2,[0,8]]},`<mu-row :gutter="12" justify="start">
  <mu-col :span="8" :offset="offset"><div class="mu-p-3 mu-bg-primary-soft mu-rounded mu-text-center">开始</div></mu-col>
  <mu-col :span="8"><div class="mu-p-3 mu-bg-primary-soft mu-rounded mu-text-center">结束</div></mu-col>
</mu-row>`)
recipe('container','折叠侧栏','改变 Aside 宽度，让 Main 自动填满剩余空间。',{value:['折叠侧栏',false]},`<mu-container>
  <mu-aside :width="value ? 50 : 126">
    <mu-button @click="value=!value" aria-label="切换侧栏">
      <mu-icon name="menu" :size="16" />{{ value ? '' : '目录' }}
    </mu-button>
  </mu-aside>
  <mu-main>团队资源</mu-main>
</mu-container>`)
recipe('card','可折叠正文','通过 v-model:collapsed 联动外部开关，使用 footer 放置操作。',{value:['收起卡片',false],radius:['圆角',16,[0,28]]},`<mu-card v-model:collapsed="value" collapsible header="本周任务" :radius="radius">
  完成设计评审，整理交付清单。
  <template #footer><mu-button size="small" @click="value=true">收起</mu-button></template>
</mu-card>`)
recipe('divider','纵向与线型','将纵向分割线放在文字或相邻操作之间。',{line:['线型','solid',['solid','dashed','dotted']]},`<div>编辑<mu-divider direction="vertical" :border-style="line" />复制<mu-divider direction="vertical" :border-style="line" />归档</div>`)
recipe('input','格式化金额','formatter 为显示值添加千位分隔符，parser 仅向模型写入数字。',{value:['金额','68000'],clearable},`<mu-input v-model="value" :formatter="format" :parser="parse" :clearable="clearable">
  <template #prefix>¥</template><template #suffix>元</template>
</mu-input>`,String.raw`const parse = text => text.replace(/\D/g, '')
const format = text => String(text).replace(/\B(?=(\d{3})+(?!\d))/g, ',')`)
recipe('inputnumber','单位和实例方法','实例方法与箭头共用步长、最小值和最大值。',{value:['数量',4,{min:1,max:8}],disabled},`<mu-input-number ref="amount" v-model="value" :min="1" :max="8" :disabled="disabled">
  <template #suffix>件</template>
</mu-input-number>
<mu-button :disabled="disabled || value >= 8" @click="amount.increase()">增加一件</mu-button>`,'const amount = ref(null)')
recipe('select','最大选择数与自定义标签','使用 tag 作用域插槽自行渲染标签，并调用 removeTag 移除选项。',{value:['选中的标签',['设计','开发']],limit:['数量上限',3,[1,4]],clearable},`<mu-select v-model="value" multiple :options="roles" :multiple-limit="limit" :clearable="clearable">
  <template #tag="{ value: tags, removeTag }">
    <mu-tag v-for="tag in tags" :key="tag" type="success" closable @close="removeTag(tag)">{{ tag }}</mu-tag>
  </template>
  <template #footer><small>已选 {{ value.length }} / {{ limit }}</small></template>
</mu-select>`,list('roles',['设计','开发','测试','运营']))
recipe('cascader','独立面板与多选','选择末级节点。emitPath 关闭时只返回末级标识。',{value:['选中项',[]]},`<mu-cascader-panel v-model="value" :options="options" :props="{ multiple: true, emitPath: false }">
  <template #default="{ data }">{{ data.label }}</template>
</mu-cascader-panel>`,list('options',[{value:'files',label:'文件',children:[{value:'draft',label:'草稿'},{value:'final',label:'交付'}]},{value:'media',label:'素材',children:[{value:'img',label:'图片'},{value:'video',label:'视频'}]}]))
recipe('radio','按钮与禁用项','禁用单个选项，其他选项仍可选择。',{value:['尺寸','中',{choices:['小','中',{label:'大',value:'大',disabled:true}]}],disabled},`<mu-radio-group v-model="value" :disabled="disabled">
  <mu-radio-button value="小" /><mu-radio-button value="中" /><mu-radio-button value="大" disabled />
</mu-radio-group>`)
recipe('checkbox','全选与半选','选择部分项目时，全选框显示为半选。',{value:['权限',['查看']]},`<mu-checkbox :model-value="value.length === roles.length" :indeterminate="value.length > 0 && value.length < roles.length"
  @change="value = $event ? roles.slice() : []">全选</mu-checkbox>
<mu-checkbox-group v-model="value">
  <mu-checkbox v-for="role in roles" :key="role" :value="role" />
</mu-checkbox-group>`,list('roles',['查看','编辑','分享']))
recipe('switch','异步切换与自定义值','等待 before-change 返回结果后再写入状态，关闭授权可演示拦截。',{value:['状态','off',{choices:['off','on']}],allowed:['允许切换',true]},`<mu-switch v-model="value" active-value="on" inactive-value="off" active-text="已启用" inactive-text="已关闭" :before-change="authorize" />`,`async function authorize() {
  await new Promise(resolve => setTimeout(resolve, 500))
  return allowed.value
}`)
recipe('slider','双端范围与格式化','两端共享一条轨道，拖动任一端可以缩小或放大区间。',{value:['价格范围',[40,140]],disabled},`<mu-slider v-model="value" range :max="200" :step="10" :disabled="disabled" :format-tooltip="n => '¥' + n" />`)
recipe('timepicker','限制可预约时间','禁用营业时间之外的小时，分别设置绑定格式和显示格式。',{value:['预约时间','10:30']},`<mu-time-picker v-model="value" format="HH:mm" value-format="HH:mm" :disabled-hours="closed" />`,`function closed() {
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 19, 20, 21, 22, 23]
}`)
recipe('datepicker','内嵌日历与日期插槽','直接呈现日历，在每月第一天显示标记。',{value:['当前日期','2026-06-18']},`<mu-date-picker-panel v-model="value" value-format="YYYY-MM-DD">
  <template #default="{ date }">{{ date.getDate() === 1 ? '1·' : date.getDate() }}</template>
</mu-date-picker-panel>`)
recipe('datetimepicker','快捷时间','使用 shortcuts 动态计算当前时间或一小时后。',{value:['所选时间',null]},`<mu-date-time-picker v-model="value" value-format="YYYY-MM-DD HH:mm:ss" :shortcuts="shortcuts" />`,`const shortcuts = [
  { text: '现在', value: () => new Date() },
  { text: '一小时后', value: () => new Date(Date.now() + 3600000) }
]`)
recipe('upload','自定义文件行','file 插槽读取文件大小，调用实例方法移除单个文件或清空列表。',{files:['文件列表',[]]},`<mu-upload ref="upload" v-model:file-list="files" multiple :auto-upload="false" :drag="false">
  选择本地文件
  <template #file="{ file }">
    <span>{{ file.name }} · {{ file.size }} B</span>
    <mu-button text @click="upload.handleRemove(file)">移除</mu-button>
  </template>
</mu-upload>
<mu-button :disabled="!files.length" @click="upload.clearFiles()">清空列表</mu-button>`,'const upload = ref(null)')
recipe('rate','评分文案与自定义图标','用作用域插槽替换星形，并根据当前分数显示评价。',{value:['评分',3,[0,5]],clearable},`<mu-rate v-model="value" :clearable="clearable" :texts="['很差','一般','不错','满意','很满意']">
  <template #icon="{ active }"><mu-icon name="heart" :color="active ? '#df526d' : 'var(--mu-border-color)'" /></template>
</mu-rate>`)
recipe('colorpicker','内嵌调色面板','颜色变化实时写入绑定值。可点击预设色，也可以调整透明度。',{value:['颜色','#7357db'],alpha:['透明度',true]},`<mu-color-picker-panel v-model="value" :show-alpha="alpha" :predefine="tones" />
<mu-typography code :style="{color:value}">{{ value }}</mu-typography>`,list('tones',palette))
recipe('transfer','筛选与选项模板','过滤条件匹配姓名和团队，禁用项不能移动。',{value:['已选',[2]]},`<mu-transfer v-model="value" :data="members" filterable :filter-method="filter">
  <template #default="{ option }">{{ option.label }} · {{ option.team }}</template>
</mu-transfer>`,list('members',members)+`
function filter(query, person) {
  return (person.label + person.team).includes(query)
}`)
recipe('form','异步校验与重置','试着输入 admin 并提交。校验通过后可重置所有字段。',{model:['账号',{name:''}],disabled},`<mu-form ref="form" :model="model" :disabled="disabled" label-position="top" @submit="submit">
  <mu-form-item prop="name" label="账号名称" :rules="rules">
    <mu-input v-model="model.name" placeholder="输入账号" clearable />
    <template #error="{ error }">请检查账号 · {{ error }}</template>
  </mu-form-item>
  <mu-form-item>
    <mu-button type="primary" native-type="submit">提交</mu-button>
    <mu-button @click="form.resetFields()">恢复初值</mu-button>
  </mu-form-item>
</mu-form>`,`import { toast } from 'muui-kit'
const form = ref(null)
const rules = [
  { required: true, message: '不能为空' },
  { trigger: 'blur', validator: async (rule, value) => {
    await new Promise(resolve => setTimeout(resolve, 250))
    if (value === 'admin') throw new Error('已被占用')
  } }
]
async function submit() {
  if (await form.value.validate().catch(() => false)) toast.success('账号可用')
}`)
recipe('form','动态增删表单项','为数组元素设置字段路径。新增成员后可逐项校验，也可一键清除错误。',{model:['成员',{people:[{name:''}]}]},`<mu-form ref="form" :model="model" label-position="top">
  <mu-form-item v-for="(person, index) in model.people" :key="index" :prop="'people.' + index + '.name'" :label="'成员 ' + (index + 1)" required>
    <mu-input v-model="person.name" />
  </mu-form-item>
  <mu-form-item>
    <mu-button @click="model.people.push({name: ''})">添加</mu-button>
    <mu-button :disabled="model.people.length === 1" @click="model.people.pop()">移除末项</mu-button>
    <mu-button @click="form.validate(() => {})">校验</mu-button>
    <mu-button @click="form.clearValidate()">清除提示</mu-button>
  </mu-form-item>
</mu-form>`,'const form = ref(null)')

recipe('table','跨页选择与行键','使用稳定的 row-key 和 reserve-selection 记住其他分页上的勾选结果。',{selected:['已选成员',[]],page:['当前页',1,[1,2]]},`<mu-table :data="members.slice((page-1)*2, page*2)" row-key="key" @selection-change="selected=$event.map(row => row.label)">
  <mu-table-column type="selection" reserve-selection width="44" />
  <mu-table-column prop="label" label="姓名" />
  <mu-table-column prop="team" label="团队" />
</mu-table>
<mu-pagination v-model:current-page="page" :page-size="2" :total="members.length" />`,list('members',members))
recipe('tag','可选标签','使用 v-model:checked 在按下和未按下两种状态之间切换。',{checked:['选中',true],disabled,size:['尺寸','default',['small','default','large']],effect:['样式','light',['light','dark','plain']],round:['圆角',false]},`<mu-tag :size="size" :effect="effect" :round="round">全部</mu-tag>
<mu-check-tag v-model:checked="checked" :size="size" :effect="effect" :round="round" :disabled="disabled">仅看收藏</mu-check-tag>`)
recipe('progress','分段颜色和文本','拖动完成度，根据阈值改变颜色并自定义文本。',{percentage:['完成度',65,[0,100]]},`<mu-progress :percentage="percentage" :color="colors" :format="n => n === 100 ? '已完成' : n + ' / 100'" />`,list('colors',[{percentage:35,color:'#d96929'},{percentage:80,color:'#3a83f7'},{percentage:100,color:'#0e9279'}]))
recipe('tree','父子联动与半选','勾选子节点，读取半选节点和已勾选的末级节点。',{checked:['勾选状态',{}]},`<mu-tree ref="tree" :data="nodes" default-expand-all show-checkbox @check="read">
  <template #item="{ data }">{{ data.label }}</template>
</mu-tree>
<mu-button @click="tree.setCheckedKeys([1]); read()">全部勾选</mu-button>
<mu-button @click="tree.setCheckedKeys([]); read()">清空</mu-button>`,list('nodes',[{id:1,label:'项目权限',children:[{id:2,label:'查看'},{id:3,label:'管理'}]}])+`
const tree = ref(null)
function read() {
  checked.value = { leaves: tree.value.getCheckedKeys(true), partial: tree.value.getHalfCheckedKeys() }
}`)
recipe('pagination','窄屏与跳页','通过默认插槽显示当前页数，输入页码可直接跳转。',{page:['当前页',3,[1,40]]},`<mu-pagination v-model:current-page="page" :page-count="40" layout="prev,slot,next,jumper">
  <span>{{ page }} / 40</span>
</mu-pagination>`)
recipe('badge','自定义角标','用 content 插槽显示简短的状态文本。',{visible:['显示',true],label:['文字','NEW']},`<mu-badge :hidden="!visible" type="success">
  <mu-button @click="visible=!visible">项目动态</mu-button>
  <template #content>{{ label }}</template>
</mu-badge>`)
recipe('timeline','倒序与节点图标','用 dot 插槽替换节点，切换 reverse 改变时间顺序。',{reverse:['倒序',true]},`<mu-timeline :reverse="reverse">
  <mu-timeline-item timestamp="09:30" placement="top">
    <template #dot><mu-icon name="folder" :size="16" /></template>
    创建项目
  </mu-timeline-item>
  <mu-timeline-item timestamp="10:20" type="success">
    <template #dot><mu-icon name="check" :size="16" /></template>
    发布完成
  </mu-timeline-item>
</mu-timeline>`)
recipe('carousel','按名称定位','用实例方法直达指定轮播项，也可聚焦后使用左右方向键。',{current:['当前索引',0,'output']},`<mu-carousel ref="slider" :autoplay="false" :loop="false" @change="current=$event">
  <mu-carousel-item name="intro">项目概览</mu-carousel-item>
  <mu-carousel-item name="end">交付记录</mu-carousel-item>
</mu-carousel>
<mu-button @click="slider.setActiveItem('intro')">查看概览</mu-button>
<mu-button @click="slider.setActiveItem('end')">查看交付</mu-button>`,'const slider = ref(null)')
recipe('toast','手动关闭与回调','使用组件引用触发和关闭常驻消息。',{value:['状态','等待操作','output']},`<mu-toast ref="notice" message="已保存到草稿箱" :duration="0" show-close @show="value='已显示'" @close="value='已关闭'">显示常驻消息</mu-toast>
<mu-button @click="notice.close()">关闭消息</mu-button>`,'const notice = ref(null)')
recipe('loading','加载插槽','自定义等待动画，加载时阻止操作区响应点击和键盘输入。',{value:['加载中',true]},`<mu-loading v-model="value">
  <div class="mu-p-3 mu-bg-primary-soft mu-rounded mu-text-center">正在为当前项目匹配成员</div>
  <template #loading><mu-icon name="refresh" spin /> 同步中</template>
</mu-loading>`)
recipe('popconfirm','自定义确认操作','从 actions 插槽取得 confirm 和 cancel，在确认后更新结果。',{value:['状态','等待确认','output']},`<mu-popconfirm title="是否继续归档？" @confirm="value='已归档'" @cancel="value='已取消'">
  <template #reference><mu-button>归档</mu-button></template>
  <template #actions="{ confirm, cancel }">
    <mu-button size="small" @click="cancel">返回</mu-button>
    <mu-button type="danger" size="small" @click="confirm">归档</mu-button>
  </template>
</mu-popconfirm>`)
recipe('tooltip','富文本与延迟','停留片刻后出现提示。按 Esc 可提前关闭。',{delay:['等待毫秒',350,[0,1000,50]]},`<mu-tooltip placement="bottom" :show-after="delay">
  <template #content>按 <strong>Ctrl + S</strong> 保存</template>
  <mu-button>查看快捷键</mu-button>
</mu-tooltip>`)
recipe('popover','受控浮层','用 v-model:visible 控制浮层。在内容区完成操作后手动关闭。',{value:['显示',false]},`<mu-popover v-model:visible="value" title="邀请协作者">
  <template #reference><mu-button>邀请成员</mu-button></template>
  <p>复制链接后发送给同事。</p>
  <mu-button size="small" @click="value=false">我知道了</mu-button>
</mu-popover>`)
recipe('navmenu','分组与实例导航','通过分组组织同类入口。调用 updateActiveIndex 切换高亮项。',{active:['当前菜单','draft',{choices:['draft','star','team']}]},`<mu-nav-menu ref="menu" :default-active="active" @select="active=$event">
  <mu-menu-item-group title="个人空间">
    <mu-menu-item index="draft">草稿箱</mu-menu-item>
    <mu-menu-item index="star">我的收藏</mu-menu-item>
  </mu-menu-item-group>
  <mu-menu-item-group title="团队空间">
    <mu-menu-item index="team">团队文档</mu-menu-item>
  </mu-menu-item-group>
</mu-nav-menu>
<mu-button @click="menu.updateActiveIndex('team');active='team'">定位团队文档</mu-button>`,'const menu = ref(null)')
recipe('tabs','切换拦截与延迟挂载','打开编辑保护后，不能离开当前页签。解除保护后再切换。',{value:['当前页签','profile',{choices:['profile','settings']}],locked:['编辑保护',false]},`<mu-tabs v-model="value" :before-leave="() => !locked">
  <mu-tab-pane name="profile" label="资料">编辑个人资料</mu-tab-pane>
  <mu-tab-pane name="settings" label="设置" lazy>通知与隐私</mu-tab-pane>
</mu-tabs>`)
recipe('breadcrumb','自定义分隔图标','使用 separator 插槽控制各层级之间的显示。',{},`<mu-breadcrumb>
  <template #separator><mu-icon name="chevron-right" :size="14" /></template>
  <mu-breadcrumb-item href="#overview">组件库</mu-breadcrumb-item>
  <mu-breadcrumb-item>导航</mu-breadcrumb-item>
  <mu-breadcrumb-item>面包屑</mu-breadcrumb-item>
</mu-breadcrumb>`)
recipe('dropdown','多次操作与图标','选择后保持展开。用方向键在可用菜单项之间移动，按 Esc 返回。',{value:['最后命令','','output']},`<mu-dropdown :hide-on-click="false" @command="value=$event">
  <mu-button>文件操作</mu-button>
  <template #dropdown>
    <mu-dropdown-menu>
      <mu-dropdown-item command="copy"><template #icon><mu-icon name="copy" :size="16" /></template>复制</mu-dropdown-item>
      <mu-dropdown-item disabled>移动</mu-dropdown-item>
      <mu-dropdown-item divided command="save">保存副本</mu-dropdown-item>
    </mu-dropdown-menu>
  </template>
</mu-dropdown>`)
recipe('steps','可点击步骤','绑定 active 跳转步骤。子项可以单独禁用，并通过 description 插槽说明。',{active,disabled:['锁定发布',false]},`<mu-steps v-model:active="active" clickable>
  <mu-step title="信息" description="填写资料" />
  <mu-step title="设置" description="检查选项" />
  <mu-step title="发布" :disabled="disabled">
    <template #description>{{ disabled ? '尚未解锁' : '等待提交' }}</template>
  </mu-step>
</mu-steps>`)
recipe('dialog','关闭前校验','勾选保护后，遮罩、关闭按钮和 Esc 均会经过 before-close 检查。',{open:['打开',false],locked:['保护内容',true]},`<mu-button @click="open=true">编辑草稿</mu-button>
<mu-dialog v-model="open" title="编辑草稿" :before-close="check">
  <mu-checkbox v-model="locked">离开前保护草稿</mu-checkbox>
  <template #footer><mu-button @click="open=false">保存并关闭</mu-button></template>
</mu-dialog>`,`import { toast } from 'muui-kit'
function check(done) {
  if (locked.value) toast.warning('请先保存草稿或取消保护')
  else done()
}`)
recipe('drawer','调整抽屉宽度','拖动内侧边缘或聚焦分隔条后使用方向键调整宽度。',{open:['打开',false],size:['宽度',380,[260,680,10]]},`<mu-button @click="open=true">打开可调整抽屉</mu-button>
<mu-drawer v-model="open" v-model:size="size" resizable :min-size="260" :max-size="680" title="预览设置">
  当前宽度 {{ size }} px
  <template #footer><mu-button @click="open=false">完成</mu-button></template>
</mu-drawer>`)
recipe('collapse','同时展开多项','通过组件实例批量控制展开项。', {value:['展开项',['info']]},`<mu-collapse ref="sections" v-model="value">
  <mu-collapse-item name="info" title="基本信息">团队设计资源</mu-collapse-item>
  <mu-collapse-item name="history" title="版本记录">最近更新于今天</mu-collapse-item>
</mu-collapse>
<mu-button @click="sections.setActiveNames(['info','history'])">全部展开</mu-button>
<mu-button @click="sections.setActiveNames([])">全部折叠</mu-button>`,'const sections = ref(null)')
recipe('button','局部配置与按钮组','配置组件统一尺寸，组合按钮可继承禁用状态。',{size:['尺寸','small',['small','default','large']],disabled},`<mu-config-provider :size="size">
  <mu-button-group :disabled="disabled">
    <mu-button>调整</mu-button>
    <mu-button>预览</mu-button>
    <mu-button type="primary">发布</mu-button>
  </mu-button-group>
</mu-config-provider>`)

recipe('table','列筛选与自定义排序','筛选团队后点击标题排序，清除筛选会保留排序方向。',{value:['当前条件',{}]},`<mu-table ref="grid" :data="members" @filter-change="value=$event">
  <mu-table-column prop="label" label="姓名" sortable :sort-method="byName" />
  <mu-table-column prop="team" label="团队" :filters="filters" />
</mu-table>
<mu-button @click="grid.setFilter('team','设计')">只看设计</mu-button>
<mu-button @click="grid.clearFilter()">清除筛选</mu-button>`,list('members',members)+`
const grid = ref(null)
const filters = members.map(person => ({ text: person.team, value: person.team }))
function byName(a, b) {
  return a.label.localeCompare(b.label, 'zh-CN')
}`)
