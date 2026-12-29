// Inline sample images keep downloaded examples and the local preview self-contained.
export const extensions=[]
function sample(page,title,description,state,template,script=''){
  extensions.push({page,title,description,state,template,script})
}
const pictures=`const photos = [
  ['#bdddf8', '#4270aa', '#22486e'],
  ['#ffe4b8', '#ea9c70', '#894e61'],
  ['#bae4de', '#55a49a', '#245766']
].map(([sky, hills, land]) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 200" width="560" height="400">' +
    '<path fill="' + sky + '" d="M0 0h280v200H0z"/><circle fill="#fff9dc" cx="188" cy="61" r="27"/>' +
    '<path fill="' + hills + '" d="M0 146L93 44l100 106 55-66 32 38v78H0Z"/>' +
    '<path fill="' + land + '" d="M0 110Q60 180 140 139T280 109v91H0Z"/></svg>'
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
})`
const images=pictures+`
const pictures = ref(photos.slice(0, 2).map((url, i) => ({
  name: ['山谷.svg', '晚霞.svg'][i], uid: i + 1, status: 'success', url
})))`
const dimensions={width:['图片宽度',96,[48,180,4]],height:['图片高度',96,[48,180,4]]}
sample('upload','照片墙','accept="image" 接收图片。点击缩略图可放大、切换和缩放。达到上限时隐藏加号，移除后恢复。',{...dimensions,limit:['数量上限',4,[2,8]],hide:['达到上限隐藏',true]},`<mu-upload v-model:file-list="pictures" accept="image" list-type="picture-card"
  multiple :limit="limit" :hide-on-limit="hide" :width="width" :height="height" :auto-upload="false" />`,images)
sample('upload','自定义缩略图','thumbnail 插槽只替换图片。使用 file 插槽可以完整控制一行内容。',{...dimensions,round:['圆形预览',true]},`<mu-upload v-model:file-list="pictures" list-type="picture" accept=".jpg,.jpeg,.png,.webp,.svg"
  :width="width" :height="height" :auto-upload="false">
  <template #thumbnail="{ file }">
    <mu-image :src="file.url" :preview-src-list="[file.url]" :alt="file.name"
      :style="{ borderRadius: round ? '50%' : '8px' }" />
  </template>
</mu-upload>`,images)
sample('upload','图片列表缩略图','width、height 只作用于图片。扩展名用英文逗号分隔，也可以与 MIME 混用。PDF 保持文件行样式。',{width:['宽度',72,[40,144,4]],height:['高度',54,[40,144,2]],fit:['填充','cover',['cover','contain','fill']]},`<mu-upload v-model:file-list="pictures" list-type="picture" multiple
  :width="width" :height="height" :fit="fit" accept="image,.pdf" :auto-upload="false">
  <template #trigger>选择图片或 PDF</template>
</mu-upload>`,images+`
pictures.value.push({ name: '项目说明.pdf', status: 'success', uid: 3 })`)
sample('upload','上传目录','directory 开启目录选择，保留 file.path 相对路径。内置请求会附加 relativePath 字段。目录拖放需要浏览器支持。',{files:['已选文件',[]],accept:['类型','file',['file','image','.md,.txt','.png,.jpg']]},`<mu-upload v-model:file-list="files" directory :auto-upload="false" :accept="accept">
  <template #trigger><mu-icon name="folder-open" :size="24" /> 选择或拖入文件夹</template>
  <template #tip>本地读取目录，不发送文件。</template>
</mu-upload>`)
sample('upload','手动上传','file 接收任意文件，image 限图片，也可传 .pdf,.txt 等扩展名。选择后点击提交。示例用本地请求模拟进度。',{files:['文件列表',[]],accept:['类型','.pdf,.txt',['file','image','.pdf,.txt']],value:['状态','等待选择','output']},`<mu-upload ref="uploader" v-model:file-list="files" :accept="accept" multiple
  :auto-upload="false" :http-request="send" @reject="value = '不支持的文件类型'"
  @success="value = '上传完成'" @change="file => { if (file.status === 'ready') value = '准备上传' }">
  <template #trigger>选择文件</template>
</mu-upload>
<mu-button type="primary" :disabled="!files.length" @click="uploader.submit()">开始上传</mu-button>
<mu-button :disabled="!files.length" @click="uploader.abort(); value = '已取消'">取消上传</mu-button>`,`const uploader = ref(null)
async function send({ file, onProgress }) {
  for (let i = 1; i <= 5; i++) {
    await new Promise(resolve => setTimeout(resolve, 180))
    onProgress({ percent: i * 20 })
  }
  return { name: file.name }
}`)
sample('input','多行文本与字数','右下角可拖动调整高度。设置 resize="none" 可关闭手柄。',{value:['内容',''],resize:['拖拽','vertical',['vertical','none','both']],count:['字数',true]},`<mu-input v-model="value" type="textarea" :maxlength="120" :show-word-limit="count"
  :resize="resize" placeholder="写下项目说明" />`)
sample('table','固定列','左右拖动表格观察固定列。fixed 或 left 固定到左侧，right 固定到右侧，支持连续固定多列。',{pin:['固定左列',true],border:['边框',true]},`<mu-table :data="rows" :border="border" stripe>
  <mu-table-column :fixed="pin" prop="title" label="项目" width="118" />
  <mu-table-column label="负责人" prop="owner" width="170" />
  <mu-table-column label="最后更新" prop="date" width="240" />
  <mu-table-column label="说明" prop="note" width="360" />
  <mu-table-column fixed="right" label="状态" width="90">
    <template #default="{ row }"><mu-tag :type="row.done ? 'success' : 'primary'">{{ row.done ? '已完成' : '进行中' }}</mu-tag></template>
  </mu-table-column>
</mu-table>`,`const rows = [
  { title: '桌面端', owner: '林晓', date: '2026-06-12', note: '完成上传与预览', done: true },
  { title: '工作区', owner: '陈宇', date: '2026-06-18', note: '调整表格列宽', done: false },
  { title: '图标库', owner: '周清', date: '2026-06-22', note: '统一描边宽度', done: true }
]`)
sample('notification','通知位置与关闭','duration 为 0 时由用户关闭。多条通知按位置堆叠。',{position:['位置','top-right',['top-left','top-right','bottom-left','bottom-right']],type:['状态','success',['info','success','warning','error']],duration:['时长 ms',4500,[0,8000,500]]},`<mu-button type="primary" @click="show">发送通知</mu-button>
<mu-button @click="notification.closeAll()">关闭全部</mu-button>`,`import { notification } from 'muui-kit'
function show() {
  notification({ title: '资料同步', message: '已处理 12 个文件。', type: type.value,
    position: position.value, duration: duration.value })
}`)
sample('pageheader','自定义页头','通过插槽添加图标、内容和操作按钮。',{title:['标题','成员管理'],value:['操作','等待操作','output']},`<mu-page-header @back="value = '返回列表'">
  <template #icon><mu-icon name="chevron-left" /></template>
  <template #content>{{ title }}</template>
  <template #extra><mu-button size="small" @click="value = '编辑成员'">编辑</mu-button></template>
</mu-page-header>`)
sample('backtop','滚动阈值','滚动内容后出现自定义返回按钮。',{threshold:['显示阈值',80,[10,300]]},`<div id="log-panel" style="height:145px;width:100%;overflow:auto">
  <p v-for="n in 30" :key="n">日志 {{ n }}</p>
</div>
<mu-backtop target="#log-panel" :visibility-height="threshold" :bottom="92"><mu-icon name="chevron-up" /></mu-backtop>`)
sample('affix','限制范围与偏移','仅在第一部分区域固定，继续滚动时标题跟随内容移出。',{offset:['顶部偏移',8,[0,40]]},`<div style="width:100%;height:184px;overflow:auto">
  <section id="list-area">
    <p>本周</p>
    <mu-affix target="#list-area" :offset="offset"><div style="background:var(--mu-tint);padding:10px">最近修改</div></mu-affix>
    <p v-for="i in 8" :key="i">版本记录 {{ i }}</p>
  </section>
  <p v-for="i in 8" :key="i">已归档 {{ i }}</p>
</div>`)
sample('segmented','图标与禁用项','使用默认插槽展示图标和文字。',{value:['选中','list',{choices:[{value:'list',label:'列表'},{value:'grid',label:'网格'}]}],block:['填满宽度',false],direction:['方向','horizontal',['horizontal','vertical']]},`<mu-segmented v-model="value" :direction="direction" :block="block" :options="items">
  <template #default="{ item }"><mu-icon :name="item.value" :size="16" /> {{ item.label }}</template>
</mu-segmented>`,`const items = [{ value: 'list', label: '列表' }, { value: 'grid', label: '网格' }, { value: 'calendar', label: '日历', disabled: true }]`)
sample('skeleton','自定义骨架与加载切换','关闭加载后展示默认插槽。',{loading:['加载中',true],animated:['动画',true]},`<mu-switch v-model="loading" active-text="加载中" />
<mu-skeleton :loading="loading" :animated="animated">
  <template #template>
    <mu-skeleton-item variant="circle" />
    <mu-skeleton-item variant="h1" width="50%" />
    <mu-skeleton-item />
  </template>
  <mu-card><mu-avatar>林</mu-avatar> 林晓 · 产品设计</mu-card>
</mu-skeleton>`)
sample('image','图片预览与缩放','点击缩略图打开预览。方向键切换，滚轮缩放，Esc 关闭。',{fit:['填充','cover',['cover','contain','fill']],lazy:['懒加载',true]},`<mu-image v-for="(url, i) in photos" :key="i" :src="url" :alt="'风景 ' + (i+1)"
  :width="126" :height="100" :fit="fit" :lazy="lazy" :preview-src-list="photos" :initial-index="i">
  <template #error>图片不可用</template>
</mu-image>`,pictures)
sample('descriptions','边框与跨列','column 设置列数，span 合并相邻列，窄屏自动转为单列。',{border:['显示边框',true],direction:['方向','horizontal',['horizontal','vertical']]},`<mu-descriptions title="资料卡" :column="2" :border="border" :direction="direction">
  <mu-descriptions-item label="名称">MuUI Kit</mu-descriptions-item>
  <mu-descriptions-item label="类型"><mu-tag>Vue 3</mu-tag></mu-descriptions-item>
  <mu-descriptions-item label="说明" :span="2">项目成员共享的桌面端组件。</mu-descriptions-item>
</mu-descriptions>`)
sample('calendar','自定义日期内容','标记每月 8 日和 18 日，切换每周的起始日。',{value:['选中日期',new Date()],first:['周首日',0,[0,1]]},`<mu-calendar v-model="value" :first-day-of-week="first">
  <template #date-cell="{ date, data }">
    {{ date.getDate() }}
    <mu-icon v-if="[8,18].includes(date.getDate())" name="circle" :size="7" :stroke="4" :label="data.day" />
  </template>
</mu-calendar>`)
sample('avatar','图片和文字头像','加载失败时自动显示默认插槽。',{size:['尺寸',56,[24,96]],shape:['形状','circle',['circle','square']]},`<mu-avatar :src="photos[0]" :size="size" :shape="shape" />
<mu-avatar :size="size" :shape="shape">林</mu-avatar>
<mu-avatar :size="size" :shape="shape" icon="people" />`,pictures)

sample('notification','操作与倒计时','悬停暂停计时，移出时从剩余时间继续。通过 actions 插槽确认操作并关闭通知。',{open:['显示',false],duration:['关闭时间 ms',6500,[1000,12000,500]],pause:['悬停暂停',true],value:['结果','未处理','output']},`<mu-button type="primary" @click="open = true">查看邀请</mu-button>
<mu-notification v-model="open" :duration="duration" :pause-on-hover="pause" progress>
  <template #icon><mu-icon name="people" /></template>
  <template #title>工作区邀请</template>
  林晓邀请你加入设计组。
  <template #actions="{ close }">
    <mu-button size="small" type="primary" @click="value = '已加入'; close()">接受</mu-button>
    <mu-button size="small" @click="value = '稍后处理'; close()">稍后</mu-button>
  </template>
</mu-notification>`)
sample('notification','编程式控制','notification 返回实例。多个通知互相独立，离开页面时会清理预览通知。',{value:['状态','等待操作','output']},`<mu-button @click="start">开始倒计时</mu-button>
<mu-button @click="notice && notice.pause()">暂停</mu-button>
<mu-button @click="notice && notice.resume()">继续</mu-button>
<mu-button @click="notice && notice.close()">关闭</mu-button>`,`import { notification } from 'muui-kit'
const notice = ref(null)
function start() {
  notice.value?.close()
  value.value = '正在显示'
  notice.value = notification.success({
    title: '导出完成', message: '项目清单已生成', progress: true,
    duration: 8000, onClose: () => { value.value = '已关闭' }
  })
}`)
sample('pageheader','面包屑与页面操作','用 breadcrumb 标明层级，默认插槽可放置摘要。点击下方按钮将焦点移回返回入口。',{value:['当前页面','资料详情'],show:['显示返回',true]},`<mu-page-header ref="header" :show-back="show" :content="value" @back="value = '项目列表'">
  <template #breadcrumb>
    <mu-breadcrumb><mu-breadcrumb-item>工作区</mu-breadcrumb-item><mu-breadcrumb-item>资料库</mu-breadcrumb-item></mu-breadcrumb>
  </template>
  <template #extra><mu-button size="small" type="primary" @click="value = '编辑资料'">编辑</mu-button></template>
  <span>上次编辑于今天 10:30</span>
</mu-page-header>
<mu-button :disabled="!show" @click="header.focus()">聚焦返回</mu-button>`, 'const header = ref(null)')
sample('segmented','字段映射与键盘导航','映射业务数据字段。方向键跳过禁用项，Home 和 End 分别选择首尾可用项。',{value:['当前视图','all',{choices:[{value:'all',label:'全部'},{value:'done',label:'完成'}]}],size:['尺寸','default',['small','default','large']],disabled:['全部禁用',false]},`<mu-segmented ref="filter" name="filter" aria-label="筛选任务" v-model="value" :size="size"
  :options="choices" :disabled="disabled" :props="{ label: 'text', value: 'key', disabled: 'locked' }">
  <template #default="{ label, item, selected }">
    <mu-icon v-if="selected" name="check" :size="14" /> {{ label }} {{ item.count }}
  </template>
</mu-segmented>
<mu-button size="small" @click="filter.focus()">聚焦</mu-button>`,`const filter = ref(null)
const choices = [
  { text: '全部', key: 'all', count: 12 },
  { text: '待办', key: 'todo', count: 0, locked: true },
  { text: '完成', key: 'done', count: 12 }
]`)
sample('backtop','显示滚动进度','滚动项目列表，右下角按钮会显示阅读进度。也可通过实例直接返回。',{value:['阅读进度',0,'output'],smooth:['平滑滚动',true]},`<div id="reading-panel" style="height:166px;overflow:auto;width:100%">
  <p v-for="n in 24" :key="n" style="padding:10px;border-bottom:1px solid var(--mu-line)">第 {{ n }} 节 · 组件规范</p>
</div>
<mu-backtop target="#reading-panel" ref="back" :visibility-height="45" :bottom="150"
  :behavior="smooth ? 'smooth' : 'instant'" show-progress @scroll="value = $event.progress">
  <template #default="{ progress }"><small>{{ progress }}%</small></template>
</mu-backtop>
<mu-button size="small" @click="back.scrollToTop()">返回首节</mu-button>`, 'const back = ref(null)')
sample('affix','底部操作栏','滚动到底部时操作栏回到文档流。挂载到 body 可避免外层裁切，关闭固定即可比较效果。',{enabled:['启用固定',true],teleported:['挂载到 body',true],value:['状态','未提交','output']},`<div style="height:180px;width:100%;overflow:auto">
  <section id="confirm-area">
    <p v-for="n in 12" :key="n" style="padding:10px">校对条目 {{ n }}</p>
    <mu-affix target="#confirm-area" position="bottom" :teleported="teleported" :disabled="!enabled">
      <template #default="{ fixed }">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--mu-affix-bg)">
          {{ fixed ? '操作栏已固定' : '已到末尾' }}
          <mu-button size="small" type="primary" @click="value = '已确认'">确认</mu-button>
        </div>
      </template>
    </mu-affix>
  </section>
</div>`)
sample('skeleton','延迟加载与重复模板','快速完成的请求不会闪烁。自定义显示与隐藏延迟，切换加载开关观察变化。',{loading:['加载',false],count:['条数',2,[1,4]],delay:['延迟 ms',400,[0,1200,100]],value:['状态','就绪','output']},`<mu-switch v-model="loading" active-text="加载" />
<mu-skeleton :loading="loading" :count="count" :throttle="{ leading: delay, trailing: 200 }"
  @visible-change="value = $event ? '展示骨架' : '就绪'">
  <template #template="{ index }">
    <div style="display:flex;align-items:center;gap:16px">
      <mu-skeleton-item variant="circle" />
      <div style="flex:1;display:grid;gap:8px">
        <mu-skeleton-item variant="h3" :width="index % 2 ? '42%' : '60%'" />
        <mu-skeleton-item variant="caption" width="88%" />
      </div>
    </div>
  </template>
  <div v-for="n in count" :key="n" style="display:flex;align-items:center;gap:16px;padding:8px">
    <mu-avatar>{{ n }}</mu-avatar> 项目资料 {{ n }}
  </div>
</mu-skeleton>`)
sample('skeleton','骨架元素形状','组合图片、标题、正文和操作按钮，使用 radius 覆盖单个元素的圆角。',{animated:['高亮',true],radius:['图片圆角',14,[0,32]]},`<mu-skeleton :animated="animated" style="max-width:340px">
  <template #template>
    <mu-skeleton-item variant="image" :radius="radius" />
    <mu-skeleton-item variant="h1" width="55%" />
    <mu-skeleton-item variant="p" />
    <mu-skeleton-item variant="button" />
  </template>
</mu-skeleton>`)
sample('avatar','组合头像与折叠','组内共享尺寸和形状，单个头像可以覆盖。悬停、聚焦或点击折叠按钮查看其他成员，Esc 收起。',{max:['显示数量',3,[1,6]],size:['头像尺寸','default',['small','default','large']],overlap:['重叠距离',10,[0,16]],collapse:['折叠',true]},`<mu-avatar-group :size="size" :overlap="overlap" :collapse-avatars="collapse" :max-collapse-avatars="max">
  <mu-avatar v-for="(person, i) in people" :key="person" :src="photos[i]" :alt="person">{{ person }}</mu-avatar>
  <template #collapse="{ count }">+{{ count }}</template>
</mu-avatar-group>`,pictures+"\nconst people = ['林', '陈', '江', '周', '方', '许']")
sample('avatar','自定义颜色与占位','缺少图片时显示文字或图标，头像颜色也可以跟随团队设置。',{shape:['形状','square',['square','circle']]},`<mu-avatar background="#e0edff" color="#245dc4" :shape="shape">林</mu-avatar>
<mu-avatar background="#e3f6ef" color="#167d60" :shape="shape" icon="user" />
<mu-avatar background="#fbeadb" color="#ad5219" :shape="shape">陈</mu-avatar>`)
sample('descriptions','跨行与标签插槽','头像占两行。利用 label 插槽添加图标。小屏下取消跨行并按内容顺序排列。',{size:['尺寸','default',['default','small','large']],align:['对齐','left',['left','center','right']]},`<mu-descriptions title="成员详情" border :size="size" :column="2" :align="align" label-width="76">
  <template #extra><mu-tag type="success">在职</mu-tag></template>
  <mu-descriptions-item label="头像" :rowspan="2" align="center"><mu-avatar size="large">林</mu-avatar></mu-descriptions-item>
  <mu-descriptions-item><template #label><mu-icon name="user" :size="14" /> 姓名</template>林晓</mu-descriptions-item>
  <mu-descriptions-item label="团队">产品设计</mu-descriptions-item>
  <mu-descriptions-item label="权限" :span="2">编辑工作区、查看成员</mu-descriptions-item>
</mu-descriptions>`)
sample('calendar','年月选择与键盘操作','年月选择器复用 MuSelect。方向键移动焦点，Enter 确认，禁用日会被跳过。',{weekends:['禁用周末',true],adjacent:['显示相邻月',true],value:['日期',new Date()]},`<mu-calendar v-model="value" controller-type="select" :disabled-date="disabled"
  :show-adjacent="adjacent" :formatter="formatLabel" />`,`function disabled(day) {
  return weekends.value && [0, 6].includes(day.getDay())
}
function formatLabel(n, type) {
  return type === 'month' ? String(n).padStart(2, '0') + ' 月' : n + ' 年'
}`)
sample('calendar','限定周范围','传入开始和结束日期，允许跨相邻两个月。首尾补足整周，范围外的日期不可选。',{value:['选择',new Date(2026,4,27)]},`<mu-calendar v-model="value" :range="['2026-05-26','2026-06-12']">
  <template #header="{ date }"><strong>排期 · {{ date }}</strong></template>
  <template #date-cell="{ data, date }">
    {{ date.getDate() }}
    <small v-if="data.day === '2026-06-01'">发布</small>
  </template>
</mu-calendar>`)
sample('calendar','自定义导航','通过 header 插槽切换年份，或直接使用实例方法选中某天。',{value:['日期',new Date()]},`<mu-calendar ref="calendar" v-model="value">
  <template #header="{ date, selectDate }">
    <strong>{{ date }}</strong>
    <mu-button size="small" @click="selectDate('prev-year')">上年</mu-button>
    <mu-button size="small" @click="selectDate('next-year')">下年</mu-button>
  </template>
</mu-calendar>
<mu-button @click="calendar.pickDay(new Date())">返回今天</mu-button>`, 'const calendar = ref(null)')
sample('image','独立图片查看器','点击按钮打开单独的查看器。拖动平移，双击复位，键盘 + / - 缩放，0 复位。',{open:['显示预览',false],loop:['循环切换',false],progress:['显示进度',true],current:['图片索引',0,{min:0,max:2}]},`<mu-button icon="media" @click="open = true">查看相册</mu-button>
<mu-image-viewer v-if="open" :url-list="photos" :infinite="loop" :show-progress="progress"
  :initial-index="current" @close="open = false" @switch="current = $event">
  <template #progress="{ activeIndex, total }">风景 · {{ activeIndex + 1 }} / {{ total }}</template>
</mu-image-viewer>`,pictures)
sample('image','自定义工具栏','按钮和插槽共用预览状态。点击图片或下方按钮打开预览，使用缩略图序号直接定位。',{value:['缩放',100,'output']},`<mu-image ref="cover" :src="photos[0]" alt="相册封面" :width="180" :height="120"
  :preview-src-list="photos" @zoom="value = Math.round($event * 100)">
  <template #toolbar="{ setActiveItem, activeIndex, zoomIn, zoomOut, reset, scale }">
    <mu-button text v-for="i in 3" :key="i" :aria-pressed="activeIndex === i-1" @click="setActiveItem(i-1)">{{ i }}</mu-button>
    <mu-button text @click="zoomOut">−</mu-button>
    <mu-button text @click="reset">{{ Math.round(scale * 100) }}%</mu-button>
    <mu-button text @click="zoomIn">＋</mu-button>
  </template>
</mu-image>
<mu-button @click="cover.showPreview(1)">从第二张开始</mu-button>`,pictures+'\nconst cover = ref(null)')
