(() => {
  const {$,$$,esc,icon,copy,closeFloat,modal,demos,toast} = Mu;
  const {t,english}=MuVue;
  MuVue.bar();
  const groups = [
    ['基础','Basic',[
      'Button 按钮 button','Link 文字链接 link','Icon 图标 icons','Typography 排版 type','Layout 栅格布局 columns',
      'Container 布局容器 layout','Card 卡片 card','Divider 分割线 divider','Styles 内置样式 design']],
    ['表单','Form',[
      'Input 输入框 input','InputNumber 计数器 hash','Select 选择器 select','Cascader 级联选择器 tree','Radio 单选框 radio',
      'Checkbox 多选框 checkbox','Segmented 分段控制器 tabs','Switch 开关 toggle','Slider 滑块 slider','TimePicker 时间选择器 clock','DatePicker 日期选择器 calendar',
      'DateTimePicker 日期时间 calendar-clock','Upload 上传 upload','Rate 评分 star','ColorPicker 颜色选择器 drop','Transfer 穿梭框 swap','Form 表单 work']],
    ['数据展示','Data',[
      'Table 表格 table','Tag 标签 tag','Progress 进度条 progress','Tree 树形控件 tree','Pagination 分页 pagination','Badge 标记 badge',
      'Avatar 头像 user','Calendar 日历 calendar','Image 图片 media','Skeleton 骨架屏 loader','Descriptions 描述列表 list','Timeline 时间线 timeline','Carousel 走马灯 carousel']],
    ['反馈','Feedback',[
      'Notification 通知 bell','Toast 消息提示 chat','Loading 加载 loader','Popconfirm 气泡确认 help','Tooltip 文字提示 tooltip','Popover 弹出框 chat']],
    ['导航','Navigation',[
      'PageHeader 页头 arrow-left','Backtop 回到顶部 arrow-up','Affix 固钉 pin','NavMenu 导航菜单 menu','Tabs 标签页 tabs','Breadcrumb 面包屑 path','Dropdown 下拉菜单 select','Steps 步骤条 steps']],
    ['浮层与折叠','Overlay',['Dialog 对话框 dialog','Drawer 抽屉 panel','Collapse 折叠面板 collapse']]
  ];
  const entries = groups.flatMap(([group,en,rows])=>rows.map(s=>{
    const [name,label,glyph]=s.split(' ');
    return {name,label,glyph,group,en,id:name.toLowerCase()};
  }));
  const sidebar=$('#sidebar'), main=$('#sections'), menu=$('#menu'), scrim=$('.mu-scrim');
  const storage = {
    get(key, fallback) {try{return localStorage.getItem(key) || fallback;} catch{return fallback;}},
    set(key, value) {try {localStorage.setItem(key,value);} catch{}}
  };
  Mu.storage=storage;
  const system=matchMedia('(prefers-color-scheme: dark)');
  let mode=storage.get('muai-ui-preview-theme','light');
  function theme(value) {
    mode=value;
    document.documentElement.dataset.muTheme=mode==='system' ? system.matches?'dark':'light' : mode;
    $$('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===mode)));
    storage.set('muai-ui-preview-theme',mode);
    document.dispatchEvent(new Event('mu-theme'));
  }
  $$('[data-theme]').forEach(b=>b.onclick=()=>theme(b.dataset.theme));
  system.onchange=()=>theme(mode);
  theme(mode);
  Mu.initTheme?.();

  function panel(open) {
    document.body.classList.toggle('with-menu',open);
    menu.setAttribute('aria-expanded',String(open));
    scrim.hidden=!open;
    main.inert=open;
    if(open) ($('[aria-current]',sidebar)||$('button,a',sidebar))?.focus({preventScroll:true});
  }
  menu.onclick=()=>panel(scrim.hidden);
  scrim.onclick=()=>panel(false);
  sidebar.addEventListener('click',e=>{if(e.target.closest('a')) panel(false);});
  matchMedia('(max-width: 800px)').onchange=()=>panel(false);
  function navigation(id) {
    MuVue.sidebar(sidebar,groups.map(([title,en])=>[title,entries.filter(c=>c.group===title).map(c=>[c.id,c.name,c.glyph,c.label]),en]),id,entries.length)
  }
  function overview() {
    main.innerHTML=`<div class="mu-heading"><div data-title></div><p>${t('MuAI 桌面端的 '+entries.length+' 个组件与样式专题，选择任意示例即可预览并调整参数。','Explore '+entries.length+' component and style pages. Choose an example to try its settings and inspect the source.')}</p></div>
      <div class="mu-filters"></div>
      <div class="mu-overview">${entries.map(c=>`<a href="#${c.id}" data-category="${c.group}">
        <div class="mu-mini">${Mu.mini(c.id,c.glyph)}</div><div>${c.name}<span>${english()?c.en:c.label}</span>${icon('arrow-right',16)}</div></a>`).join('')}</div>`;
    const untitle=MuVue.title($('[data-title]',main),'组件总览');
    const unfilter=MuVue.buttons($('.mu-filters',main),['全部',...groups.map(g=>g[0])].map((label,i)=>[label,{'aria-pressed':i===0}]));
    dispose=()=>{untitle();unfilter();};
    $$('.mu-filters button').forEach((btn,i)=>btn.onclick=()=>{
      $$('.mu-filters button').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
      $$('[data-category]',main).forEach(a=>a.hidden=i>0&&a.dataset.category!==groups[i-1][0]);
    });
  }
  function codeText(html) {
    return html.trim().split(/\n/).map(line=>esc(line)
      .replace(/(&lt;\/?)([a-z][\w-]*)/gi,'$1<b>$2</b>')
      .replace(/&quot;([^&]*?)&quot;/g,'<i>"$1"</i>')).join('\n');
  }
  let dispose;
  function detail(c,glyph) {
    const d=demos.get(c.id);
    const index=entries.indexOf(c), prev=entries[index-1], next=entries[index+1];
    const initial={...d.initial};
    if(c.id==='icon'&&MuIcons.names.includes(glyph))initial.name=glyph;
    let gallery;
    let slots={},editor;
    let props={...initial},source;
    let children=d.child?.samples.slice();
    const destructor=[], presetMarkup=d.presets.map(([label],i)=>`<section class="mu-preset"><h3>${label}<span data-copy-preset="${i}"></span></h3><div class="mu-example"></div></section>`).join('');
    main.innerHTML=`<article id="${c.id}" class="mu-doc">
      <div class="mu-trail"><a href="#overview">组件库</a>${icon('chevron-right',15)}<span>${c.group}</span></div>
      <div class="mu-heading"><div data-title></div><p>${d.description}</p>${c.id==='icon'?`<div class="mu-icon-links"></div>`:''}</div>
      <section class="mu-playground" aria-label="组件示例">
        <div class="mu-playbar"></div>
        <div class="mu-workspace">
          <div class="mu-demo-pane"><div class="mu-board"><div class="mu-example" id="live"></div><div class="mu-slot-preview" hidden></div></div>
            <div class="mu-readout" hidden><span>绑定值</span><code></code></div>
            <pre class="mu-code" tabindex="0" hidden></pre></div>
          ${Mu.editor.markup(d)}
        </div>
      </section>
      ${c.id==='icon'?'<section class="mu-gallery"></section>':''}
      ${Mu.topic(d.id)}
      ${Mu.reference.markup(d)}
      ${presetMarkup?`<h2>更多示例</h2><div class="mu-presets">${presetMarkup}</div>`:''}
      <nav class="mu-neighbors" aria-label="浏览组件">${prev?`<a href="#${prev.id}">${icon('arrow-left')} ${prev.name} ${prev.label}</a>`:''}
        ${next?`<a href="#${next.id}">${next.name} ${next.label} ${icon('arrow-right')}</a>`:''}</nav>
    </article>`;
    const live=$('#live'), code=$('.mu-code'), board=$('.mu-board'), readout=$('.mu-readout'), stage=$('.mu-playground');
    const toolbar=MuVue.previewBar($('.mu-playbar',stage));
    destructor.push(toolbar.dispose);
    if(c.id==='icon')destructor.push(MuVue.buttons($('.mu-icon-links',main),[
      ['浏览分类',{'data-catalog':''},'grid'],['组件 API',{'data-icon-api':''},'code']
    ]));
    const instance=()=>live.firstElementChild;
    function read(){
      const node=instance();
      const value=node?.value;
      readout.hidden=value===undefined||board.hidden;
      if(readout.hidden)return;
      const formatted=node.displayValue;
      $('span',readout).textContent=formatted?'显示值 / 绑定值':'绑定值';
      $('code',readout).textContent=(formatted?formatted+'   /   ':'')+(JSON.stringify(value,(k,v)=>v instanceof File?v.name:v)??'—');
    }
    live.oninput=live.onchange=read;
    live.addEventListener('mu-read',read);
    live.addEventListener('mu-change',read);
    live.addEventListener('command',e=>{
      const {label,command}=e.detail;
      if(command==='copy'||label==='复制链接')copy(location.href,'组件链接已复制');
      else if(command==='download'||label==='导出数据')Mu.download('mu-dropdown.json',JSON.stringify({items:$$('[role=menuitem]',live).map(b=>b.textContent.trim())},null,2),'application/json');
      else toast('已选择「'+label+'」','success');
    });
    if(c.id==='button')live.onclick=e=>{if(e.target.closest('button'))toast('已点击「'+instance().textContent.trim()+'」','success');};
    if(c.id==='form')live.addEventListener('save',()=>toast('表单已提交到预览','success'));
    function updateCode(){
      source=Mu.example(d,props,children,slots);
      code.innerHTML=codeText(source);
      $('.mu-install pre').textContent='<script defer src="./ui-components/mu-ui.js"></script>\n'+source;
    }
    function draw(replace=false){
      closeFloat();
      updateCode();
      if(replace||!instance())live.innerHTML=source;
      else{
        const attrs=Mu.attributes(d,props);
        instance().configure(Object.fromEntries(d.fields.map(f=>[f.attr,attrs[f.attr]??null])));
      }
      read();gallery?.sync();editor?.preview();
    }
    let fields;
    function refresh(){
      if(c.id==='pagination')props['current-page']=Math.min(props['current-page'],Math.max(1,Math.ceil(props.count/props.size)));
      if(c.id==='select'&&!props.filterable)props['allow-create']=false;
      fields?.refresh();
    }
    function configure(){
      const options=$('.mu-options');
      fields?.dispose();editor?.dispose();
      options.activeMax=undefined;
      fields=MuVue.legacySettings(options,d,props,(key,value)=>{
        props[key]=value;
        refresh();draw();
      });
      editor=Mu.editor.bind(d,live,props,children,slots,()=>{refresh();draw(true);});
      refresh();
    }
    live.addEventListener('mu-configure',e=>{
      for(const f of d.fields)if(Object.hasOwn(e.detail,f.attr))props[f.key]=f.parse(e.detail[f.attr]);
      refresh();draw();
    });
    live.addEventListener('mu-setting',({detail:{key,value}})=>{
      props[key]=value;
      refresh();draw();
    });
    function view(key){
      closeFloat();
      $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));
      code.hidden=key!=='code';
      board.hidden=!code.hidden;
      read();
    }
    function expand(on) {
      stage.classList.toggle('is-expanded',on);
      document.body.classList.toggle('mu-expanded',on);
      toolbar.expanded.value=on;
      for(const el of [$('.mu-bar'),sidebar,...$$('.mu-doc > :not(.mu-playground)')]) el.inert=on;
      Mu.position();
    }
    dispose=()=>{expand(false);fields?.dispose();editor?.dispose();destructor.forEach(fn=>fn?.());};
    destructor.push(MuVue.title($('[data-title]',main),c.name,c.label,()=>copy(location.href,'已复制组件链接')));
    $$('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
    $('[data-expand]').onclick=()=>expand(!stage.classList.contains('is-expanded'));
    $('[data-reset]').onclick=()=>{
      children=d.child?.samples.slice();slots={};
      if(c.id==='icon'&&!location.hash.startsWith('#html/'))history.replaceState(null,'',glyph?'#icon/'+initial.name:'#icon');
      props={...initial};configure();draw(true);$('.mu-api-log').hidden=true;toast('示例已重置','success');
    };
    $('[data-copy]').onclick=()=>copy(source,'已复制示例代码');
    Mu.reference.bind(d,live,()=>source);
    Mu.bindTopics(main);
    configure();
    draw();
    if(c.id==='icon'){
      $('[data-catalog]').onclick=()=>{
        $('.mu-glyph-tools').scrollIntoView({block:'start'});
        $('.mu-icon-filter input').focus({preventScroll:true});
      };
      $('[data-icon-api]').onclick=()=>{
        $('.mu-api').scrollIntoView({block:'start'});
        $('.mu-api-tabs [aria-selected=true]').focus({preventScroll:true});
      };
      gallery=Mu.iconGallery($('.mu-gallery'),instance,name=>{
        props.name=name;refresh();draw();
        if(!location.hash.startsWith('#html/'))history.replaceState(null,'','#icon/'+name);
      },()=>source);
      destructor.push(gallery.dispose);
    }
    d.presets.forEach(([,preset,init],i)=>{
      const root=$$('.mu-preset .mu-example')[i], custom=typeof preset==='function';
      const config={...Object.fromEntries(d.fields.map(f=>[f.key,f.initial])),...preset};
      const markup=custom?preset():Mu.example(d,config);
      root.innerHTML=markup;
      if(custom)destructor.push(init?.(root,config,{}));
      destructor.push(MuVue.buttons($('[data-copy-preset="'+i+'"]'),[
        ['',{'data-snippet':i,class:'mu-icon-btn','aria-label':'复制示例代码',onClick:()=>copy(markup,'已复制示例代码')},'copy']
      ]));
    });
  }

  function route(){
    closeFloat();
    $$('dialog[open]').forEach(dialog=>dialog.close());
    dispose?.();
    dispose=null;
    panel(false);
    const hash=location.hash.slice(1).toLowerCase();
    let [routeKey,glyph,anchor]=hash.split('/');
    if(Object.hasOwn(MuVue.styleSections,routeKey)){
      const demos=MuVue.examples.filter(e=>e.page==='styles');
      const match=demos.filter(e=>e.group===routeKey)[Number(glyph?.split('-')[1])-1];
      glyph=match?'demo-'+(demos.indexOf(match)+1):routeKey;
      routeKey='styles';
      history.replaceState(null,'','#styles/'+glyph);
    }
    const legacy=routeKey==='html',key=legacy?glyph:routeKey;
    const alias={alert:'toast',message:'toast',messagebox:'toast',notice:'toast','form-components':'input'};
    const c=entries.find(x=>x.id===(Object.hasOwn(alias,key)?alias[key]:key));
    const id=c?.id || 'overview';
    $$('.mu-main-nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash===(key==='guide'?'#guide':key==='api'?'#api':'#overview')));
    document.title=(c ? c.name+(english()?'':' '+c.label) : t('组件总览'))+' · MuUI Kit';
    main.replaceChildren();
    if(key==='api'){
      dispose=MuVue.toolsPage(main,sidebar,glyph,anchor)
      return
    }
    if(key==='guide'){
      dispose=(window.MuVue?.guide||Mu.guide)(main,sidebar,glyph);
      window.scrollTo(0,0);return;
    }
    navigation(id);
    if(c&&window.MuVue&&(!legacy||!demos.has(c.id)))dispose=MuVue.detail(main,c,glyph,entries);
    else if(c){
      detail(c,glyph);
      $('.mu-trail',main).insertAdjacentHTML('beforeend',`<a class="v-legacy" href="#${id}">返回 Vue 3 示例 ${icon('arrow-right',14)}</a>`);
    }else overview();
    const target=!legacy&&(/^demo-\d+$/.test(glyph)||hash==='form/validation'||id==='styles')&&document.getElementById(id+'/'+glyph);
    if(target)target.scrollIntoView();
    else window.scrollTo(0,0);
  }
  const dialog=$('.mu-command'), input=$('input',dialog), results=$('#results');
  let cursor=0;
  function highlight(n){
    const list=$$('a',results);
    if (!list.length) {input.removeAttribute('aria-activedescendant');return;}
    cursor=(n+list.length)%list.length;
    list.forEach((a,i)=>a.setAttribute('aria-selected',String(i===cursor)));
    const item=list[cursor];
    input.setAttribute('aria-activedescendant',item.id);
    item.scrollIntoView({block:'nearest'});
  }
  function find(){
    const q=input.value.toLowerCase().trim();
    const matches=entries.filter(c=>(c.id+c.label+c.group+c.en).toLowerCase().includes(q));
    const icons=Mu.iconEntries.filter(i=>i.keywords.includes(q));
    const articles=(window.MuVue?.chapters||[]).filter(([slug,title])=>q&&(slug+title+t(title)+'指南Guide').toLowerCase().includes(q));
    const styles=Object.entries(MuVue.styleSections).filter(([id,[name]])=>q&&(id+name+t(name)).toLowerCase().includes(q))
      .map(([id,[name,glyph]])=>['styles/'+id,glyph,t(name),id,t('内置样式')]);
    const rows=[...MuVue.toolResults(q),...styles,...articles.map(([slug,title,glyph])=>['guide/'+slug,glyph,t(title),t('使用指南'),t('指南')]),...matches.map(c=>[c.id,c.glyph,c.name,english()?'':c.label,t(c.group)]),...icons.map(i=>['icon/'+i.name,i.name,i.name,english()?'':i.label,t('图标')])];
    results.innerHTML=rows.map(([hash,glyph,name,label,group],i)=>
      `<a href="#${hash}" role="option" tabindex="-1" id="result-${i}">${icon(glyph,20)}<b>${name}</b><span>${label}</span><small>${group}</small>${icon('enter',16)}</a>`).join('') || '<p>'+t('没有匹配的组件或图标','No matching components or icons')+'</p>';
    results.scrollTop=0;
    highlight(0);
  }
  function openSearch(){
    if ($('dialog[open]')) return;
    panel(false);
    $('#commandInput').reset();input.value='';
    modal(dialog,$('.mu-quick-search'));
    find();
    input.focus();
  }
  if (/Mac/.test(navigator.platform)) $('.mu-quick-search kbd').textContent='⌘ K';
  $('.mu-quick-search').onclick=openSearch;
  $('.mu-command-field button').onclick=()=>dialog.close();
  results.onclick=e=>{if(e.target.closest('a'))dialog.close();};
  input.oninput=find;
  input.onkeydown=e=>{
    if(e.isComposing) return;
    if(e.key==='Enter'){e.preventDefault();$$('a',results)[cursor]?.click();}
    if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();highlight(cursor+(e.key==='ArrowUp'?-1:1));}
  };
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.isComposing) return;
    if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') || (e.key==='/'&&!e.target.matches('input,textarea,[contenteditable]'))){
      e.preventDefault();openSearch();
    }
    if(e.key==='Escape'&&!$('dialog[open]')) {
      if(!scrim.hidden){panel(false);menu.focus();}
      else if($('.mu-expanded')) $('[data-expand]')?.click();
    }
  });
  function localize(){
    $('.mu-main-nav').setAttribute('aria-label',t('主导航'));
    $('#themeToggle').setAttribute('aria-label',t('预览主题'));
    sidebar.setAttribute('aria-label',t('组件目录'));
    dialog.setAttribute('aria-label',t('搜索组件、工具和图标'));
    $('footer',dialog).textContent=t('↑ ↓ 选择　 Enter 打开　 Esc 关闭','↑ ↓ Navigate   Enter Open   Esc Close');
  }
  localize();
  document.addEventListener('mu-language',()=>{
    localize();
    const current=$('.v-detail',main);
    if(current){
      document.title=entries.find(c=>c.id===current.id).name+' · MuUI Kit';
      return;
    }
    const y=window.scrollY;
    route();
    window.scrollTo(0,y);
  });
  history.scrollRestoration='manual';
  window.addEventListener('hashchange',route);
  route();
})();
