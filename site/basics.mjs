// The first example on each page uses only content, binding and indispensable data.
export const basics=[]
function basic(page,description,template,initial){
  const state=initial===undefined?{}:{value:['绑定值',initial]}
  basics.push({page,title:'基础用法',description,template,state,script:'',basic:true})
}
basic('button','按钮文字放在默认插槽中。','<mu-button>保存</mu-button>')
basic('link','用 href 指定链接目标。','<mu-link href="#guide/start">使用指南</mu-link>')
basic('icon','通过名称使用内置线性图标。','<mu-icon name="layers" />')
basic('color','引入 muui-kit/style.css 后，直接使用语义色类。颜色跟随明暗主题。','<span class="mu-text-primary">品牌色</span>')
basic('spacing','每档为 4px，p 表示内边距，m 表示外边距。','<div class="mu-p-4 mu-bg-primary-soft">四周留出 16px</div>')
basic('utilities','组合弹性布局、网格与对齐工具类。','<div class="mu-flex mu-gap-3"><span>设计</span><span>开发</span><span>测试</span></div>')
basic('ellipsis','限制容器宽度后，超出一行的内容会自动省略。','<span class="mu-ellipsis" style="width:180px">新版工作区设计规范与多端适配说明.pdf</span>')
basic('transition','Vue 内置 Transition 根据 name 自动添加进场和离场类。动画遵循系统减少动态效果设置。',`<mu-button @click="value = !value">切换显示</mu-button>
<transition name="mu-fade">
  <span v-if="value" class="mu-text-success">已同步</span>
</transition>`,true)
basic('typography','文字继承页面的字体与颜色。','<mu-typography>让每一次协作更简单。</mu-typography>')
basic('border','mu-border 只添加 1px 描边。需要留白时单独使用间距类。','<div class="mu-border">工作区</div>')
basic('layout','一行最多 24 个等宽单位。每列默认占 24 栏，两个 span 为 12 的列各占一半。',`<mu-row>
  <mu-col :span="12"><div class="mu-bg-primary-soft mu-p-3 mu-text-center">12</div></mu-col>
  <mu-col :span="12"><div class="mu-bg-success-soft mu-p-3 mu-text-center">12</div></mu-col>
</mu-row>`)
basic('container','用语义化子组件划分顶栏和内容区。',`<mu-container>
  <mu-header>团队空间</mu-header>
  <mu-main>项目列表</mu-main>
</mu-container>`)
basic('card','直接放入卡片正文。','<mu-card>欢迎来到团队工作区</mu-card>')
basic('divider','默认在两个内容区之间绘制水平分割线。','<mu-divider />')
basic('input','输入内容，观察 v-model 同步更新。','<mu-input v-model="value" />','')
basic('inputnumber','使用上下箭头调整数值，也可以直接输入。','<mu-input-number v-model="value" />',1)
basic('select','选择一个项目，绑定值来自选项的 value。',`<mu-select v-model="value">
  <mu-option value="设计" />
  <mu-option value="开发" />
  <mu-option value="测试" />
</mu-select>`,'')
basic('cascader','依次选择父级和子级，得到完整路径。',`<mu-cascader v-model="value" :options="[
  { label: '设计', value: 'design', children: [
    { label: '交互', value: 'ux' }, { label: '视觉', value: 'ui' }
  ] },
  { label: '研发', value: 'dev' }
]" />`,[])
basic('radio','同组单选项共用一个绑定值。',`<mu-radio-group v-model="value">
  <mu-radio value="公开" />
  <mu-radio value="私密" />
</mu-radio-group>`,'公开')
basic('checkbox','单个复选框绑定布尔值。','<mu-checkbox v-model="value">记住我的选择</mu-checkbox>',false)
basic('switch','点击开关切换开启与关闭状态。','<mu-switch v-model="value" />',false)
basic('slider','拖动滑块或使用方向键调整数值。','<mu-slider v-model="value" />',40)
basic('timepicker','点击输入框选择时间，确认后写入绑定值。','<mu-time-picker v-model="value" />',null)
basic('datepicker','点击输入框，在日历中选择日期。','<mu-date-picker v-model="value" />',null)
basic('datetimepicker','选择日期和时间后点击确定。','<mu-date-time-picker v-model="value" />',null)
basic('upload','选择、拖入或粘贴文件。未配置上传地址或自定义请求时，文件仅保留在本地。','<mu-upload />')
basic('rate','点击星形图标评分。','<mu-rate v-model="value" />',0)
basic('colorpicker','点击色块打开调色面板。','<mu-color-picker v-model="value" />','#3a83f7')
basic('transfer','勾选条目，通过中间的箭头移动。',`<mu-transfer v-model="value" :data="[
  { key: 1, label: '查看' }, { key: 2, label: '编辑' }
]" />`,[])
basic('form','将输入控件放入表单项，使用 label 标明字段名称。',`<mu-form>
  <mu-form-item label="姓名">
    <mu-input v-model="value" />
  </mu-form-item>
</mu-form>`,'')
basic('table','传入行数据，用 prop 指定列读取的字段。',`<mu-table :data="[{ name: '工作台' }, { name: '组件库' }]">
  <mu-table-column prop="name" label="项目" />
</mu-table>`)
basic('tag','用默认插槽显示一个标签。','<mu-tag>进行中</mu-tag>')
basic('progress','使用 percentage 设置完成百分比。','<mu-progress :percentage="45" />')
basic('tree','用 children 描述层级，点击节点展开或收起。',`<mu-tree :data="[
  { id: 1, label: '工作区', children: [{ id: 2, label: '项目文档' }] }
]" />`)
basic('pagination','指定记录总数，分页器自动计算页数。','<mu-pagination :total="50" />')
basic('badge','在内容右上角显示数量。','<mu-badge :value="3">收件箱</mu-badge>')
basic('timeline','按子项顺序展示事件。',`<mu-timeline>
  <mu-timeline-item>创建项目</mu-timeline-item>
  <mu-timeline-item>邀请成员</mu-timeline-item>
</mu-timeline>`)
basic('carousel','使用默认插槽放入轮播项，悬停时暂停自动切换。',`<mu-carousel>
  <mu-carousel-item>项目概览</mu-carousel-item>
  <mu-carousel-item>团队动态</mu-carousel-item>
</mu-carousel>`)
basic('toast','点击即可显示默认成功提示。','<mu-toast>保存</mu-toast>')
basic('loading','通过布尔值控制局部加载状态。','<mu-loading v-model="value">正在获取项目列表</mu-loading>',true)
basic('popconfirm','把触发按钮放入 reference 插槽。',`<mu-popconfirm title="确认删除？">
  <template #reference><mu-button>删除</mu-button></template>
</mu-popconfirm>`)
basic('tooltip','悬停或通过键盘聚焦按钮查看提示。','<mu-tooltip content="保存到工作区"><mu-button>保存</mu-button></mu-tooltip>')
basic('popover','点击按钮查看默认插槽中的内容。',`<mu-popover>
  <template #reference><mu-button>查看详情</mu-button></template>
  项目包含 12 个文件。
</mu-popover>`)
basic('navmenu','每个菜单项使用唯一的 index。',`<mu-nav-menu>
  <mu-menu-item index="home">工作台</mu-menu-item>
  <mu-menu-item index="files">我的文件</mu-menu-item>
</mu-nav-menu>`)
basic('tabs','默认选中首个页签，点击标题查看对应内容。',`<mu-tabs>
  <mu-tab-pane label="项目">项目概览</mu-tab-pane>
  <mu-tab-pane label="成员">团队成员</mu-tab-pane>
</mu-tabs>`)
basic('breadcrumb','按路径层级依次放入导航项。',`<mu-breadcrumb>
  <mu-breadcrumb-item>工作区</mu-breadcrumb-item>
  <mu-breadcrumb-item>文档</mu-breadcrumb-item>
</mu-breadcrumb>`)
basic('dropdown','点击触发按钮，在下拉面板中选择操作。',`<mu-dropdown>
  <mu-button>更多</mu-button>
  <template #dropdown>
    <mu-dropdown-menu>
      <mu-dropdown-item>复制</mu-dropdown-item>
      <mu-dropdown-item>移动</mu-dropdown-item>
    </mu-dropdown-menu>
  </template>
</mu-dropdown>`)
basic('steps','默认从第一个步骤开始。',`<mu-steps>
  <mu-step title="创建" />
  <mu-step title="配置" />
  <mu-step title="完成" />
</mu-steps>`)
for(const [page,title] of [['dialog','对话框'],['drawer','抽屉']]){
  basic(page,'点击按钮打开'+title+'，按 Esc 或点击关闭图标返回。',`<mu-button @click="value = true">打开${title}</mu-button>
<mu-${page} v-model="value">${title}内容</mu-${page}>`,false)
}
basic('collapse','点击标题展开详情，默认可同时打开多项。',`<mu-collapse>
  <mu-collapse-item title="项目说明">团队共享的设计资料。</mu-collapse-item>
  <mu-collapse-item title="成员权限">管理员可以邀请成员。</mu-collapse-item>
</mu-collapse>`)

basic('notification','点击按钮显示通知。鼠标悬停时暂停计时。','<mu-button @click="value = true">显示通知</mu-button>\n<mu-notification v-model="value" title="更新完成">新的工作区已准备好。</mu-notification>',false)
basic('pageheader','页头保留返回入口，右侧可放置当前页面的操作。','<mu-page-header content="项目设置" @back="value = true" />\n<span v-if="value">已触发返回</span>',false)
basic('backtop','滚动下方列表超过 200 像素，在窗口右下角点击箭头返回列表顶部。',`<div id="basic-scroll" style="height:150px;overflow:auto;width:100%">
  <p v-for="i in 26" :key="i">工作记录 {{ i }}</p>
</div>
<mu-backtop target="#basic-scroll" />`)
basic('affix','在下方容器内滚动，工具栏会停留在容器上沿。',`<div style="height:160px;width:100%;overflow:auto">
  <section id="basic-affix">
    <p>滚动查看项目记录</p>
    <mu-affix target="#basic-affix"><div style="padding:10px;background:var(--mu-tint)">项目记录</div></mu-affix>
    <p v-for="i in 16" :key="i">第 {{ i }} 条记录</p>
  </section>
</div>`)
basic('segmented','点击选项或使用方向键切换。',`<mu-segmented v-model="value" :options="['日', '周', '月']" />`,'周')
basic('skeleton','在数据加载期间显示占位内容。','<mu-skeleton />')
basic('avatar','默认使用内置用户图标，也可在插槽中填写姓名缩写。','<mu-avatar />')
basic('calendar','默认从周一开始。点击日期选中，使用箭头切换月份。','<mu-calendar v-model="value" />',null)
basic('descriptions','使用子组件将每个字段的名称和内容配对。',`<mu-descriptions>
  <mu-descriptions-item label="项目">MuUI Kit</mu-descriptions-item>
  <mu-descriptions-item label="版本">3.0.0</mu-descriptions-item>
  <mu-descriptions-item label="许可">MIT</mu-descriptions-item>
</mu-descriptions>`)
basic('image','传入图片地址即可显示。',`<mu-image src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22280%22%20height%3D%22150%22%3E%3Crect%20width%3D%22280%22%20height%3D%22150%22%20fill%3D%22%23bdddf8%22%2F%3E%3Ccircle%20cx%3D%22197%22%20cy%3D%2242%22%20r%3D%2224%22%20fill%3D%22%23fff5be%22%2F%3E%3Cpath%20d%3D%22M0%20140L100%2030%20230%20140%20280%2086V150H0Z%22%20fill%3D%22%234d82ae%22%2F%3E%3Cpath%20d%3D%22M0%2084Q80%20155%20173%20100T280%2088V150H0Z%22%20fill%3D%22%23213a66%22%2F%3E%3C%2Fsvg%3E" alt="山谷日出" />`)
