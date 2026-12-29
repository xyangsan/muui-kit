(() => {
  const {$,$$,icon,esc,action,search,bindClear,copy,download} = Mu;
  // English identifiers are also the values accepted by <mu-icon name="…">.
  const groups = [
    ['常用操作','pencil','search:搜索查找 plus:添加新建增加 minus:减少移除 x:关闭取消 check:确认勾选 copy:复制 pencil:编辑修改 trash:删除垃圾桶 refresh:刷新重置 redo:重做 settings:设置齿轮 sliders:参数调节 filter:筛选过滤 sort:排序 more:更多省略号 eye:显示预览可见 eye-off:隐藏不可见 link:链接 external-link:外部跳转 share:分享 pin:置顶固定 bookmark:书签收藏 heart:喜欢爱心 star:星标评分'],
    ['方向导航','arrow-right','chevron-down:向下展开下拉箭头 chevron-up:向上收起箭头 chevron-right:向右箭头 chevron-left:向左箭头 arrow-up:向上箭头 arrow-down:向下箭头 arrow-left:向左返回箭头 arrow-right:向右前进箭头 swap:双向交换穿梭 enter:回车确认 home:首页 menu:导航菜单 path:面包屑路径 locate:定位 close-left:关闭左侧 close-right:关闭右侧 close-others:关闭其他 logout:退出登录'],
    ['布局与组件','layers','grid:宫格网格 list:列表 layers:图层 components:组件库 icons:图标库 panel:右边栏抽屉 sidebar:侧边栏 layout:布局容器 columns:分栏栅格 border:边框 card:卡片 divider:分割线 tabs:页签标签页 dialog:对话框弹窗 tooltip:气泡提示 tree:树形层级 table:表格数据 progress:进度条 timeline:时间线 carousel:走马灯轮播 pagination:分页 steps:步骤条 collapse:折叠面板 fullscreen-enter:全屏放大 fullscreen-exit:退出全屏缩小 compress:压缩'],
    ['输入与选项','input','input:输入框 type:字体文本排版 hash:计数器井号 button:按钮 checkbox:复选框多选 radio:单选框 select:下拉选择 toggle:开关切换 slider:滑块 clock:时钟时间历史 calendar:日历日期 calendar-clock:日期时间 drop:水滴颜色取色器 design:色板设计 keyboard:键盘 command:命令快捷键'],
    ['状态与反馈','bell','check-circle:成功完成 x-circle:错误清空关闭失败 info:信息说明 warning:警告注意 help:帮助疑问 loader:加载等待 bell:提醒通知消息 badge:标记消息 tag:标签 shield:安全保护 lock:锁定权限密码 zap:闪电快速 spark:光芒 sparkles:星光智能生成AI sun:太阳浅色主题 moon:月亮深色主题 thumb-up:点赞好评 thumb-down:差评踩'],
    ['文件与媒体','folder','folder:文件夹目录 folder-open:打开文件夹 file-text:文档文件 file-search:文件搜索 text-search:文本搜索 work:清单工作 media:图片媒体相册 archive:存档归档 paperclip:附件回形针 upload:上传 download:下载 save-as:另存为 wrap-lines:自动换行 quote:引用 book:图书手册 volume:音量声音 play:播放 pause:暂停 stop:停止'],
    ['设备与协作','monitor','monitor:屏幕电脑桌面系统 mobile:手机移动端 code:代码开发 terminal:终端 branch:分支版本 cpu:处理器芯片 mcp:服务工具 plug:连接插件 database:数据库 cloud:云端同步 globe:全球网络语言 flask:实验 box:包裹 user:用户个人 people:成员团队用户 chat:对话聊天气泡 mail:邮件信封 send:发送纸飞机 context:上下文用量占比'],
    ['文字排版','bold','bold:粗体 italic:斜体 underline:下划线 strikethrough:删除线 align-left:左对齐 align-center:居中对齐 align-right:右对齐 align-justify:两端对齐 indent:增加缩进 outdent:减少缩进 heading:标题 paragraph:段落'],
    ['图形工具','square','square:正方形 circle:圆形 triangle:三角形 diamond:菱形 hexagon:六边形 pentagon:五边形 crop:裁剪 scissors:剪切 brush:画笔 eraser:橡皮擦 ruler:标尺 move:移动'],
    ['数据图表','chart-bar','chart-bar:柱状图 chart-line:折线图 chart-pie:饼图 chart-area:面积图 trend-up:上升趋势 trend-down:下降趋势 activity:活动波形 gauge:仪表盘 sigma:求和 percent:百分比 filter-funnel:漏斗 equalizer:均衡器'],
    ['网络安全','wifi','wifi:无线网络 bluetooth:蓝牙 signal:信号 key:密钥 unlock:解锁 shield-check:安全验证 fingerprint:指纹 server:服务器 network:网络拓扑 cloud-upload:上传云端 cloud-download:下载云端 radar:雷达'],
    ['生活天气','map','map:地图 map-pin:位置 compass:指南针 mountain:山峰 umbrella:雨伞 cloud-rain:下雨 snowflake:雪花 wind:风 coffee:咖啡 gift:礼物 shopping-bag:购物袋 wallet:钱包'],
    ['影音设备','camera','camera:相机 video:视频 mic:麦克风 headphones:耳机 volume-off:静音 skip-back:上一首 skip-forward:下一首 repeat:循环 shuffle:随机 printer:打印机 battery:电池 mouse:鼠标']
  ];
  const icons = groups.flatMap(([group,,values])=>values.split(' ').map(entry=>{
    const [name,label]=entry.split(':');
    return {name,label,group,keywords:(name+' '+name.replaceAll('-','')+' '+label+group).toLowerCase()};
  }));
  Mu.iconEntries = icons;
  Mu.demos.set('icon',Object.assign(Mu.iconAPI,{
    description:`共 ${icons.length} 个线性图标，分为 ${groups.length} 类。点击图标即可替换示例，颜色默认跟随文字。`,
    initial:{name:'layers',size:48,stroke:1.8,color:'',label:''},presets:[]
  }));
  Mu.iconGallery=(root,instance,select,source)=>{
    let saved,query='',onlySaved=false;
    try{saved=new Set(JSON.parse(Mu.storage.get('muui-stars','[]')).filter(name=>MuIcons.names.includes(name)));}
    catch{saved=new Set();}
    root.innerHTML=`<div class="mu-glyph-head"><h2>全部图标 <small></small></h2>
      <button class="mu-btn small" data-bundle>${icon('download',15)}下载 icons.js</button></div>
      <div class="mu-glyph-tools">
        <div class="mu-icon-filter"><div class="glyph-search"></div>
          <div class="glyph-select"></div>
          ${action('star','只看收藏','data-saved aria-pressed="false"')}
          ${action('list','切换列表视图','data-layout aria-pressed="false"')}
        </div>
        <div class="mu-picked">
          <button data-jump title="返回图标设置"></button>
          ${action('star','收藏','data-favorite')}${action('copy','复制组件代码','data-copy-tag')}
          ${action('code','复制 SVG','data-copy-svg')}${action('download','下载 SVG','data-save')}
        </div>
      </div>
      <div class="mu-glyph-body"><nav aria-label="图标分类快速定位"></nav><div class="mu-groups"></div></div>`;
    const nav=$('nav',root),dropdown=MuVue.categories($('.glyph-select',root),jump),list=$('.mu-groups',root),tools=$('.mu-glyph-tools',root);
    const favorite=$('[data-favorite]',root);
    let rows=[],frame;
    function sync(){
      const {name,stroke,color}=instance().getProps(), valid=MuIcons.names.includes(name);
      $('[data-jump]',root).innerHTML=valid?icon(name,22)+'<span>'+name+'</span>':'返回设置';
      favorite.setAttribute('aria-pressed',String(saved.has(name)));
      favorite.title=saved.has(name)?'取消收藏':'收藏';
      favorite.setAttribute('aria-label',favorite.title);
      for(const b of $$('[data-favorite],[data-save],[data-copy-svg]',root))b.disabled=!valid;
      list.style.setProperty('--icon-color',/^#[0-9a-f]{6}$/i.test(color)?color:'var(--ink)');
      for(const b of $$('[data-glyph]',list)){
        b.setAttribute('aria-pressed',String(b.dataset.glyph===name));
        b.classList.toggle('is-saved',saved.has(b.dataset.glyph));
        if(b.firstElementChild.stroke!==stroke)b.firstElementChild.stroke=stroke;
      }
    }
    function track(){
      frame=0;
      const top=$('.mu-bar').getBoundingClientRect().bottom+tools.offsetHeight+12;
      root.style.setProperty('--jump',top+'px');
      if(!rows.length)return;
      const index=Math.max(0,rows.findLastIndex(row=>row.getBoundingClientRect().top<=top+7));
      if(!nav.children[index]?.hasAttribute('aria-current')){
        [...nav.children].forEach((b,i)=>b.toggleAttribute('aria-current',i===index));
        const active=nav.children[index];
        if(active.offsetTop<nav.scrollTop||active.offsetTop+active.offsetHeight>nav.scrollTop+nav.clientHeight)
          nav.scrollTop=active.offsetTop-nav.clientHeight/2;
      }
      dropdown.set(index);
    }
    function scroll(){frame ||= requestAnimationFrame(track);}
    function jump(i){track();rows[i]?.scrollIntoView({block:'start'});}
    function render(){
      const matches=icons.filter(i=>(!onlySaved||saved.has(i.name))&&i.keywords.includes(query));
      $('.mu-glyph-head small',root).textContent=matches.length+' / '+icons.length;
      nav.replaceChildren();const options=[];list.replaceChildren();
      for(const [title,glyph] of groups){
        const entries=matches.filter(i=>i.group===title);
        if(!entries.length)continue;
        const i=nav.children.length;
        nav.insertAdjacentHTML('beforeend',`<button data-group="${i}">${icon(glyph,16)}${title}<small>${entries.length}</small></button>`);
        options.push({label:title,value:i});
        list.insertAdjacentHTML('beforeend',`<section><h3>${title}<small>${entries.length}</small></h3>
          <div class="mu-icon-grid">${entries.map(i=>`<button data-glyph="${i.name}" title="${i.label}" aria-label="${i.name} ${i.label}">${icon(i.name,24)}<span>${i.name}</span></button>`).join('')}</div></section>`);
      }
      dropdown.update(options);
      rows=[...list.children];
      if(!matches.length)list.innerHTML=`<div class="mu-no-icons">${icon(query?'search':'star',30)}${query?'未找到匹配的图标':'选中图标后点击星标即可收藏'}<button class="mu-btn small" data-all>显示全部</button></div>`;
      sync();track();
    }
    function filter(){
      $('[data-saved]',root).setAttribute('aria-pressed',String(onlySaved));
      render();
      tools.scrollIntoView({block:'start'});
    }
    const searchField=MuVue.search($('.glyph-search',root),'查找名称或分类',v=>{query=v.trim().toLowerCase();filter();});

    nav.onclick=e=>{const b=e.target.closest('button');if(b)jump(+b.dataset.group);};
    list.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-all')){onlySaved=false;searchField.set('');query='';filter();return;}
      select(b.dataset.glyph);
    };
    $('[data-jump]',root).onclick=()=>$('.mu-playground').scrollIntoView({block:'center'});
    $('[data-layout]',root).onclick=e=>e.currentTarget.setAttribute('aria-pressed',String(list.classList.toggle('is-list')));
    $('[data-saved]',root).onclick=()=>{onlySaved=!onlySaved;filter();};
    favorite.onclick=()=>{
      const {name}=instance();
      if(saved.has(name))saved.delete(name);else saved.add(name);
      Mu.storage.set('muui-stars',JSON.stringify([...saved]));
      if(onlySaved)render();else sync();
    };
    $('[data-copy-tag]',root).onclick=()=>copy(source(),'组件代码已复制');
    $('[data-copy-svg]',root).onclick=()=>copy(instance().toSVG(),'SVG 已复制');
    $('[data-save]',root).onclick=()=>download(instance().name+'.svg',instance().toSVG(),'image/svg+xml');
    $('[data-bundle]',root).onclick=()=>download('icons.js',MuIcons.source(),'text/javascript');
    const observer=new ResizeObserver(scroll);
    observer.observe(tools);observer.observe($('.mu-playground'));
    window.addEventListener('scroll',scroll,{passive:true});
    render();
    return {sync,dispose(){dropdown.dispose();searchField.dispose();observer.disconnect();window.removeEventListener('scroll',scroll);cancelAnimationFrame(frame);}};
  };
})();
