// Page order is shared by the API sidebar, search results and neighbours.
export const pages=[
  ['intro','介绍','book','快速了解工具库的引入方式和适用场景。',[]],
  ['fastuse','便捷工具','sliders','处理数值边界、尺寸单位、计时和金额显示。',['range','addUnit','sleep','priceFormat']],
  ['timing','节流防抖','clock','连续点击时用节流控制执行频率。需要等待输入结束后再查询时，使用防抖。',['throttle','debounce']],
  ['object','对象操作','layers','先复制一份独立数据再编辑，或把用户偏好合并到默认配置中。',['deepClone','deepMerge']],
  ['time','时间格式化','calendar','将日期和时间戳转为适合界面展示的本地时间。',['formatTime']],
  ['shuffle','数组乱序','swap','随机打乱展示顺序，保留原始数组。',['shuffle']],
  ['guid','全局唯一标识符','hash','跨页面数据可使用随机 UUID，页面内的控件关联可以使用带可读前缀的临时标识。',['guid','uniqueId']],
  ['colorconvert','颜色转换','design','在样式使用的十六进制色值和调色面板的 RGB 分量之间转换。',['hexToRgb','rgbToHex']],
  ['color','颜色值','drop','读取 MuUI 当前主题的语义色，在图表或画布中复用界面颜色。',['themeColor']],
  ['query','对象转 URL 参数','link','将筛选条件编码成查询串，从地址恢复条件，或在已有地址上追加参数。',['toQuery','parseQuery','withQuery']],
  ['validate','规则校验','check','用内置规则或自定义正则检查输入格式。',['validate']],
  ['random','随机数值','hash','生成指定区间内的随机整数。',['randomInt']],
  ['trim','去除空格','type','按位置清除空白，保留有意义的词间间隔。',['trim']],
  ['rect','节点布局信息','layout','在渲染完成后测量元素的尺寸及视口位置。',['getRect']]
].map(([id,title,icon,lead,tools])=>({id,title,icon,lead,tools}))

export const groups=[['开发指南',pages.slice(0,2)],['工具库',pages.slice(2)]]
const required='必填'
const param=(key,type,description,initial=required)=>({key,type,description,initial})
function entry(title,summary,args,returns,initial,tip,example,recipe){
  return {title,summary,args,returns,initial,tip,example,recipe}
}
const bounds=[param('min','number','区间下限，包含该值'),param('max','number','区间上限，包含该值')]
const params=param('params','Record','字符串、数字、布尔值或其数组组成的普通对象')
const clock=(leading)=>[
  param('fn','Function','实际执行的回调。包装函数会转交调用时的参数和 this'),
  param('wait','number','时间窗口长度，单位为毫秒','250'),
  param('immediate','boolean',leading?'true 立即执行首次调用。false 在窗口结束时使用最后一次参数':'true 在开始时执行一次。false 等到停止调用后再执行',String(leading))]
const wrapped='返回可重复调用的函数。调用它的 cancel() 方法会取消等待并重置计时。'
export const docs={
  range:entry('限制数值范围','让拖动或输入后的数值始终位于允许范围内。',
    [...bounds,param('value','number','待限制的数值')],'number · 超出范围时返回最近的边界值。',[0,100,125],
    '范围不能颠倒。小数会保留原有精度。','限制进度条百分比',`const done = 17
const total = 16
const percent = total > 0 ? range(0, 100, done / total * 100) : 0
// 100`),
  addUnit:entry('补齐尺寸单位','将数字转换为 CSS 长度，已带单位的文本会原样保留。',
    [param('value','number | string','尺寸数字或 CSS 长度'),param('unit','string','补充的单位',"'px'")],'string · 去除首尾空白后的长度。',[16,'px'],
    '只补充单位，不进行 px、rem、百分比之间的换算。','设置弹性卡片尺寸',`const style = {
  width: addUnit('80%'),
  padding: addUnit(1.5, 'rem')
}`),
  sleep:entry('等待一段时间','返回一个延时完成的 Promise，可配合 await 控制异步步骤。',
    [param('ms','number','非负的等待毫秒数','0')],'Promise<void> · 等待完成后继续执行。',[300],
    '计时器执行时间受浏览器调度影响。演示允许等待 0 至 5000 毫秒。','短暂显示保存状态',`async function saved(show) {
  show('已保存')
  await sleep(1200)
  show('')
}`),
  priceFormat:entry('格式化金额','按照指定地区的数字书写习惯添加分隔符并补齐小数。',
    [param('value','number','待显示的有限数值'),param('decimals','number','保留 0 到 20 位小数','2'),param('locale','string','地区标识',"'zh-CN'")],
    'string · 仅用于显示，不包含货币符号。',[12345.6,2,'zh-CN'],'金额计算使用原始数值，最后一步再格式化。','为不同地区显示同一笔金额',`priceFormat(1234.5, 2, 'zh-CN') // 1,234.50
priceFormat(1234.5, 2, 'de-DE') // 1.234,50`),
  throttle:entry('节流','以首次调用为起点划分固定时间窗口。窗口内再次调用不会推迟结束时间。',
    clock(true),wrapped,[500,true],'适合控制重复点击或滚动回调频率。异步提交期间还应锁定按钮，避免重复提交。','控制刷新频率',''),
  debounce:entry('防抖','每次调用都会重新计时。默认等到最后一次调用后安静满 wait 毫秒才执行。',
    clock(false),wrapped,[500,false],'同一个输入框应复用同一个包装函数。组件卸载时调用 cancel()，避免旧回调更新界面。','输入结束后再搜索',''),
  deepClone:entry('深拷贝','将含有嵌套数据的对象复制成独立副本。',
    [param('value','T','支持结构化克隆的值，包括数组、Date、Map 等')],'T · 与输入结构一致的独立副本。',[{profile:{name:'林晓'},tags:['设计']}],
    '需要运行环境提供 structuredClone。Vue 响应式代理、函数和 DOM 节点无法直接克隆。','在草稿中修改资料',`const user = { profile: { name: '林晓' } }
const draft = deepClone(user)
draft.profile.name = '小林'
// user.profile.name 仍为 林晓`),
  deepMerge:entry('合并对象','递归合并普通对象。相同键以后一份数据为准，数组整体替换。',
    [param('target','object','默认配置'),param('source','object','覆盖配置')],'object · 返回新对象，两个入参均保持不变。',[{theme:{size:14,round:8}},{theme:{round:12}}],
    '使用无循环引用的普通对象。嵌套数据应当可被 structuredClone 复制。','覆盖部分主题配置',`const base = { font: { size: 14, weight: 400 }, tags: ['默认'] }
const user = { font: { weight: 600 }, tags: ['工作', '个人'] }
const config = deepMerge(base, user)
// config.font.size 为 14，tags 来自 user`),
  formatTime:entry('格式化日期','使用 YYYY、MM、DD、HH、mm、ss 依次表示年、月、日、时、分、秒。',
    [param('value','Date | string | number','日期、日期文本或毫秒时间戳'),param('format','string','输出模板，HH 按 24 小时制显示',"'YYYY-MM-DD HH:mm:ss'")],
    'string · 按当前设备本地时区生成的日期文本。',['2026-04-16T09:30:00','YYYY年MM月DD日 HH:mm'],
    '秒级时间戳请先乘 1000。无效日期会抛出 RangeError。','列表和详情使用不同精度',`const created = new Date(2026, 3, 16, 9, 30)
formatTime(created, 'MM/DD')       // 04/16
formatTime(created, 'HH:mm:ss')   // 09:30:00`),
  shuffle:entry('打乱顺序','随机排列数组元素。保留每个成员和重复项。',
    [param('items','readonly T[]','待打乱的数组')],'T[] · 返回新数组，元素仍指向原对象。',[['蓝','绿','橙','紫']],
    '每次运行都可能得到不同结果，也可能恰好保留原顺序。','随机展示三条推荐',`const pool = ['设计', '开发', '测试', '协作', '交付']
const featured = shuffle(pool).slice(0, 3)`),
  guid:entry('生成 UUID','使用运行环境的 crypto.randomUUID() 生成标准 UUID v4，无需传入参数。',
    [],'string · 由连字符分隔的 36 位标识。',[],
    '浏览器需要支持 randomUUID 的安全上下文。创建记录时生成一次并保存，避免每次重新渲染都生成新值。','为草稿分配标识',`const draft = {
  id: guid(),
  name: '待完善的设计'
}`),
  uniqueId:entry('生成临时标识','组合前缀、当前时间和模块内递增序号，适合关联控件与说明文字。',
    [param('prefix','string','可读的业务前缀',"'mu'")],'string · 形如 field-时间片段-序号。',['field'],
    '仅在当前模块实例内保证递增。跨设备、跨进程或持久化记录请使用业务系统分配的 ID。','创建一组互相关联的标识',`const inputId = uniqueId('email')
const descriptionId = inputId + '-help'`),
  hexToRgb:entry('HEX 转 RGB','将简写或完整的十六进制颜色分解为红、绿、蓝三个分量。',
    [param('hex','string','以 # 开头的 3 位或 6 位十六进制颜色')],'[number, number, number] · 每个分量的范围为 0 至 255。',['#3a83f7'],
    '不接受带透明度的 4 位或 8 位形式。','生成半透明背景',`const [r, g, b] = hexToRgb('#38f')
const tint = 'rgba(' + [r, g, b, 0.12].join(', ') + ')'`),
  rgbToHex:entry('RGB 转 HEX','将三个整数合并为带 # 的六位十六进制颜色。',
    ['r','g','b'].map((name,i)=>param(name,'number',['红','绿','蓝'][i]+'色分量，0 至 255 的整数')),
    'string · 使用小写字母，低位自动补零。',[58,131,247],'负数、小数以及大于 255 的分量都会抛出 RangeError。','将调色面板结果保存为主题色',`const channels = [8, 120, 240]
const color = rgbToHex(...channels) // #0878f0`),
  themeColor:entry('读取主题色','按语义名称获取 CSS 变量的计算值。切换明暗模式或自定义主题后可重新读取。',
    [param('name','string','primary、success、warning、danger、link、text、regular、secondary、background 或 border'),param('root','Element','从该元素读取局部主题','document.documentElement')],
    'string · 找不到颜色或服务端没有 DOM 时返回空字符串。',['primary'],
    '先引入 muui-kit/style.css。返回值是一次读取结果，切换主题时请重新取值。','绘制主题色图形',`function paint(ctx) {
  ctx.fillStyle = themeColor('primary')
  ctx.fillRect(0, 0, 120, 32)
}`),
  toQuery:entry('生成查询串','把对象中的键值对编码为查询参数，便于复制筛选条件和请求地址。',
    [params],'string · 不带开头的问号。同名数组项生成多个键值对。',[{q:'界面 设计',tag:['Vue','UI'],page:2}],
    '跳过 null 和 undefined，保留 0、false 与空字符串。嵌套对象需要先自行序列化。','保留多选筛选条件',`const query = toQuery({ status: ['open', 'done'], page: 1 })
const href = '/tasks?' + query
// /tasks?status=open&status=done&page=1`),
  parseQuery:entry('解析查询串','从完整地址或查询文本中还原参数，自动解码空格与中文。',
    [param('query','string','完整 URL、带问号或不带问号的查询串')],'Record<string, string | string[]> · 同名参数返回数组。',['?tag=Vue&tag=UI&page=2'],
    '解析结果中的数字仍为字符串。用于分页前请显式转为数值并检查范围。','恢复列表页码',`const filters = parseQuery('/tasks?page=3#list')
const page = Math.max(1, Number(filters.page) || 1)
// 3`),
  withQuery:entry('追加地址参数','保留原地址中的参数和哈希片段，将新参数放到哈希片段之前。',
    [param('url','string','原始相对路径或完整地址'),params],'string · 拼接后的新地址。',['/docs?lang=zh#basic',{q:'布局'}],
    '同名键会追加，已有值不会被覆盖。','为锚点链接增加来源',`const href = withQuery('/guide#start', { from: 'menu' })
// /guide?from=menu#start`),
  validate:entry('校验格式','可用 email、mobile、integer、hex 四种规则，也可以传入 RegExp。',
    [param('value','string','需要校验的文本'),param('rule','string | RegExp','规则名称或正则表达式')],'boolean · 匹配返回 true，未通过或未知规则返回 false。',['hello@example.com','email'],
    'mobile 检查中国大陆手机号的常见格式。自定义正则请在代码中使用，JSON 输入仅支持内置规则。','校验表单中的用户编号',`const employeeCode = /^[A-Z]{2}-[0-9]{4}$/
validate('UI-0024', employeeCode) // true
validate('24', employeeCode)      // false`),
  randomInt:entry('生成随机整数','指定最小值和最大值，包含区间的两个端点。',
    bounds,'number · 区间内的随机整数。',[1,100],'上下限以及区间长度都必须是安全整数。仅适用于普通界面随机效果。','随机选择一条提示',`const tips = ['按 Enter 保存', '按 Esc 取消', '按 Tab 切换']
const tip = tips[randomInt(0, tips.length - 1)]`),
  trim:entry('清理文本空白','可移除两端、开头、结尾或全部空白字符，包含空格、制表符和换行。',
    [param('value','string','原始文本'),param('mode','string','both 两端、start 开头、end 结尾、all 全部',"'both'")],
    'string · 清理后的新文本。',['  MuUI Kit  ','both'],'搜索词一般保留中间空格。清理分段编号时可使用 all。','区分搜索词与编号',`trim('  Vue UI  ')          // Vue UI
trim(' AB 12 34 ', 'all')   // AB1234`),
  getRect:entry('测量元素','用于弹出层定位、列表滚动计算和视口可见性判断。',
    [param('el','string | Element | null','CSS 选择器或元素实例')],'返回 x、y、width、height、top、right、bottom、left，单位为 CSS 像素。未找到元素返回 null。',['.tool-runner'],
    '坐标以视口为原点。布局变化后需要重新测量，Vue 中可等待 nextTick()。','检查按钮是否在视口内',`const rect = getRect('#save')
const visible = rect && rect.bottom > 0 && rect.top < window.innerHeight`)
}
