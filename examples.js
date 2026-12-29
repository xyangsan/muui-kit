(() => {
  const {$,$$,icon,action,define,esc,copy,toast,avatar,flags} = Mu;
  const directions=['横向','纵向'];
  const kinds={默认:'',主要:'primary',文字:'text',成功:'success',警告:'warning',危险:'danger'};
  function button(p,label='新建项目',glyph='plus') {
    return `<button type="${p['native-type']||'button'}" class="mu-btn ${kinds[p.kind]}${p.plain?' plain':''}${p.round?' round':''} ${{小:'small',标准:'',大:'large'}[p.size]}"${flags(p,'disabled')}><span data-slot="icon">${glyph?icon(glyph,17):''}</span><span data-slot="default">${label}</span></button>`;
  }
  function click(root){
    $$('button',root).forEach(b=>b.onclick=()=>toast('已点击「'+b.textContent+'」','success'));
  }
  define('Button','触发操作，使用层级、颜色和图标区分不同动作。',{
    kind:['类型','主要',['主要','默认','文字','成功','警告','危险']],size:['尺寸','标准',['小','标准','大']],icon:['带图标',true],round:['胶囊圆角',false],disabled:['禁用',false],
    label:['按钮文字','新建项目'],glyph:['图标名称','plus'],loading:['加载中',false],plain:['朴素按钮',false],'native-type':['原生类型','button',['button','submit','reset']]
  },p=>button({...p,disabled:p.disabled||p.loading},esc(p.label),p.loading?'loader':p.icon&&MuIcons.names.includes(p.glyph)?p.glyph:''),null,[
    ['语义颜色',()=>['success','warning','danger'].map((type,i)=>`<mu-button type="${type}" size="small" icon="false" label="${['成功','警告','危险'][i]}"></mu-button>`).join('\n'),click],
    ['图标按钮',()=>`<mu-button type="default" label="下载" glyph="download"></mu-button>
<mu-button type="text" label="收藏" glyph="heart"></mu-button>
<mu-button type="text" label="分享" glyph="share"></mu-button>`,root=>{
      const [download,fav,share]=$$('button',root);
      download.onclick=()=>Mu.download('mu-button.svg',MuIcons.svg('button'));
      fav.onclick=()=>fav.setAttribute('aria-pressed',String(fav.getAttribute('aria-pressed')!=='true'));
      share.onclick=()=>copy(location.href,'已复制组件链接');
    }]
  ]);
  define('Link','跳转到组件库中的页面，支持下划线、图标和禁用状态。',{
    line:['下划线',true],type:['类型','primary',['primary','success','warning','danger','info']],icon:['显示图标',true],disabled:['禁用',false],label:['链接文字','浏览 Icon 组件'],href:['链接地址','#icon'],target:['打开方式','_self',['_self','_blank']]
  },p=>{
    let safe=false;
    try{safe=/^#/.test(p.href)||['http:','https:','mailto:','tel:'].includes(new URL(p.href,document.baseURI).protocol);}catch{}
    return `<a style="--link-tone:var(--${{primary:'link',success:'green',warning:'orange',danger:'red',info:'muted'}[p.type]})" class="mu-link ${p.line?'underline':''}" ${p.disabled||!safe?'aria-disabled="true"':'href="'+esc(p.href)+'" target="'+p.target+'" rel="noopener"'}>
      <span>${esc(p.label)}</span>${p.icon?icon('external-link'):''}</a>`;
  },null,[['纯文字',{line:false,icon:false}],['禁用状态',{disabled:true}]]);
  define('Typography','以字号、字重和颜色建立文本层级，点击任意示例文字即可试写。',{
    large:['标题字号',28,20,36], strong:['加粗标题',true],editable:['允许试写',true],heading:['标题文字','为想法留出空间']
  },p=>`<div class="mu-stack mu-type">
  <div style="font-size:${p.large}px;font-weight:${p.strong?650:400}" contenteditable="plaintext-only">${esc(p.heading)}</div>
  <div style="font-size:18px;font-weight:600" contenteditable="plaintext-only">MuAI 设计工作区</div>
  <div contenteditable="plaintext-only">正文用于阅读和编辑，保持清晰的行距与文字对比。</div>
  <div class="mu-small" contenteditable="plaintext-only">最近更新 · 10 分钟前</div>
</div>`,(root,p)=>{if(!p.editable)$$('[contenteditable]',root).forEach(el=>el.removeAttribute('contenteditable'));});
  define('Container','组合顶栏、侧栏、主区域和底栏。支持嵌套 mu-container，也可以使用具名插槽。',{
    header:['顶栏',true],side:['侧栏',true],footer:['底栏',false],width:['侧栏宽度 %',24,10,45],reverse:['侧栏在右',false]
  },p=>`<div class="mu-container" style="--side:${p.width}%">
  <header>Header</header><div style="flex-direction:${p.reverse?'row-reverse':'row'}"><aside>Aside</aside><section>Main</section></div>
  <footer>Footer</footer></div>`,(root,p)=>{
    const wrap=$('.mu-container',root);
    const grouped={};
    for(const node of root.nodes){
      if(node.nodeType!==1||node.slot)continue;
      const name={'mu-header':'header','mu-aside':'aside','mu-footer':'footer'}[node.localName]||'section';
      (grouped[name]??=[]).push(node);
    }
    for(const [key,prop] of [['header','header'],['aside','side'],['section','main'],['footer','footer']]){
      const target=$(key,wrap),items=grouped[key];
      if(items){
        target.replaceChildren(...items);
        if(key==='aside')target.style.width=items[0].style.getPropertyValue('--region-size')||'var(--side)';
      }
      if(key!=='section'){
        const explicit=!!items||root.nodes.some(n=>n.slot===key);
        target.hidden=root.hasAttribute(prop)?!p[prop]:!explicit&&(!root.nodes.length?!p[prop]:true);
      }
    }
  },[['上下布局',()=>'<mu-container><mu-header>工作台</mu-header><mu-main>内容区</mu-main><mu-footer>状态栏</mu-footer></mu-container>'],
     ['嵌套布局',()=>'<mu-container><mu-aside width="100px">导航</mu-aside><mu-container><mu-header>标题</mu-header><mu-main>内容</mu-main></mu-container></mu-container>']]);
  define('Card','聚合项目信息和常用操作，点击星标收藏卡片，展开详情查看更多内容。',{
    shadow:['阴影','轻微',['无','轻微','悬浮']],desc:['说明文本',true],members:['显示成员',true],heading:['标题','MuAI 工作台'],description:['说明','整合桌面端设计规范，整理图标与交互组件。']
  },p=>`<article class="mu-card" data-elevation="${p.shadow}">
  <header><span>${icon('layers',21)}</span><strong>${esc(p.heading)}</strong>${action('star','收藏项目','aria-pressed="false"')}</header>
  ${p.desc?'<p>'+esc(p.description)+'</p>':''}
  <footer>${p.members?`<div class="mu-avatars">${Mu.people.slice(0,3).map(avatar).join('')}</div>`:''}
    <button class="mu-btn small" aria-expanded="false">项目详情 ${icon('chevron-down',15)}</button></footer>
  <p hidden>负责人 · 林晓<br>当前进度 · 视觉走查</p>
</article>`,root=>{
    const fav=$('header button',root), b=$('footer button',root);
    fav.onclick=()=>{const next=fav.getAttribute('aria-pressed')!=='true';fav.setAttribute('aria-pressed',String(next));root.emit('favorite',next);};
    b.onclick=()=>{const detail=$('p:last-child',root);detail.hidden=!detail.hidden;b.setAttribute('aria-expanded',String(!detail.hidden));root.emit('expand',!detail.hidden);};
  });
  define('Divider','分隔内容区域，横向分割线可以设置文字对齐方式。',{
    direction:['方向','横向',directions],align:['文字位置','居中',['居左','居中','居右']],text:['显示文字',true],label:['分割文字','更多内容'],dashed:['虚线',false]
  },p=>p.direction==='纵向'?'<div class="mu-row">编辑<i class="mu-divider vertical"></i>分享<i class="mu-divider vertical"></i>收藏</div>':
    `<div class="mu-divider ${p.dashed?'dashed':''}" data-align="${p.align}">${p.text?'<span>'+esc(p.label)+'</span>':''}</div>`,null,[['左侧文字',{align:'居左'}],['纵向分割',{direction:'纵向'}]]);
  const active=['初始位置',0,0,Number.MAX_SAFE_INTEGER];
  function mountPanels(root,p,draft){
    const tabs=root.definition.id==='tabs';
    const bar=$(tabs?'.mu-tabs':'nav',root),wrap=bar.parentElement;
    const labels=p.labels.split(',');
    const buttons=[],panels=[],branches=new Map();
    const template=root.nodes.find(n=>n.slot==='header');
    function menuParent(groups){
      let parent=bar;
      for(const group of groups){
        if(!branches.has(group.node)){
          const branch=document.createElement('details');
          draft.branches??=new Map();
          branch.open=draft.branches.get(group.node)??group.open;
          branch.innerHTML=`<summary>${Mu.childIcon(group.icon)}<span>${esc(group.label)}</span>${icon('chevron-down',14)}</summary><div></div>`;
          parent.append(branch);
          branches.set(group.node,branch);
          branch.ontoggle=()=>{
            if(!branch.isConnected)return;
            draft.branches.set(group.node,branch.open);
            if(branch.open&&p['unique-opened'])for(const sibling of [...branch.parentNode.children])
              if(sibling!==branch&&sibling.matches('details'))sibling.open=false;
            root.emit(branch.open?'open':'close',group.label);
          };
        }
        parent=branches.get(group.node).lastChild;
      }
      return parent;
    }
    root.parts.forEach(({node,label,icon:glyph,disabled},i)=>{
      const b=document.createElement('button'),panel=document.createElement(tabs?'div':'section');
      const text=labels[i]||label||'项目 '+(i+1);
      b.type='button';
      b.disabled=disabled||!!p.last&&i===root.parts.length-1;
      b.title=text;b.setAttribute('aria-label',text);
      b.innerHTML=p.icon||!tabs?Mu.childIcon(glyph||(!tabs?'folder':'')):'';
      if(!p.compact){
        let title=text;
        if(tabs&&template){
          title=(template.content||template).cloneNode(true);
          const walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
          while(walker.nextNode())walker.currentNode.data=walker.currentNode.data.replace(/\{\{\s*(label|name|index)\s*\}\}/g,(_,key)=>({label:text,name:root.parts[i].name,index:i+1}[key]));
        }
        b.append(Mu.childLabel(node,'header',Mu.childLabel(node,'label',title)));
      }
      if(tabs){
        b.setAttribute('role','tab');
        panel.setAttribute('role','tabpanel');
        panel.className='mu-tab-panel';
      }else panel.innerHTML='<b>'+esc(text)+'</b>';
      panel.setAttribute('aria-label',text);
      panel.append(Mu.takePart(root,root.parts[i]));
      buttons.push(b);panels.push(panel);
      menuParent(root.parts[i].groups).append(b);wrap.append(panel);
    });
    function show(index){
      if(!buttons[index]||buttons[index].disabled)return;
      draft.active=root.model=index;
      draft.current=root.parts[index].node;
      for(const group of root.parts[index].groups)branches.get(group.node).open=true;
      buttons.forEach((b,i)=>{
        b.setAttribute(tabs?'aria-selected':'aria-pressed',String(index===i));
        b.tabIndex=i===index?0:-1;
        panels[i].hidden=index!==i;
      });
      if(!root.rendering)root.changed();
    }
    const enabled=buttons.filter(b=>!b.disabled);
    buttons.forEach((b,i)=>{
      b.onclick=()=>{show(i);root.emit(tabs?'tab-click':'select',{index:i,name:root.parts[i].name,label:b.title});};
      b.onkeydown=e=>{
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
        if(!step&&!['Home','End'].includes(e.key))return;
        e.preventDefault();
        const next=e.key==='Home'?enabled[0]:e.key==='End'?enabled.at(-1):enabled[(enabled.indexOf(b)+step+enabled.length)%enabled.length];
        next.focus();next.click();
      };
    });
    root.actions.activate=show;
    const retained=root.parts.findIndex(o=>o.node===draft.current);
    const index=retained<0?Math.min(draft.active??p.active,buttons.length-1):retained;
    panels.forEach(el=>el.hidden=true);
    show(buttons[index]?.disabled?buttons.indexOf(enabled[0]):index);
  }
  define('Tabs','从子面板生成页签。点击或使用方向键切换内容。',{
    icon:['显示图标',true],last:['禁用末项',false],active,labels:['覆盖页签名称','']
  },()=>'<div class="mu-tabs-demo"><div class="mu-tabs" role="tablist"></div></div>',mountPanels);
  define('NavMenu','选择工作区分区，同步切换对应内容。',{
    direction:['方向','纵向',directions],compact:['仅图标',false],active,'unique-opened':['同级仅展开一项',false],labels:['覆盖菜单名称','']
  },p=>`<div class="mu-nav-menu" data-direction="${p.direction}"><nav></nav></div>`,mountPanels,[
    ['多级导航',()=>`<mu-nav-menu unique-opened>
  <mu-sub-menu label="项目" open>
    <mu-menu-item label="全部项目" icon="layers">项目列表</mu-menu-item>
    <mu-sub-menu label="项目设置"><mu-menu-item label="成员管理" icon="people">邀请协作者</mu-menu-item><mu-menu-item label="访问控制">设置权限</mu-menu-item></mu-sub-menu>
  </mu-sub-menu>
  <mu-sub-menu label="个人"><mu-menu-item label="偏好设置">工作台偏好设置</mu-menu-item></mu-sub-menu>
</mu-nav-menu>`]]);
  define('Breadcrumb','展示当前位置和上级路径，点击链接可直接进入对应页面。',{
    sep:['分隔符','箭头',['箭头','斜线']],home:['显示首页',true],label:['覆盖当前页','']
  },()=>'<nav class="mu-breadcrumb" aria-label="页面路径"></nav>',(root,p)=>{
    const nav=$('nav',root);
    root.parts.forEach(({node,href},i)=>{
      if(!i&&!p.home&&root.parts.length>1)return;
      if(nav.children.length)nav.insertAdjacentHTML('beforeend',p.sep==='箭头'?icon('chevron-right',15):'<span>/</span>');
      const current=i===root.parts.length-1;
      const link=!current&&/^(#|https?:\/\/|\/|\.\/)/i.test(href);
      const el=document.createElement(link?'a':'span');
      if(link)el.href=href;
      if(current)el.setAttribute('aria-current','page');
      el.append(current&&p.label?p.label:node);
      nav.append(el);
    });
  });
  define('Steps','根据步骤数量自动更新连线、完成状态和操作按钮。',{
    direction:['方向','横向',directions],desc:['显示说明',true],active:['初始步骤',1,0,Number.MAX_SAFE_INTEGER],controls:['显示按钮',true]
  },p=>`<div class="mu-steps-wrap">
    <ol class="mu-steps" data-direction="${p.direction}"></ol>
    <div class="mu-row" ${p.controls?'':'hidden'}><button class="mu-btn small">上一步</button><button class="mu-btn small primary"></button></div>
  </div>`,(root,p,draft)=>{
    const list=$('ol',root),[prev,next]=$$('button',root),count=root.parts.length;
    let step=Math.min(count,draft.active??p.active);
    const steps=root.parts.map(({node,title,description},i)=>{
      const li=document.createElement('li');
      li.innerHTML='<i></i><div><small></small></div>';
      li.lastElementChild.prepend(Mu.childLabel(node,'title',title));
      const content=$('small',li);
      content.hidden=!p.desc&&!!title;
      content.append(node.childNodes.length?node:description);
      list.append(li);
      return li;
    });
    function update(){
      steps.forEach((li,i)=>{
        li.className=i<step?'done':i===step?'active':'';
        const custom=Mu.childLabel(root.parts[i].node,'icon',null);
        if(custom)li.firstElementChild.replaceChildren(custom);
        else li.firstElementChild.innerHTML=i<step?icon('check',16):Mu.childIcon(root.parts[i].icon)||String(i+1);
      });
      prev.disabled=!step;next.disabled=!count;
      draft.active=root.model=step;
      if(!root.rendering)root.changed();
      next.textContent=step===count?'重新开始':step===count-1?'完成':'下一步';
    }
    root.actions.goTo=i=>{if(Number.isInteger(i)&&i>=0&&i<=count){step=i;update();}};
    root.actions.prev=prev.onclick=()=>{if(step){step--;update();}};
    root.actions.next=next.onclick=()=>{if(count){step=(step+1)%(count+1);update();}};
    update();
  });

  // Inert miniatures share the live component palette without creating duplicate controls.
  Mu.mini=(id,glyph)=>{
    const shape=(x,y,w,h,r=4,c='var(--line)')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
    const blue='var(--accent)', light='var(--soft)', neutral='var(--muted)', border='var(--edge)', surface='var(--surface)';
    const box=(x,y,w,h,r=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${surface}" stroke="${border}"/>`;
    const bar=(x,y,w,c)=>shape(x,y,w,5,2.5,c||border);
    const text=(x,y,s,c='var(--text)',size=12)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`;
    const center=(body)=>`<svg viewBox="0 0 210 88" aria-hidden="true">${body}</svg>`;
    const dots=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const sample={
      avatar:dots(3,i=>shape(37+i*47,24,40,40,i===2?10:20,i===1?blue:light)+text(57+i*47,49,['林','M','周'][i],i===1?surface:blue,14)),
      calendar:box(47,9,116,70)+bar(60,18,40,blue)+dots(21,i=>shape(60+i%7*13,31+Math.floor(i/7)*13,9,9,3,i===9?blue:border)),
      descriptions:box(24,13,162,62)+dots(3,i=>bar(36,23+i*18,35)+bar(88,23+i*18,75,i===0?blue:border)),
      segmented:shape(23,24,164,40,11,light)+box(81,28,48,32)+dots(3,i=>text(53+i*52,49,['日','周','月'][i],i===1?blue:neutral)),
      skeleton:shape(28,17,26,26,13)+bar(64,23,60)+bar(64,35,98)+bar(28,53,150)+bar(28,65,116),
      notification:box(29,16,152,56,12)+shape(42,28,16,16,8,blue)+bar(67,31,65,neutral)+bar(67,48,91)+text(166,35,'×',neutral),
      pageheader:text(32,49,'←',blue,18)+bar(50,42,32,neutral)+shape(90,35,1,18,0,border)+bar(100,42,56)+shape(165,34,24,20,5,blue),
      backtop:dots(4,i=>bar(34,21+i*14,97-i*5))+shape(146,32,34,34,17,blue)+text(163,55,'↑',surface,18),
      affix:box(44,13,120,63)+shape(44,13,120,18,6,blue)+bar(55,41,72)+bar(55,55,96),
      image:box(54,10,102,68)+shape(120,19,14,14,7,blue)+'<path d="M60 70L91 30l29 31 14-17 16 26Z" fill="'+blue+'"/>',
      button:shape(24,27,76,34,11,'var(--primary)')+text(62,49,'主要按钮','var(--on-primary)')+box(110,27,76,34,11)+text(148,49,'默认按钮'),
      link:text(79,48,'文字链接', 'var(--link)',14)+shape(51,53,56,1,0,blue)+text(130,48,'↗','var(--link)',18),
      styles:['accent','violet','green','orange','red'].map((c,i)=>shape(26+i*32,25,27,38,8,'var(--'+c+')')).join(''),
      typography:text(72,58,'Aa','var(--ink)',40)+text(126,56,'字',neutral,28)+text(161,56,'a',neutral,19),
      layout:shape(24,21,74,46,6,light)+shape(104,21,38,46,6,blue)+shape(148,21,38,46,6,light),
      container:box(35,10,140,68)+shape(41,16,128,12,3,border)+shape(41,33,30,39,3,light)+shape(76,33,93,39,3),
      card:box(37,9,136,70,12)+shape(49,22,23,23,7,light)+bar(81,24,61,neutral)+bar(81,36,41)+bar(49,57,110),
      divider:bar(18,43,56)+text(105,49,'分割线',neutral)+bar(136,43,56),
      input:box(22,26,166,36,12)+bar(35,41,65)+shape(105,35,1.5,18,0,blue)+text(170,49,'×',neutral,16),
      inputnumber:box(38,26,134,36,11)+text(105,49,'12','var(--ink)',15)+text(56,49,'−',neutral,17)+text(154,49,'+',neutral,17),
      select:box(27,25,156,38,12)+shape(34,32,46,24,7,light)+shape(86,32,48,24,7,light)+text(57,48,'设计','var(--link)')+text(110,48,'开发','var(--link)')+'<path d="m157 41 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      cascader:box(36,13,138,62)+shape(42,20,62,16,4,light)+dots(3,i=>bar(49,26+17*i,34,i?border:blue)+bar(118,26+17*i,39,i===1?blue:border)),
      slider:bar(28,42,154)+bar(28,42,92,blue)+shape(112,36,17,17,9,blue)+shape(116,40,9,9,5,surface),
      progress:dots(3,i=>bar(34,26+i*16,142)+bar(34,26+i*16,[96,132,66][i],[blue,'var(--green)','var(--orange)'][i])),
      tag:shape(28,31,48,26,7,light)+text(52,48,'设计','var(--link)')+shape(82,31,48,26,7,'#16a08520')+text(106,48,'完成','var(--green)')+shape(136,31,48,26,7,'#e6972022')+text(160,48,'待办','var(--orange)'),
      steps:bar(44,42,122)+bar(44,42,61,blue)+dots(3,i=>shape(31+61*i,31,26,26,13,i===2?border:blue)+text(44+61*i,48,i?i+1:'✓',i===2?neutral:'white')),
      pagination:dots(5,i=>shape(26+i*33,31,26,26,7,i===2?blue:surface)+text(39+i*33,49,['‹','1','2','3','›'][i],i===2?'white':neutral)),
      table:box(30,11,150,66)+shape(31,12,148,17,5,light)+dots(3,i=>bar(41,18+22*i,52)+bar(111,18+22*i,28)+bar(151,18+22*i,16,i?blue:neutral)),
      dialog:box(43,8,124,72,10)+bar(56,22,40,neutral)+bar(56,36,96)+shape(117,53,36,16,6,blue),
      drawer:shape(37,8,136,72,7,border)+box(105,8,68,72,7)+bar(115,21,44,neutral)+bar(115,36,28)+bar(115,49,32),
      carousel:box(17,25,176,38)+shape(51,12,108,64,8,light)+dots(3,i=>shape(93+i*10,63,5,5,3,i===1?blue:border))+text(105,49,'01','var(--link)',20),
      form:box(41,13,128,22)+box(41,40,128,22)+bar(52,22,58)+bar(52,49,38)+shape(128,67,41,13,5,blue),
      timeline:shape(53,19,2,50,1,border)+dots(3,i=>shape(49,15+24*i,10,10,5,i?blue:neutral)+bar(69,18+24*i,77-i*12)),
      tabs:shape(27,27,156,34,7,surface)+bar(35,39,35,blue)+bar(87,39,35)+bar(139,39,35)+shape(33,58,40,2,1,blue)
    };
    if(sample[id]) return center(sample[id]);
    if(id==='icon') return ['layers','folder','heart','sparkles'].map(g=>icon(g,25)).join('');
    if(id==='rate') return '<span style="color:#eba82a">'+icon('star',26).repeat(5)+'</span>';
    if(id==='switch') return '<span class="mu-mini-switch"></span><span class="mu-mini-switch on"></span>';
    if(id==='radio'||id==='checkbox') return icon(glyph,22)+' 选项一　'+icon(glyph,22)+' 选项二';
    if(id.endsWith('picker')&&id!=='colorpicker') return icon(glyph,21)+(id==='timepicker'?'09:30':id==='datepicker'?'2026-06-15':'2026-06-15 09:30');
    if(id==='toast') return '<span class="mu-mini-feedback">'+icon('check-circle')+'更改已保存</span>';
    if(id==='tooltip') return '<span class="mu-mini-tip">查看详情</span>';
    if(id==='badge') return '<span class="mu-badge">'+icon('bell',28)+'<b>3</b></span>';
    if(id==='loading') return '<span class="mu-spin">'+icon('loader',26)+'</span> 加载中';
    return icon(glyph,36);
  };
})();
