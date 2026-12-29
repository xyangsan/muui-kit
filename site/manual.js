import {english,t} from './locale.mjs'
import {composition} from './controls.js'
import { createApp, h, ref } from 'vue'
import { version, toast, MuInput, MuButton } from 'muui-kit'
import { examples } from './examples.mjs'
import { source } from './source.mjs'

const {icon,$,$$,esc,copy,action}=Mu
const block=(title,body)=>`<section class="mu-lesson"><div data-heading="2" data-label="${esc(title)}"></div>${body}</section>`
const p=s=>'<p>'+s+'</p>'
const code=(s,label='Vue')=>`<div class="mu-snippet"><header>${label}${action('copy','复制代码','data-guide-copy')}</header><pre class="mu-code">${esc(s)}</pre></div>`
const link=(id,name)=>`<a href="#${id}">${name}${icon('arrow-right',13)}</a>`
const list=items=>`<ul class="v-points">${items.map(([title,body])=>`<li><strong>${title}</strong>${p(body)}</li>`).join('')}</ul>`
const example=(page,index=0)=>{
  const items=examples.filter(e=>e.page===page)
  const item=items.filter(e=>!e.basic)[index]
  return block(t(item.title),p(t(item.description||'')+link(page+'/demo-'+(items.indexOf(item)+1),t('打开这个示例','Open example')))+code(source(item,{},false,composition.value?false:'options')))
}
export function validationHelp(){
  const rules=[
    ['required','必填。空字符串、空数组、null 和 undefined 视为空，0 和 false 是有效值。'],
    ['type','email 检查邮箱格式，number 要求绑定值为数字。输入数字时可使用 MuInputNumber。'],
    ['min / max / len','对数字检查最小值、最大值或精确值，对字符串和数组检查长度。'],
    ['pattern','传入正则表达式。例如 /^[A-Za-z]+$/ 只接受英文字母。'],
    ['trigger','change 在控件更新值时检查，blur 在失焦时检查。可以传数组，同时监听两者。省略时两者都会触发。'],
    ['message','内置规则失败时显示的文字。一个字段按顺序检查，遇到第一条失败的规则即停止。'],
    ['validator','自定义函数接收规则和当前值。可返回 false、抛出 Error 或返回 Promise。使用第三个参数 callback 时，成功调用 callback()，失败调用 callback(error)。']
  ]
  return `<section class="mu-lesson v-validation" id="form/validation" aria-labelledby="validation-title">
    <div data-heading="2" data-heading-id="validation-title" data-label="校验说明"></div>
    <p>将 <code>model</code> 和 <code>rules</code> 传给 MuForm。以联系邮箱为例，表单项的 <code>prop="email"</code> 对应 <code>model.email</code> 和 <code>rules.email</code>。动态字段使用 <code>people.0.name</code> 这样的完整路径。</p>
    <p>在 MuFormItem 上单独设置 <code>rules</code> 会覆盖表单中该字段的规则。要自定义必填提示，请把 <code>required: true</code> 和 <code>message</code> 写在同一条规则中。</p>
    <div data-heading="3" data-label="规则与触发时机"></div>
    <dl>${rules.map(([key,desc])=>`<div><dt><code>${key}</code></dt><dd>${desc}</dd></div>`).join('')}</dl>
    <div data-heading="3" data-label="提交与单字段校验"></div>
    <p>在提交处理函数中调用 <code>validate()</code> 检查全部已注册字段，包括只在失焦时触发的规则。只检查邮箱时使用 <code>validateField('email')</code>。校验通过时，<code>await</code> 得到 <code>true</code>。校验失败时，在 <code>catch</code> 中按字段路径读取错误信息，例如 <code>errors.email</code>。</p>
    ${code(`<script>
import { ref } from 'vue'
import { MuForm, MuFormItem, MuInput, MuButton, toast } from 'muui-kit'

export default {
  components: { MuForm, MuFormItem, MuInput, MuButton },
  setup() {
    const form = ref(null)
    const model = ref({ email: '' })
    const rules = {
      email: [
        { required: true, message: '请填写邮箱' },
        { type: 'email', trigger: 'blur', message: '邮箱格式不正确' }
      ]
    }

    async function submit() {
      try {
        await form.value.validate()
      } catch (errors) {
        const field = Object.keys(errors)[0]
        if (field) form.value.scrollToField(field)
        return
      }
      toast.success('邮箱校验通过')
    }
    return { form, model, rules, submit }
  }
}
</script>

<template>
  <mu-form ref="form" :model="model" :rules="rules" @submit="submit">
    <mu-form-item prop="email" label="联系邮箱">
      <mu-input v-model="model.email" />
    </mu-form-item>
    <mu-button native-type="submit">提交</mu-button>
  </mu-form>
</template>`,'Vue 3 · 邮箱校验')}
    <p>也可以使用回调 <code>validate((valid, errors) =&gt; { … })</code> 获取结果。监听 <code>@validate</code> 可分别获取字段路径、是否通过和提示文字。</p>
    <div data-heading="3" data-label="错误提示与重置"></div>
    <p>用 <code>#error="{ error }"</code> 自定义提示。设置 <code>:show-message="false"</code> 只隐藏提示，校验仍会执行。</p>
    <p><code>clearValidate('email')</code> 清除邮箱的校验提示并保留输入。<code>resetFields('email')</code> 还会恢复该字段挂载时的值。省略参数则处理全部字段。</p>
  </section>`
}
const install=`import { createApp } from 'vue'
import MuUI from 'muui-kit'
import 'muui-kit/style.css'
import App from './App.vue'

createApp(App).use(MuUI).mount('#app')`
const first=`<script>
import { ref } from 'vue'
import { MuInput, MuButton, toast } from 'muui-kit'
import 'muui-kit/style.css'

export default {
  components: { MuInput, MuButton },
  setup() {
    const name = ref('我的工作区')
    return { name, save: () => toast.success('已保存 ' + name.value) }
  }
}
</script>

<template>
  <MuInput v-model="name" clearable placeholder="输入项目名" />
  <MuButton type="primary" :disabled="!name.trim()" @click="save">保存</MuButton>
</template>`
const channels=[
  ['入门',[
    ['start','快速开始','zap','从一个可交互的 Vue 3 表单开始，在项目中使用 MuUI。',()=>
      `<div class="v-intro"><div>${icon('layers',25)}<strong>MuUI Kit ${version}</strong><span>Vue 3.0+ · TypeScript</span></div>
        <p>${link('guide/installation','安装说明')} ${link('overview','浏览组件')} ${link('guide/theme','主题设置')}</p></div>`+
      block('安装到已有项目',p('在已有的 Vue 3 项目中安装。离线开发时，也可下载本地构建的压缩包。')+
        code('npm install muui-kit@'+version,'终端')+
        `<a class="mu-btn small" href="./muui-kit-${version}.tgz" download>${icon('download',16)}下载离线安装包 muui-kit-${version}.tgz</a>`)+
      block('创建第一个组件',p('将下面的示例保存到 App.vue。输入项目名称后点击保存，清空输入框时按钮会自动禁用。')+
        '<div id="vue-intro-demo" class="mu-guide-demo v-live"></div>'+code(first))+
      block('浏览用法',p('每页从默认样式开始，向下滚动即可浏览全部用法。各个示例都保留自己的输入状态，展开源码时也能继续操作预览。点击小节标题旁的链接图标，可以直接分享该示例的位置。'+link('form','查看表单用法')))+
      block('继续探索',list([['按需导入','直接在单文件组件中导入用到的组件。'+link('guide/import','了解注册方式')],['界面定制','通过主题变量更改颜色、控件高度和圆角。'+link('guide/theme','配置主题')],['组装界面','使用作用域插槽呈现业务数据。'+link('guide/slots','查看插槽')]]))],
    ['installation','安装与版本','download','检查 Vue 版本，从 npm 或本地压缩包安装 MuUI。',()=>
      block('环境要求',p('运行时需要 Vue 3.0.0 或更高的 Vue 3 版本。MuUI 自行实现组件、交互、图标与样式。请让应用和组件库共用一个 Vue 实例。')+
        code('npm ls vue\nnpm install vue@^3.0.0','终端'))+
      block('从 npm 安装',p('根据项目使用的包管理器，选择下面一条命令。')+
        code('npm install muui-kit@'+version+'\npnpm add muui-kit@'+version+'\nyarn add muui-kit@'+version,'任选一条'))+
      block('从本地压缩包安装',p('从'+link('guide/start','快速开始')+'下载离线安装包，复制到项目根目录，无需解压。')+
        code('npm install ./muui-kit-'+version+'.tgz\nnpm ls muui-kit vue','终端'))+
      block('Vue 3.0 项目',p('用组件目录中「组件总览」上方的开关统一选择示例写法。Vue 3.0 项目可复制选项式示例，组合式示例使用 &lt;script setup&gt;，需要 Vue 3.2 或更高版本的编译器。项目中的 vue 与 @vue/compiler-sfc 请使用匹配的版本。'))+
      block('样式入口',p('在应用入口导入一次样式。文件已包含基础样式与 MuUI 主题，业务覆盖样式放在它之后。')+code("import 'muui-kit/style.css'",'main.ts'))],
    ['import','完整引入与按需导入','code','按页面导入组件，或者在应用启动时一次注册。',()=>
      block('全局注册',code(install,'main.ts')+p('注册后模板中可使用 PascalCase 或短横线标签。全局方法可在 Options API 中使用 this.$muToast。'))+
      block('按需导入',p('使用具名导入时无需调用 app.use。以 ESM 构建应用可由打包工具移除未引用的 JS 导出，样式仍统一引入。')+code(first))+
      block('TypeScript 与编辑器提示',p('包内提供声明文件和全局组件类型。如果只在某个入口按需导入，请在使用它的单文件组件里显式导入。')+code("import type { MuOptionItem, MuToastOptions } from 'muui-kit'\nconst options: MuOptionItem[] = [{ label: '已完成', value: 'done' }]",'TypeScript'))],
    ['api','属性、事件与方法','sliders','区分组件属性、双向绑定、事件回调和组件实例。',()=>
      block('绑定与监听',p('字符串属性可以直接书写。布尔值、数字、对象或数组使用 : 绑定。使用 v-model 后，组件会通过 update:modelValue 写回状态。')+
        code(`<script>
import { ref } from 'vue'
import { MuInput, MuButton } from 'muui-kit'
export default {
  components: { MuInput, MuButton },
  setup() {
    const field = ref(null)
    return { query: ref(''), field, focus: () => field.value.focus() }
  }
}
</script>

<template>
  <MuInput ref="field" v-model="query" :maxlength="32"
    :disabled="false" clearable @clear="query = ''" />
  <MuButton @click="focus">聚焦</MuButton>
</template>`))+
      block('查找接口',p('在组件页选择具体子组件，通过输入框查找参数名、类型或中文说明。方法需要在挂载后通过模板引用调用。'+link('input','打开输入框 API')))],
    ['utils','工具函数','code','从包入口单独导入工具，或通过全局插件访问。',()=>
      block('按需导入',code("import { formatTime, toQuery } from 'muui-kit'\n\nconst date = formatTime(new Date(), 'YYYY-MM-DD')\nconst search = toQuery({ date, page: 1 })"))+
      block('插件方式',p('调用 app.use(MuUI) 后，在选项式组件方法里使用 this.$mu.formatTime(new Date())。组合式代码可以直接导入 utils。'+link('api','查看工具与运行示例')))],
    ['migration','从 HTML 预览迁移','swap','旧示例继续用于样式调试。Vue 工程应复制 Vue 源码。',()=>
      block('迁移检查',list([['引入入口','移除旧版 mu-ui.js 的引用，使用包导出与 style.css。不要将 mu- 标签配置为 Vue 的 isCustomElement。'],['更新事件','原生自定义事件通过 event.detail 取值。Vue 的 @change 回调直接接收组件参数。'],['更新绑定','将 value、checked 等初始属性改为 v-model。Upload 使用 v-model:file-list，Pagination 使用 v-model:current-page。'],['更新模板','将 slot="header" 替换成 &lt;template #header&gt;，使用插槽参数读取行数据或节点。']]))+
      block('调试旧示例',p('在组件页右上角选择「HTML 调试」打开旧编辑器。两个版本分别生成对应代码，参数不会跨版本保存。'+link('html/input','打开 HTML 调试')))]
  ]],
  ['设计与配置',[
    ['design','设计原则','design','为桌面应用组织一致的操作层级、间距及反馈。',()=>
      block('先明确用户任务',list([['操作层级','同一区域突出最重要的提交动作。查看、返回、取消等操作使用较轻的按钮。'+link('button','按钮示例')],['反馈时机','输入限制尽量在字段附近展示。成功保存使用短提示，需要再次决定的操作放进确认框。'+link('popconfirm','气泡确认')],['连续操作','保留筛选条件与分页状态。可逆操作允许恢复，表格批量操作明确显示选择范围。'+link('table','表格示例')]]))+
      block('键盘与窄屏',p('为只有图标的按钮提供 aria-label。保留聚焦轮廓。窄屏下缩短标签与分页项，表单标签可以移到输入框上方。'))],
    ['layout','布局与响应式','layout','通过容器组织页面区域，使用 Row 与 Col 分配 24 栏。',()=>
      block('栅格与内置样式',p('一行分为 24 栏。MuCol 的 span 默认为 24，最小为 1。偏移也会占用栏数。可用 [水平, 垂直] 分别设置 gutter。')+
        code(`<mu-row :gutter="[12, 16]">
  <mu-col :span="8" :xs="24">侧栏</mu-col>
  <mu-col :span="16" :xs="24">主区域</mu-col>
</mu-row>`)+
        p('引入 muui-kit/style.css 即可使用内置类。'+link('styles/color','色彩')+link('styles/border','边框')+link('styles/spacing','边距')+link('styles/utilities','布局工具')+link('styles/ellipsis','文字省略')+link('styles/transition','过渡动画')))+
      block('常用断点',p('xs 小于 768px，sm、md、lg、xl 分别从 768、992、1200、1920px 开始。列宽相加超过 24 时自动换行，gutter 以像素表示列之间的间距。'))+example('layout')+example('container')],
    ['config','全局配置与语言','globe','用 MuConfigProvider 统一组件尺寸、界面语言和浮层层级。',()=>
      block('应用级配置',p('在根组件外层包裹配置组件。包内提供 zhCn 和 en，可通过响应式状态切换。')+code(`<script>
import { ref } from 'vue'
import { MuConfigProvider, MuDatePicker, MuSwitch, zhCn, en } from 'muui-kit'
export default {
  components: { MuConfigProvider, MuDatePicker, MuSwitch },
  setup() {
    return { chinese: ref(true), day: ref(''), zhCn, en }
  }
}
</script>
<template>
  <MuConfigProvider :locale="chinese ? zhCn : en" size="default" :z-index="3000">
    <MuSwitch v-model="chinese" active-text="中文" inactive-text="English" />
    <MuDatePicker v-model="day" value-format="YYYY-MM-DD" />
  </MuConfigProvider>
</template>`))+
      block('组件参数',p('locale 接受 zhCn、en 或自定义文案对象。size 设置支持尺寸的控件，可选 small、default 或 large。z-index 设置选择面板和弹窗的默认层级。'))+
      block('局部配置',p('可以在某个面板中再次包裹 MuConfigProvider 并指定 size="small"。单个控件上的显式尺寸优先。预览示例默认使用中文。'))],
    ['theme','主题与深色模式','moon','调整主题变量，预览浅色与深色外观。',()=>
      block('覆盖主题变量',p('在组件库样式之后定义变量。对于会挂载到 body 的菜单或对话框，建议在 html 或 :root 上定义变量。')+
        '<button class="mu-btn" data-guide-theme>打开主题编辑器</button>'+
        code(':root {\n  --mu-color-primary: #4165e8;\n  --mu-radius: 10px;\n  --mu-card-radius: 16px;\n  --mu-control-height: 38px;\n}\nhtml[data-mu-theme="dark"] {\n  --mu-color-primary: #9988ff;\n}', 'CSS'))+
      block('组件主题',p('在组件页点击「主题变量」可直接定位相关设置。也可在编辑器中搜索中文名称或变量名，按组恢复默认值。勾选「仅导出改动」可保留其他变量的默认关联。')+
        code(':root {\n  --mu-segmented-selected-color: #185db9;\n  --mu-calendar-day-height: 44px;\n  --mu-avatar-overlap: 8px;\n  --mu-notification-radius: 16px;\n  --mu-skeleton-gap: 10px;\n  --mu-descriptions-padding: 14px;\n}', 'CSS'))+
      block('切换模式',code("document.documentElement.dataset.muTheme = 'dark'\n// 切回浅色\ndocument.documentElement.dataset.muTheme = 'light'",'浏览器端'))+
      block('图标与可访问性',p('图标继承当前文字颜色。独立图标可以通过 label 提供读屏说明。'+link('icon','分类浏览图标'))+code('<MuIcon name="layers" :size="24" :stroke="1.8" label="图层" />'))],
    ['accessibility','可访问性','eye','让键盘、读屏和触控用户都能完成关键操作。',()=>
      block('表单与焦点',list([['可读名称','为图标按钮加 aria-label。字段使用 MuFormItem 的 label 或可读的 aria-label。'],['键盘路径','用 Tab 进入输入控件，方向键选择菜单项，Esc 收起浮层。关闭后核对焦点是否回到触发器。'],['动画偏好','开启系统的减少动态效果后，MuUI 会停止图标旋转和进度高亮。'],['状态表达','警告或失败状态同时提供文字或图标，避免仅以颜色区分。']]))+code('<MuButton aria-label="收藏项目"><MuIcon name="star" /></MuButton>')]
  ]],
  ['组合实践',[
    ['slots','插槽与模板','layers','用默认插槽组合内容，用具名插槽替换局部区域。',()=>block('插槽参数',p('表格列通过 #default="{ row }" 读取当前行。树的 #item 提供 node 和 data，页签的 #header 提供 label、name 与从零开始的 index。'))+block('实时编辑子项',p('在选择器的「选项模板」、表格的「展开行与汇总」、页签的「动态页签」和轮播的「手动切换」示例中，可以修改名称、调整顺序或增删子项。展开下方的「查看源码」可以检查当前数据。复制、下载和重置仅作用于所在示例。'))+example('select',3)+example('tree')+example('tabs',1)],
    ['forms','表单与日期','work','使用 prop 关联数据和规则，按需校验、重置并处理提交。',()=>example('form')+validationHelp()+example('form',1)+example('form',2)+block('显示值和绑定值',p('format 决定界面显示，value-format 决定绑定的数据格式。未设置 value-format 时通常得到 Date 对象。月份使用 MM，分钟使用 mm。'))+example('datetimepicker')],
    ['data','数据与异步交互','table','处理远程筛选、分页和大量选项。',()=>block('异步边界',p('搜索请求可能乱序返回。示例用递增的请求编号忽略过期结果。在实际应用中替换本地延迟，按需取消前一个请求。'))+example('select',1)+example('table',1)+block('筛选和跨页选择',p('给表格设置唯一且稳定的 row-key。选择列启用 reserve-selection 后，切换页面会保留之前的勾选。清除列筛选调用 clearFilter()，清空勾选调用 clearSelection()。'))+example('table',4)+example('table',5)],
    ['feedback','浮层与消息','bell','命令式消息适合短反馈，表单编辑放在可控的对话框内。',()=>example('toast')+block('持续显示和关闭',code("import { toast } from 'muui-kit'\nconst notice = toast({ message: '正在同步', duration: 0, showClose: true })\nnotice.close()\ntoast.success('同步完成')",'JavaScript')+p('duration 使用毫秒。调用返回的 close() 关闭当前消息，toast.closeAll() 清除所有消息。'))+example('dialog')],
    ['upload','上传与文件列表','upload','区分本地选取、文件列表和上传请求。',()=>example('upload')+block('接入服务',p('本例关闭自动上传。实际接入时设置 action 或 http-request，通过 before-upload 校验，在服务端再次检查文件。paste 和 drag 默认开启。粘贴时先聚焦上传区域。'))],
    ['ssr','服务端渲染','server','保持初始渲染一致，将浏览器操作延后到挂载阶段。',()=>block('接入注意',list([['每次请求创建独立应用','服务端按请求创建 Vue 应用和响应式状态，避免用户状态共享。'],['相同的首屏结构','服务端与客户端使用一致的语言、日期和初始开关。动态主题尽量在首次绘制前设置。'],['延迟调用','在 onMounted 或点击回调中使用 toast、剪贴板、上传选择器和 DOM 测量。'],['浮层挂载','首屏保持弹窗关闭。需要服务端输出弹层时，请在框架中正确处理 Teleport 挂载目标与唯一 ID。']]))],
    ['faq','常见问题','help','从安装、样式、组件解析和版本检查开始排查。',()=>block('排查顺序',list([['组件不显示','核对组件是否已导入或全局注册，检查模板使用的标签和开发工具告警。'],['样式缺失','核对入口中是否已导入 muui-kit/style.css，检查项目中的全局样式是否覆盖了主题变量。'],['选择对象丢失','对象选项使用唯一且稳定的 value-key。远程搜索返回的对象应包含相同的键。'],['表单重置无效','设置 model、prop 以及初始值，调用模板引用的 resetFields()。'],['找不到指定 npm 版本','先使用快速开始中的本地压缩包。构建压缩包与发布是两个独立步骤。']]))]
  ]]
]
// English chapters reuse the live demos and source generator from the Chinese guide.
const englishChapters={
  start:['Start with a live form in an existing Vue 3 project.',()=>block('Install MuUI Kit',code('npm install muui-kit@'+version,'Terminal')+p(link('guide/installation','Installation options')))+
    block('Your first component',p('Save this example as App.vue. Clearing the project name disables the save button.')+'<div id="vue-intro-demo" class="mu-guide-demo v-live"></div>'+code(first))+
    block('Explore the library',p(link('overview','Components')+' '+link('guide/theme','Theme settings')))],
  installation:['Use a single Vue 3 runtime shared by the app and the library.',()=>block('Install with npm',code('npm install muui-kit@'+version+'\\nnpm ls vue muui-kit','Terminal'))+
    block('Install a local build',p('Run npm run preview in the library project. Copy the archive next to your package.json.')+code('npm install ./muui-kit-'+version+'.tgz','Terminal'))+
    block('Vue 3.0 support',p('Use the Options API examples with Vue 3.0. The Composition API snippets use script setup and require a compatible compiler. Import muui-kit/style.css once before your overrides.'))],
  import:['Register the plugin on the app or import just the components used by a view.',()=>block('Global registration',code(install,'main.ts'))+block('Named imports',code(first))],
  api:['Pass props to configure behavior, bind state with v-model and call methods through a component ref.',()=>example('input')+example('inputnumber',1)],
  utils:['Import individual helpers or use this.$mu in component methods after plugin registration.',()=>block('Named imports',code("import { formatTime } from 'muui-kit'\\nformatTime(new Date(), 'YYYY-MM-DD')",'JavaScript')+p(link('api','Browse utilities')))],
  migration:['Replace static HTML attributes with Vue bindings. Use child components and slots for repeated items.',()=>example('select')+example('table')],
  design:['Use one primary action per context. Combine semantic colors with labels and icons.',()=>example('button')+example('tag')],
  layout:['Group page regions with Container. A MuRow accepts up to 24 columns per line.',()=>example('layout')+example('container')],
  config:['Wrap part of the application in MuConfigProvider to share size and language settings.',()=>block('English locale',code("<script setup>\\nimport { MuConfigProvider, MuSelect, en } from 'muui-kit'\\n</script>\\n<template>\\n  <MuConfigProvider :locale=\"en\"><MuSelect /></MuConfigProvider>\\n</template>"))+example('button')],
  theme:['Use the palette in the header to adjust theme variables. Switch between light, dark and system modes to check contrast.',()=>block('CSS variables',code(':root { --mu-color-primary: #3978fa; --mu-radius: 10px; }','CSS')+'<button class="mu-btn" data-guide-theme>Customize theme</button>')+example('card')],
  accessibility:['Provide an accessible name for icon buttons and label each input. Test Tab, arrow keys, Enter and Escape.',()=>example('segmented',1)],
  slots:['Compose child content with the default slot. A scoped slot receives values and actions from the component.',()=>example('select',3)+example('tabs')],
  forms:['Match the field prop to both the model and the validation rule. Use format for display and value-format for stored dates.',()=>block('Validation',p(link('form/validation','Validation reference')))+example('form')+example('datepicker')],
  data:['Keep row keys stable across pages. Show loading feedback while waiting for remote data.',()=>example('select',1)+example('table',1)],
  feedback:['Use short messages for completed actions. Use a dialog for choices that require attention.',()=>example('toast')+example('dialog')],
  upload:['Choose files locally, then provide an action URL or http-request. Check type and size on the server as well.',()=>example('upload')],
  ssr:['Install the plugin on each app instance. Call DOM-dependent methods after mounting.',()=>block('Server entry',code("import { createSSRApp } from 'vue'\\nimport MuUI from 'muui-kit'\\nimport App from './App.vue'\\nexport const createApp = () => createSSRApp(App).use(MuUI)",'JavaScript'))],
  faq:['Check registration, styles and installed versions first.',()=>block('Troubleshooting',list([['Missing component','Verify the named import or global plugin registration.'],['Missing styles','Import muui-kit/style.css once at your app entry.'],['Object selection','Use a stable value-key for every option.'],['Form reset','Check the model, field path and initial value. Call resetFields() on the form ref.']]))]
}
export const chapters=channels.flatMap(([,items])=>items.map(item=>item.slice(0,3)))
export function guide(main,sidebar,key){
  const flat=channels.flatMap(([,items])=>items)
  const index=Math.max(0,flat.findIndex(([id])=>id===key))
  const [id,label,,description,body]=flat[index]
  const title=t(label),[lead,render]=english()?englishChapters[id]:[description,body]
  MuVue.sidebar(sidebar,channels.map(([name,items])=>[name,items.map(([slug,label,glyph])=>['guide/'+slug,label,glyph])]),'guide/'+id)
  const neighbor=i=>flat[i]?link('guide/'+flat[i][0],t(flat[i][1])):link('overview',t('组件总览'))
  main.innerHTML=`<article class="mu-guide" data-guide-page="${id}">
    <div class="mu-trail">${t('指南')} ${icon('chevron-right',15)} ${title}</div>
    <div class="mu-heading"><div data-title></div><p>${lead}</p></div>
    ${render()}<nav class="mu-neighbors">${neighbor(index-1)}${neighbor(index+1)}</nav></article>`
  document.title=title+' · MuUI Kit '+t('指南')
  const caption=MuVue.title($('[data-title]',main),title)
  const headings=MuVue.headings(main)
  const untitle=()=>{caption();headings()}
  const active=$('[aria-current]',sidebar)
  if(active&&(active.offsetTop<sidebar.scrollTop||active.offsetTop>sidebar.scrollTop+sidebar.clientHeight-80))sidebar.scrollTop=active.offsetTop-sidebar.clientHeight/2
  Mu.bindTopics(main)
  if(id==='start'){
    const app=createApp({
      setup(){
        const name=ref(t('我的工作区','Workspace'))
        return ()=>[
          h(MuInput,{modelValue:name.value,'onUpdate:modelValue':v=>name.value=v,clearable:true,placeholder:t('输入项目名称','Project name')}),
          h(MuButton,{type:'primary',disabled:!name.value.trim(),onClick:()=>toast.success(t('已保存 ','Saved ')+name.value)},()=>t('保存','Save'))
        ]
      }
    })
    app.mount($('#vue-intro-demo',main))
    return ()=>{untitle();app.unmount();toast.closeAll()}
  }
  return untitle
}
