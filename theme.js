(() => {
  const {$,$$,icon,action,copy,modal}=Mu;
  const groups=[
    ['主题色',[
      ['color-primary','强调色'],['color-link','链接与选中'],['button-bg','主按钮背景'],['button-text','主按钮文字']
    ]],
    ['尺寸与圆角',[
      ['radius','控件圆角',0,24],['card-radius','卡片圆角',0,32],['control-height','输入框高度',32,50],['font-size','基础字号',12,17]
    ]],
    ['时间选择器',[
      ['time-selection-bg','选中行背景'],['time-selection-color','选中数字']
    ]],
    ['文字与表面',[
      ['text-primary','标题文字'],['text-regular','正文文字'],['text-secondary','次要文字'],['border-color','边框'],
      ['bg-color','组件背景'],['input-bg','输入框背景'],['overlay-bg','浮层背景']
    ]],
    ['状态色',[
      ['color-success','成功'],['color-warning','警告'],['color-danger','错误']
    ]],
    ['分段控制器',[
      ['segmented-bg','轨道背景'],
      ['segmented-selected-bg','选中背景'],
      ['segmented-selected-color','选中文字'],
      ['segmented-radius','外圆角',0,24],
      ['segmented-gap','选项间距',0,12]
    ]],
    ['日历',[
      ['calendar-selected-bg','选中背景'],
      ['calendar-selected-color','选中文字'],
      ['calendar-today-color','今日文字'],
      ['calendar-day-height','日期行高',28,72],
      ['calendar-radius','日期圆角',0,24]
    ]],
    ['头像与图片',[
      ['avatar-bg','头像背景'],
      ['avatar-color','头像文字'],
      ['avatar-small','小头像',20,44],
      ['avatar-size','默认头像',24,72],
      ['avatar-large','大头像',32,96],
      ['avatar-overlap','头像重叠',0,20],
      ['image-radius','图片圆角',0,32],
      ['viewer-bg','预览遮罩底色'],
      ['viewer-toolbar','预览工具栏']
    ]],
    ['通知与导航',[
      ['notification-width','通知宽度',270,460],
      ['notification-radius','通知圆角',0,32],
      ['notification-bg','通知背景'],
      ['notification-gap','通知间距',4,24],
      ['page-header-title-size','页头字号',14,26],
      ['page-header-back-color','返回按钮'],
      ['backtop-size','返回顶部尺寸',32,64],
      ['backtop-color','返回顶部图标'],
      ['backtop-bg','返回顶部背景'],
      ['affix-bg','固钉背景']
    ]],
    ['骨架屏与描述列表',[
      ['skeleton-bg','骨架底色'],
      ['skeleton-highlight','扫光颜色'],
      ['skeleton-radius','骨架圆角',0,16],
      ['skeleton-gap','骨架行距',4,24],
      ['descriptions-label-bg','标签背景'],
      ['descriptions-label-color','标签文字'],
      ['descriptions-padding','单元格边距',4,24],
      ['descriptions-radius','列表圆角',0,24]
    ]],
    ['表格与表单',[
      ['table-header-bg','表头背景'],
      ['table-hover-bg','悬停行'],
      ['table-cell-padding','单元格边距',6,20],
      ['pagination-active-bg','选中页背景'],
      ['upload-trigger-size','上传按钮尺寸',64,160],
      ['panel-radius','浮层圆角',0,26],
      ['focus-width','聚焦光晕',0,6]
    ]]
  ];
  const tokens=groups.flatMap(([,entries])=>entries),root=document.documentElement;
  const property=key=>'--mu-'+key;
  const normalize=value=>{
    if(/^#[\da-f]{3}$/i.test(value))value='#'+value.slice(1).split('').map(s=>s+s).join('');
    return /^#[\da-f]{6}$/i.test(value)?value.toUpperCase():'';
  };
  Mu.initTheme=()=>{
    const button=$('.mu-theme-open'),panel=document.createElement('dialog');
    panel.className='mu-drawer mu-theme-sheet';
    panel.setAttribute('aria-label','自定义主题');
    const key=()=>'muui-tokens-v1-'+root.dataset.muTheme;
    let overrides={},tokenSearch,onlyChanges,keyword="";
    function stored(){
      try{return JSON.parse(Mu.storage.get(key(),'{}'))||{};}catch{return {};}
    }
    function apply(changes){
      overrides={};
      for(const [name,,min,max] of tokens){
        const raw=changes[name],n=parseInt(raw,10);
        const value=max?Number.isInteger(n)&&n>=min&&n<=max?n+'px':'':normalize(String(raw));
        if(value){
          overrides[name]=value;
          root.style.setProperty(property(name),value);
        }else root.style.removeProperty(property(name));
      }
      button.classList.toggle('modified',!!Object.keys(overrides).length);
    }
    const paint=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    function resolved(name){
      const style=getComputedStyle(root);
      const value=style.getPropertyValue(property(name)).trim();
      if(value){
        if(normalize(value)||value.endsWith('px'))return normalize(value)||value;
        paint.fillStyle=value;
        paint.fillRect(0,0,1,1);
        return '#'+Array.from(paint.getImageData(0,0,1,1).data.slice(0,3),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
      }
      if(name==='time-selection-color')return resolved('color-link');
      // Match the default --soft blend from desktop-theme.css.
      const accent=resolved('color-primary'),background=resolved('bg-color');
      return '#'+[1,3,5].map(i=>{
        const channel=c=>parseInt(c.slice(i,i+2),16);
        return Math.round(channel(accent)*.11+channel(background)*.89).toString(16).padStart(2,'0');
      }).join('').toUpperCase();
    }
    function css(){
      const only=onlyChanges?.();
      const lines=tokens.filter(([k])=>!only||Object.hasOwn(overrides,k)).map(([k])=>'  '+property(k)+': '+resolved(k)+';');
      const selector=root.dataset.muTheme==='dark'?':root[data-mu-theme="dark"]':':root:not([data-mu-theme="dark"])';
      return selector+' {\n'+lines.join('\n')+'\n}';
    }
    function sync(){
      for(const [name,,min,max] of tokens){
        const row=$('[data-var="'+name+'"]',panel);
        if(!row)return;
        const value=resolved(name);
        row.setValue(value);
        $('.mu-icon-btn',row).disabled=!Object.hasOwn(overrides,name);
        row.classList.toggle('modified',Object.hasOwn(overrides,name));
      }
      for(const section of $$('[data-token-group]',panel)){
        const count=$$('.modified',section).length;
        $('[data-group-reset]',section).disabled=!count;
        $('summary small',section).textContent=count?'已改 '+count:$$('[data-var]',section).length;
      }
      $('[data-theme-count]',panel).textContent='共 '+tokens.length+' 项 · 已改 '+Object.keys(overrides).length+' 项';
      $('pre',panel).textContent=css();
      $('[data-reset-theme]',panel).disabled=!Object.keys(overrides).length;
      $('.mu-theme-mode',panel).textContent=root.dataset.muTheme==='dark'?'深色':'浅色';
    }
    function save(changes){
      apply(changes);
      Mu.storage.set(key(),JSON.stringify(overrides));
      document.dispatchEvent(new Event('mu-theme'));
    }
    function row([name,label,min,max]){
      return `<div class="mu-variable" data-var="${name}">
        <div>${label}<code>${property(name)}</code></div>
        <div class="token-field"></div>
        ${action('refresh','恢复'+label)}
      </div>`;
    }
    let renderSample
    function preview(name){
      const group=['avatar','segmented','calendar','notification','backtop','page-header','affix','viewer','image','skeleton','descriptions','upload','table','pagination'].find(key=>name?.includes(key))
      if(!renderSample)return
      $('.mu-theme-sample',panel).hidden=!!group
      $('.mu-theme-context',panel).hidden=!group
      renderSample(group||'')
    }
    function filter(){
      const q=keyword.trim().toLowerCase()
      let visible=0,first
      for(const section of $$('[data-token-group]',panel)){
        const all=groups[+section.dataset.tokenGroup][0].includes(q)
        let matches=0
        for(const node of $$('[data-var]',section)){
          node.hidden=!all&&!node.textContent.toLowerCase().includes(q)
          if(!node.hidden){matches++;first??=node.dataset.var}
        }
        if(q&&!section.dataset.searching){
          section.dataset.searching='yes'
          section.dataset.wasOpen=String(section.open)
        }
        section.hidden=!matches
        if(q)section.open=!!matches
        else if(section.dataset.searching){
          section.open=section.dataset.wasOpen==='true'
          delete section.dataset.searching
        }
        visible+=matches
      }
      $('[data-no-tokens]',panel).hidden=!!visible
      preview(q?first:null)
    }
    function build(){
      panel.innerHTML=`<form method="dialog">
        <header>${icon('design',21)}<h2>自定义主题</h2><span class="mu-theme-mode"></span>${action('x','关闭主题设置','data-dismiss')}</header>
        <div class="mu-theme-search"><div data-lookup></div><small data-theme-count></small></div>
        <section class="mu-theme-view">
          <div class="mu-theme-context" hidden></div>
          <div class="mu-theme-sample"><mu-button icon="false">主要按钮</mu-button><mu-switch label="选中"></mu-switch><span>09 : 30 : 00</span></div>
          <p>实时预览，浅色和深色分别保存。<span data-changes-only></span></p>
          <div class="mu-theme-none" data-no-tokens hidden>没有匹配的变量</div>
          ${groups.map(([name,items],i)=>`<details data-token-group="${i}" ${i<2?'open':''}><summary>${name}<small></small>${icon('chevron-down',16)}</summary>${items.map(row).join('')}<button type="button" class="mu-btn text" data-group-reset>重置本组</button></details>`).join('')}
          <details><summary>CSS 变量${icon('chevron-down',16)}</summary><pre class="mu-code"></pre></details>
        </section>
        <footer><button type="button" class="mu-btn text" data-reset-theme>全部重置</button><button type="button" class="mu-btn" data-copy-theme>${icon('copy',15)}复制 CSS</button><button class="mu-btn primary" type="button" data-dismiss>完成</button></footer>
      </form>`;
      document.body.append(panel);
      renderSample=window.MuVue?.themePreview($('.mu-theme-context',panel));
      tokenSearch=MuVue.search($('[data-lookup]',panel),'搜索组件、颜色或 CSS 变量',v=>{keyword=v;filter()});
      const query=$('[data-lookup] input',panel);
      query.setAttribute('data-token-query','');
      query.onkeydown=e=>{if(e.key==='Enter')e.preventDefault();};
      onlyChanges=MuVue.check($('[data-changes-only]',panel),'仅导出改动',sync);
      for(const section of $$('[data-token-group]',panel)){
        $('[data-group-reset]',section).onclick=()=>{
          const changes={...overrides};
          for(const [name] of groups[+section.dataset.tokenGroup][1])delete changes[name];
          save(changes);
        };
      }
      for(const node of $$('[data-var]',panel)){
        const name=node.dataset.var;
        node.onfocusin=()=>preview(name);
        const [,label,min,max]=tokens.find(t=>t[0]===name);
        node.setValue=MuVue.themeField($('.token-field',node),label,resolved(name),min,max,v=>{
          const value=max?v:normalize(v);
          if(value)save({...overrides,[name]:value});
          return !!value;
        });
        $('.mu-icon-btn',node).onclick=()=>save({...overrides,[name]:null});
      }
      $('[data-reset-theme]',panel).onclick=()=>save({});
      $('[data-copy-theme]',panel).onclick=()=>copy(css(),'主题变量已复制');
    }
    apply(stored());
    document.addEventListener('mu-theme',()=>{apply(stored());sync();});
    Mu.openTheme=(query='')=>{
      if(!panel.isConnected)build();
      keyword=query;tokenSearch.set(query);
      sync();filter();
      $('.mu-theme-view',panel).scrollTop=0;
      modal(panel,document.activeElement||button);
    };
    button.onclick=()=>Mu.openTheme();
  };
})();
