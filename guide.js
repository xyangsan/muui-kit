(() => {
  const {icon,esc,action,$,$$,copy}=Mu;
  const snippet=(source,language='HTML')=>`<div class="mu-snippet"><header>${language}${action('copy','复制代码','data-guide-copy')}</header><pre class="mu-code">${esc(source)}</pre></div>`;
  const text=(title,body)=>`<section class="mu-lesson"><h2>${title}</h2>${body}</section>`;
  const demo=source=>`<div class="mu-guide-demo mu-example">${source}</div>${snippet(source)}`;
  const formats=[
    ['YYYY','四位年份','2026'],['MM','两位月份','06'],['DD','两位日期','05'],
    ['HH','24 小时制，00 至 23','14'],['hh','12 小时制，01 至 12','02'],['A','上午 / 下午','下午'],
    ['mm','两位分钟','08'],['ss','两位秒数','09']
  ];
  const formatGuide=id=>{
    const date=id!=='timepicker',time=id!=='datepicker';
    const pairs=formats.filter((_,i)=>i<3?date:time);
    return `<p><code>format</code> 控制输入框显示，<code>value-format</code> 控制初始值和确认后读取的值。格式区分大小写，请使用属性表列出的组合。</p>
      <div class="mu-format-grid">${pairs.map(([k,desc,sample])=>`<div><code>${k}</code><span>${desc}</span><b>${sample}</b></div>`).join('')}</div>
      <p>${date?'月份使用 MM。':''}${time?'分钟使用 mm。只有显示格式和绑定格式都含 ss 时才可选择秒。':''}${id==='timepicker'?'范围模式以逗号分隔两个初始值，确认后返回数组。':''}${id==='datetimepicker'?'绑定格式中的 T 是日期与时间之间的固定字符。':''}</p>`;
  };
  const toastCode=`await MuUI.ready
MuUI.toast.success('保存成功')
const notice = MuUI.toast({ message: '正在同步', type: 'info', duration: 0 })
notice.close()`;
  const toastGuide=()=>`<p>支持 success、info、warning、error。API 的 duration 单位为毫秒，传入 0 可保持显示。组件的持续时间属性使用秒。新消息会替换当前提示。</p>
    <div class="mu-row">${['success','info','warning','error'].map((t,i)=>`<button class="mu-btn small" data-toast-api="${t}">${['成功','信息','警告','错误'][i]}</button>`).join('')}</div>
    ${snippet(toastCode,'JavaScript · async')}`;
  const rules=`<mu-form rules='{"email":[{"required":true,"message":"请输入邮箱"},{"type":"email","trigger":"blur"}]}'>
  <mu-form-item prop="email" label="邮箱">
    <mu-input placeholder="name@example.com"></mu-input>
  </mu-form-item>
</mu-form>`;
  const common={
    toast:()=>text('通过 API 显示',toastGuide()),
    form:()=>text('校验规则',`<p>将 rules 的键与子项 prop 对应。支持必填、最小及最大长度、邮箱、网址、电话号码和数值。trigger 可设为 blur、change 或 submit，提交时检查所有字段。</p>${snippet(rules)}`),
    tree:()=>text('自定义节点',snippet('<mu-tree>\n  <template slot="item"><strong>{{label}}</strong> · 第 {{level}} 层</template>\n</mu-tree>')),
    tabs:()=>text('页签标题模板',snippet('<mu-tabs>\n  <template slot="header">{{index}} · {{label}}</template>\n  <mu-tab-pane label="文件">工作区</mu-tab-pane>\n</mu-tabs>'))
  };
  Mu.topic=id=>['timepicker','datepicker','datetimepicker'].includes(id)?text('格式化说明',formatGuide(id)):common[id]?.()||'';
  Mu.bindTopics=root=>{
    for(const b of $$('[data-guide-copy]',root))b.onclick=()=>copy($('pre',b.closest('.mu-snippet')).textContent);
    for(const b of $$('[data-toast-api]',root))b.onclick=()=>MuUI.toast[b.dataset.toastApi](b.textContent+'提示');
    for(const b of $$('[data-guide-theme]',root))b.onclick=()=>$('.mu-theme-open').click();
  };
  const chapters=[
    ['start','快速开始','zap','在本地 HTML 中引入组件并完成第一次交互。',()=>
      text('引入组件库',`<p>将完整的 ui-components 文件夹放在 HTML 文件旁边。在 head 中引入一次入口脚本，主题、组件样式和图标会随脚本加载。</p>${snippet('<script defer src="./ui-components/mu-ui.js"></script>')}`)+
      text('使用组件',demo('<mu-button id="save" glyph="check" label="保存设置"></mu-button>')+snippet(`<script>
window.addEventListener('DOMContentLoaded', async () => {
  await MuUI.ready
  document.querySelector('#save').addEventListener('click', () => {
    MuUI.toast.success('设置已保存')
  })
})
</script>`))+
      text('调试与复制',`<p>打开 <a href="#overview">组件总览</a>，从右侧面板调整属性、插槽和子组件。切到「代码」复制当前示例。「重置」会恢复该页的初始配置。按 <kbd>Ctrl K</kbd> 可搜索组件或图标。</p>`)],
    ['api','属性与事件','code','统一使用 mu- 标签。HTML 属性使用短横线，实例配置也接受驼峰写法。',()=>
      text('设置属性',demo('<mu-input id="project-name" clearable placeholder="输入项目名称"></mu-input>')+
        '<p>布尔属性可直接写属性名。默认开启的功能需要显式写成 <code>clearable="false"</code> 关闭。</p>')+
      text('读取值与监听事件',snippet(`await MuUI.ready
const input = document.querySelector('#project-name')
input.configure({ maxlength: 32, radius: 10 })
input.addEventListener('mu-change', e => console.log(e.detail))
input.focus()
console.log(input.value, input.getProps())`,'JavaScript · async')+
        '<p>运行示例时请在 async 函数或模块中使用 await。每个组件的 API 区列出属性、事件、插槽和方法，事件返回值位于 e.detail。</p>')],
    ['layout','布局与子组件','layout','在容器中组织页面结构，再使用 24 栏栅格分配空间。',()=>
      text('容器分区',demo('<mu-container>\n  <mu-header>项目管理</mu-header>\n  <mu-aside width="28%">目录</mu-aside>\n  <mu-main>项目概览</mu-main>\n</mu-container>'))+
      text('行与列',demo('<mu-row gutter="12">\n  <mu-col span="8" xs="24">侧栏</mu-col>\n  <mu-col span="16" xs="24">正文</mu-col>\n</mu-row>')+
        '<p>span 定义列宽，offset 设置左侧留白。宽度低于 768px 时使用 xs，sm、md、lg 分别从 768、992、1200px 开始生效。</p>')],
    ['slots','插槽与模板','layers','默认插槽承载正文，具名插槽用来替换局部结构。',()=>
      text('声明具名插槽',demo('<mu-input placeholder="输入域名">\n  <span slot="prefix">https://</span>\n  <span slot="suffix">.com</span>\n</mu-input>'))+
      text('按数据生成内容',demo('<mu-tree>\n  <template slot="item"><strong>{{label}}</strong> · 第 {{level}} 层</template>\n</mu-tree>')+
        '<p>模板变量只替换文本。<a href="#table">表格列</a> 可使用 {{value}}、{{row.字段}} 和 {{index}}。<a href="#tabs">页签</a> 可用 header 模板替换标题。编辑器仅接受允许的标签和属性。</p>')],
    ['forms','表单与校验','work','使用字段标识将输入控件与校验规则关联。',()=>
      text('字段校验',demo(rules)+'<p>validate() 检查全部字段，validateField(prop) 检查单项。clearValidate() 清除提示，resetFields() 恢复初始值。详见 <a href="#form">Form</a>。</p>')+
      text('日期与时间',formatGuide('datetimepicker')+demo('<mu-date-time-picker value="2026-06-05T14:08:09" format="YYYY年MM月DD日 HH:mm" value-format="YYYY-MM-DDTHH:mm:ss"></mu-date-time-picker>'))],
    ['feedback','操作反馈','bell','用轻提示反馈结果，需要用户决定时再打开对话框。',()=>
      text('轻提示',toastGuide())+text('对话框与抽屉','<p><a href="#dialog">Dialog</a> 适合确认操作或填写资料。<a href="#drawer">Drawer</a> 用于保留当前页面上下文，默认直角，radius 控制内侧圆角。</p>'+demo('<mu-dialog label="查看说明" heading="文档提示" confirm="知道了">关闭后会返回当前页面。</mu-dialog>'))],
    ['theme','主题与图标','design','使用主题变量统一组件色彩和尺寸。',()=>
      text('调整主题',`<p>点击右上角「自定义主题」，可实时调整颜色、圆角和控件尺寸。将变量放在页面或指定容器上。主题模式可选择浅色、深色或跟随系统。</p><button class="mu-btn" data-guide-theme>${icon('design')}自定义主题</button>${snippet(':root {\n  --mu-color-primary: #336ee8;\n  --mu-radius: 10px;\n  --mu-control-height: 38px;\n}','CSS')}`)+
      text('使用图标',demo('<mu-icon name="layers" size="32" color="#3a83f7" label="图层"></mu-icon>')+'<p>打开 <a href="#icon">Icon 图标</a> 按分类选择并复制代码。装饰性图标可省略 label。</p>')]
  ];
  Mu.guide=(main,sidebar,key)=>{
    const index=Math.max(0,chapters.findIndex(c=>c[0]===key));
    const [,title,glyph,description,render]=chapters[index];
    sidebar.innerHTML=`<nav class="mu-guide-links"><h3>使用指南</h3>${chapters.map(([key,name,g],i)=>`<a class="mu-nav-item" href="#guide/${key}" ${i===index?'aria-current="page"':''}>${icon(g)}${name}</a>`).join('')}</nav>`;
    sidebar.scrollTop=0;
    const link=i=>chapters[i]?`<a href="#guide/${chapters[i][0]}">${chapters[i][1]}</a>`:'<a href="#overview">组件总览</a>';
    main.innerHTML=`<article class="mu-guide"><div class="mu-trail">指南 ${icon('chevron-right',14)} ${title}</div>
      <div class="mu-heading"><h1>${title}</h1><p>${description}</p></div>${render()}
      <nav class="mu-neighbors">${link(index-1)}${link(index+1)}</nav></article>`;
    document.title=title+' · MuUI 指南';
    Mu.bindTopics(main);
    if($('#save',main))$('#save',main).onclick=()=>MuUI.toast.success('设置已保存');
  };
})();
