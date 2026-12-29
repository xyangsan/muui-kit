(() => {
  const {$,$$,icon,action,define,toggle,search,bindClear,state,avatar,people,states,esc,clear} = Mu;
  const pager = () => `<nav class="mu-pagination" aria-label="分页">
    ${action('chevron-left','上一页','data-prev')}<div class="mu-pages"></div>
    <span class="mu-counter"></span>${action('chevron-right','下一页','data-next')}
  </nav>`;
  function paginate(root,total,page,change,count=5) {
    const pages=$('.mu-pages',root),prev=$('[data-prev]',root),next=$('[data-next]',root);
    const start=Math.max(1,Math.min(page-Math.floor(count/2),total-count+1));
    $('.mu-counter',root).textContent=page+' / '+total;
    pages.innerHTML=Array.from({length:Math.min(count,total)},(_,i)=>
      `<button type="button" class="mu-page-button"${start+i===page?' aria-current="page"':''}>${start+i}</button>`).join('');
    $$('button',pages).forEach(b=>b.onclick=()=>change(+b.textContent));
    prev.disabled=page===1;
    next.disabled=page===total;
    prev.onclick=()=>change(page-1);
    next.onclick=()=>change(page+1);
  }
  define('Pagination','根据容器宽度自动精简页码，上一页和下一页始终可用。',{
    count:['总条数',96,0,100000],size:['每页',10,1,100],'pager-count':['页码按钮数',5,3,11,2],disabled:['禁用分页',false], narrow:['精简模式',false],'current-page':['初始页码',1,1,100000],'show-total':['显示总数',true]
  },p=>`<div class="mu-pager-demo ${p.narrow?'compact':''}">${pager()}<output ${p['show-total']?'':'hidden'}></output></div>`,(root,p,draft)=>{
    const total=Math.max(1,Math.ceil(p.count/p.size));
    const wrap=$('.mu-pager-demo',root);
    function compact(){
      if(p.narrow)return;
      const nav=$('.mu-pagination',wrap);
      wrap.classList.remove('auto-compact');
      const width=nav.scrollWidth;
      wrap.classList.toggle('auto-compact',width>wrap.clientWidth);
    }
    function show(n){
      n=Math.max(1,Math.min(total,n));
      draft.page=root.model=n;
      if(!root.rendering){root.changed();root.emit('current-change',n);}
      paginate(root,total,n,show,p['pager-count']);
      if(p.disabled)$$('.mu-pagination button',root).forEach(b=>b.disabled=true);
      $('output',root).textContent='共 '+p.count+' 条';
      compact();
    }
    root.actions.goTo=n=>{if(Number.isInteger(n))show(n);};
    root.actions.prev=()=>show(root.model-1);
    root.actions.next=()=>show(root.model+1);
    const resize=new ResizeObserver(compact);
    resize.observe(wrap);
    show(draft.page??p['current-page']);
    return ()=>resize.disconnect();
  },[['自动分页',{count:40}],['窄屏分页',{narrow:true}]]);
  const rows=['桌面工作台','图标规范','文档预览','组件导航','视觉资源','版本管理','项目设置','移动端适配','下载中心','主题配色','成员管理','操作日志'].map((title,i)=>({
    title,person:people[i%people.length],status:states[(i+1)%4],progress:[72,100,100,0,48,100,100,0,65,100,100,0][i]
  }));
  const readField=(row,path)=>path.split('.').reduce((v,k)=>v!=null&&Object.hasOwn(v,k)?v[k]:undefined,row)??'';
  function fillCell(td,col,row,index){
    const value=readField(row,col.prop);
    td.style.textAlign=col.align;
    if(col.template){
      const content=col.template.cloneNode(true);
      const walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const text=walker.currentNode;
        text.data=text.data.replace(/\{\{\s*(value|index|row\.[^{}\s]+)\s*\}\}/g,(_,key)=>
          key==='value'?value:key==='index'?index+1:readField(row,key.slice(4)));
      }
      td.append(content);
    }else if(col.format==='avatar')td.innerHTML=avatar(String(value))+' '+esc(value);
    else if(col.format==='status')td.innerHTML=state(String(value));
    else td.textContent=col.format==='percent'&&value!==''?value+'%':value;
  }
  define('Table','通过子组件定义列。搜索会匹配已声明的字段，点击可排序的表头切换顺序。',{
    size:['每页','4',['3','4','6']],zebra:['斑马纹',false],filter:['显示搜索',true],sortable:['允许排序',true],pagination:['显示分页',true],data:['表格数据',''],radius:['表格圆角',14,0,32],border:['纵向边框',false],'empty-text':['空状态文字','暂无匹配的记录']
  },p=>`<div class="mu-table-wrap">
  ${p.filter?search('搜索表格内容'):''}
  <div class="mu-table-scroll" style="border-radius:${p.radius}px"><table class="mu-table ${p.zebra?'striped':''}${p.border?' bordered':''}">
    <thead><tr></tr></thead><tbody></tbody>
  </table></div>
  <footer ${p.pagination?'':'hidden'}><small></small>${pager()}</footer>
</div>`,(root,p,draft)=>{
    let items=rows;
    if(p.data){
      try{
        const parsed=JSON.parse(p.data);
        items=Array.isArray(parsed)?parsed.filter(r=>r&&typeof r==='object'):[];
      }catch{items=[];}
    }
    const head=$('thead tr',root),body=$('tbody',root),footer=$('footer',root),total=$('small',footer);
    const columns=root.parts.length?root.parts:Object.keys(items[0]||{}).map(prop=>({prop,align:'left',sortable:true}));
    let query=draft.query||'',sorted=columns.find(c=>c.prop===draft.sortBy),order=p.sortable&&sorted?.sortable?draft.order||0:0;
    for(const col of columns){
      const th=document.createElement('th');
      th.scope='col';
      if(col.width)th.style.width=th.style.minWidth=col.width+'px';
      const align=col['header-align']&&col['header-align']!=='auto'?col['header-align']:col.align;
      th.style.textAlign=align;
      const header=col.node?.querySelector(':scope > [slot="header"]');
      const template=col.node?.querySelector(':scope > template:not([slot]),:scope > template[slot="default"]');
      if(template)col.template=template.content;
      else if(col.node){
        const content=[...col.node.childNodes].filter(n=>n!==header&&(n.nodeType===1||n.textContent.trim()));
        if(content.length){
          col.template=document.createDocumentFragment();
          content.forEach(n=>col.template.append(n.cloneNode(true)));
        }
      }
      const title=header?(header.content||header).cloneNode(true):col.label||col.prop;
      if(p.sortable&&col.sortable){
        const b=document.createElement('button');
        b.type='button';
        b.style.marginInline=align==='right'?'auto 0':align==='center'?'auto':'0';
        b.append(title);
        const marker=document.createElement('span');
        b.append(marker);
        col.update=()=>{
          const dir=sorted===col?order:0;
          th.setAttribute('aria-sort',dir===0?'none':dir===1?'ascending':'descending');
          marker.innerHTML=icon(!dir?'sort':dir===1?'arrow-up':'arrow-down',14);
        };
        b.onclick=()=>{
          order=sorted!==col||!order?1:order===1?-1:0;
          sort(col,order);
        };
        th.append(b);
      }else th.append(title);
      head.append(th);
    }
    function sort(col,direction){
      sorted=col;order=direction;draft.sortBy=col?.prop;
      show();
      root.emit('sort-change',{prop:col?.prop,order:direction===1?'ascending':direction===-1?'descending':null});
    }
    root.actions.sort=(prop,order='ascending')=>{
      const col=columns.find(c=>c.prop===prop);
      if(p.sortable&&col?.sortable)sort(col,order==='descending'?-1:1);
    };
    root.actions.clearSort=()=>sort(null,0);
    root.actions.clearFilter=()=>{
      const input=$('.mu-search input',root);
      if(input){input.value='';input.dispatchEvent(new Event('input'));}
    };
    function show(page=1){
      const term=query.toLowerCase().trim();
      const result=items.filter(row=>!term||columns.some(c=>String(readField(row,c.prop)).toLowerCase().includes(term)));
      if(order)result.sort((a,b)=>{
        const left=readField(a,sorted.prop),right=readField(b,sorted.prop);
        if(typeof left==='number'&&typeof right==='number')return (left-right)*order;
        return String(left).localeCompare(String(right),'zh-CN',{numeric:true})*order;
      });
      const pages=Math.max(1,Math.ceil(result.length/p.size));
      page=p.pagination?Math.min(page,pages):1;
      const offset=(page-1)*p.size;
      draft.page=page;draft.order=order;draft.query=query;
      root.model={page,order,query,sortBy:order?sorted.prop:''};
      columns.forEach(c=>c.update?.());
      body.replaceChildren();
      (p.pagination?result.slice(offset,page*p.size):result).forEach((row,i)=>{
        const tr=body.insertRow();
        tr.onclick=()=>root.emit('row-click',{row,index:offset+i});
        columns.forEach(c=>fillCell(tr.insertCell(),c,row,offset+i));
      });
      if(!result.length){
        const td=body.insertRow().insertCell();
        td.colSpan=columns.length||1;
        const empty=root.nodes.filter(n=>n.slot==='empty');
        td.append(...(empty.length?empty:[p['empty-text']]));
      }
      total.textContent='共 '+result.length+' 项';
      paginate(footer,pages,page,show);
      if(!root.rendering)root.changed();
    }
    if(p.filter){
      $('.mu-search input',root).value=query;
      bindClear($('.mu-search',root),v=>{query=v;show();});
    }else query='';
    show(draft.page);
  },[['自定义表头和单元格',()=>`<mu-table filterable="false" pagination="false"
  data='[{"name":"桌面端","count":24},{"name":"移动端","count":12}]'>
  <mu-table-column prop="name" label="平台"></mu-table-column>
  <mu-table-column prop="count" sortable align="right">
    <span slot="header">组件数量</span>
    <template><strong>{{value}}</strong> 个</template>
  </mu-table-column>
</mu-table>`]]);

  define('Tag','单个标签承载一个值。可使用默认插槽替换内容，关闭后通过方法恢复。',{
    value:['标签文字','设计规范'],type:['类型','primary',['primary','success','info','warning','danger']],
    effect:['样式','light',['light','dark','plain']],size:['尺寸','标准',['小','标准','大']],closable:['可关闭',false],
    round:['圆形边角',false],hit:['强调边框',false],color:['背景色','']
  },p=>`<span class="mu-tag mu-single-tag" data-effect="${p.effect}" data-size="${p.size}" style="--tone:var(--${{primary:'link',success:'green',warning:'orange',danger:'red',info:'muted'}[p.type]});${p.round?'border-radius:99px;':''}${p.hit?'border-color:currentColor;':''}${/^#[a-f0-9]{6}$/i.test(p.color)?'background:'+p.color:''}">
    <span data-slot="prefix"></span><span data-slot="default">${esc(p.value)}</span>${p.closable?action('x','关闭标签'):''}</span>`,(root,p,draft)=>{
    const tag=$('.mu-tag',root);
    root.model=p.value;tag.hidden=!!draft.closed;
    root.actions.close=()=>{
      if(tag.hidden)return;
      tag.hidden=draft.closed=true;root.emit('close',p.value);
    };
    root.actions.show=()=>{tag.hidden=draft.closed=false;};
    if(p.closable)$('button',tag).onclick=root.actions.close;
  },[['语义标签',()=>['primary','success','info','warning','danger'].map((t,i)=>`<mu-tag type="${t}" closable="false">${['待处理','已完成','已归档','审核中','失败'][i]}</mu-tag>`).join('\n')],
    ['不同样式',()=>['light','plain','dark'].map(t=>`<mu-tag effect="${t}" round>${t}</mu-tag>`).join('\n')]]);
  define('Progress','通过动画展示任务进度，未知总量时可切换为循环加载。',{
    percent:['百分比',72,0,100], state:['状态','常规',['常规','成功','异常']], loop:['循环加载',false],height:['进度条高度',8,4,20],replay:['显示重播',true],'show-text':['显示百分比',true],shimmer:['高亮滚动',true],duration:['滚动秒数',2,.5,6,.25],color:['自定义颜色','']
  },p=>`<div class="mu-stack">
  <div class="mu-progress-row">
    <div role="progressbar" aria-label="任务进度" ${p.loop?'':'aria-valuenow="'+p.percent+'"'} style="height:${p.height}px" class="mu-progress ${p.loop?'loop':''}" data-state="${p.state}"><i class="${p.shimmer?'shimmer':''}" style="width:${p.loop?40:p.percent}%;--speed:${p.duration}s;${/^#[0-9a-f]{6}$/i.test(p.color)?'background:'+p.color:''}"></i></div>
    ${p.loop||!p['show-text']?'':p.percent+'%'}
  </div>
  <div class="mu-row" ${p.replay?'':'hidden'}><button class="mu-btn small">${icon('refresh',15)}重新播放</button></div>
</div>`,root=>{
    const bar=$('.mu-progress i',root);
    bar.onanimationend=e=>{if(!e.pseudoElement)root.emit('finish');};
    root.actions.pause=()=>bar.getAnimations({subtree:true}).forEach(a=>a.pause());
    root.actions.resume=()=>bar.getAnimations({subtree:true}).forEach(a=>a.play());
    $('button',root).onclick=()=>bar.getAnimations({subtree:true}).forEach(a=>{a.currentTime=0;a.play();});
  },[['任务完成',{state:'成功',percent:100}],['未知进度',{loop:true}]]);
  define('Badge','显示未读数量或小圆点。点击消息图标标为已读。',{
    count:['未读数',12,0,120], dot:['小圆点',false],max:['显示上限',99,1,120],controls:['显示新增',true]
  },p=>`<div class="mu-row"><button class="mu-badge" aria-label="标为已读"><span>${icon('bell',28)}</span><b class="${p.dot?'dot':''}">${p.dot?'':p.count>p.max?p.max+'+':p.count}</b></button>
  <button class="mu-btn small" ${p.controls?'':'hidden'}>新增消息</button></div>`,(root,p)=>{
    let n=root.model=p.count;
    $('b',root).hidden=!n;
    const [button,add]=$$('button',root);
    button.onclick=()=>{root.model=n=0;$('b',root).hidden=true;root.changed();};
    add.onclick=()=>{n++;$('b',root).hidden=false;$('b',root).textContent=p.dot?'':n>p.max?p.max+'+':n;root.model=n;root.changed();};
  },[['圆点',{dot:true}],['超过 99 条',{count:104}]]);
  const tree={'工作区':{'MuAI Desktop':{'src':['App.tsx','theme.css'],'assets':['logo.svg','icons.js']},'组件文档':['设计规范.md','示例.html'],'归档':['项目记录.md']}};
  Mu.treeData=(text,fallback)=>{
    if(!text)return fallback;
    try{
      const data=JSON.parse(text);
      const valid=(nodes,depth=0)=>depth<12&&nodes&&typeof nodes==='object'&&Object.values(nodes).every(v=>typeof v==='string'||valid(v,depth+1));
      return valid(data)?data:{};
    }catch{return {};}
  };
  function branch(nodes,p,level=0){
    return '<ul>'+Object.entries(nodes).map(([key,child])=>{
      const leaf=typeof child==='string',name=leaf?child:key;
      const opened=level<p.depth||p.open;
      return `<li><div class="mu-tree-row">
        ${leaf?'<i></i>':action('chevron-right',esc(name),'aria-expanded="'+opened+'"')}
        <label class="mu-choice">${p.check?'<input type="checkbox">':''}${icon(leaf?'file-text':'folder',17)}${esc(name)}</label></div>
        ${leaf?'':branch(child,p,level+1)}</li>`;
    }).join('')+'</ul>';
  }
  define('Tree','展开目录浏览文件，父子节点联动勾选，部分选中时显示半选状态。',{
    check:['显示复选框',true],open:['全部展开',false],line:['显示连线',true],depth:['展开层数',2,0,5],data:['目录数据','']
  },p=>`<div class="mu-tree ${p.line?'lines':''}">${branch(Mu.treeData(p.data,tree),p)}</div>`,(root,p)=>{
    const template=root.nodes.find(n=>n.slot==='item');
    $$('.mu-tree-row',root).forEach((row,index)=>{
      const label=$('label',row),name=label.textContent.trim(),leaf=!$('button',row);
      let level=1;
      for(let li=row.closest('li');li.parentNode.closest('li');li=li.parentNode.closest('li'))level++;
      const data={label:name,level,leaf,index:index+1};
      row.onclick=e=>{if(!e.target.matches('input'))root.emit('node-click',data);};
      if(!template)return;
      const content=(template.content||template).cloneNode(true);
      const walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT);
      while(walker.nextNode())walker.currentNode.data=walker.currentNode.data.replace(/\{\{\s*(?:node\.)?(label|level|leaf|index)\s*\}\}/g,(_,key)=>String(data[key]));
      const check=$('input',label);
      if(check)check.dataset.node=name;
      label.replaceChildren(...(check?[check]:[]),content);
    });
    $$('.mu-tree-row button',root).forEach(b=>b.onclick=()=>{
      const expanded=b.getAttribute('aria-expanded')!=='true';
      b.setAttribute('aria-expanded',String(expanded));
      root.emit(expanded?'node-expand':'node-collapse',b.getAttribute('aria-label'));
    });
    if (!p.check) $$('label',root).forEach(l=>l.onclick=()=>{
      const b=$('button',l.parentElement);
      if(b) b.click();
      else {$$('label',root).forEach(x=>x.classList.toggle('selected',x===l));}
    });
    $$('input',root).forEach(input=>input.onchange=()=>{
      const li=input.closest('li');
      $$('input',li).forEach(x=>{x.indeterminate=false;x.checked=input.checked;});
      let parent=li.parentElement.closest('li');
      while(parent){
        const children=$$(':scope > ul > li > div input',parent);
        const check=$(':scope > div input',parent);
        check.checked=children.every(x=>x.checked);
        check.indeterminate=!check.checked&&children.some(x=>x.checked||x.indeterminate);
        parent=parent.parentElement.closest('li');
      }
    });
  });
  define('Timeline','每个子项代表一个事件，可调整时间位置、排序和说明。',{
    placement:['时间位置','左侧',['左侧','顶部','底部']],detail:['显示说明',true],reverse:['倒序排列',false],items:['覆盖事件列表','']
  },p=>`<div class="mu-timeline" data-placement="${p.placement}"></div>`,(root,p)=>{
    const wrap=$('.mu-timeline',root);
    const items=p.items?p.items.split(',').map(s=>{
      const [timestamp,title='',detail='']=s.split('|');
      return {timestamp,title,node:document.createTextNode(detail)};
    }):[...root.parts];
    if(p.reverse)items.reverse();
    for(const {timestamp,title,node,type,hollow,'hide-timestamp':hide} of items){
      const article=document.createElement('article');
      article.innerHTML=`<time>${esc(timestamp)}</time><i></i><b></b><div class="mu-timeline-body"></div>`;
      $('time',article).hidden=!!hide;
      const dot=$('i',article);
      dot.style.setProperty('--dot-color','var(--'+({success:'green',warning:'orange',danger:'red',info:'muted'}[type]||'accent')+')');
      dot.classList.toggle('hollow',!!hollow);
      $('b',article).append(Mu.childLabel(node,'title',title));
      const body=$('.mu-timeline-body',article);
      body.hidden=!p.detail&&!!title;
      body.append(node);
      wrap.append(article);
    }
  });

  define('Carousel','每个子元素生成一页。使用箭头、指示点、键盘或滑动切换，悬停和聚焦时暂停播放。',{
    auto:['自动播放',false],seconds:['间隔秒数',4,2,8],arrow:['显示箭头',true],dots:['显示指示点',true],active:['初始页面',0,0,Number.MAX_SAFE_INTEGER],loop:['循环切换',true],'pause-on-hover':['悬停暂停',true]
  },(p,items)=>`<div class="mu-carousel" role="region" aria-label="走马灯" tabindex="0">
  ${items.length?'':'<div class="mu-select-empty">暂无轮播内容</div>'}
  ${items.length>1&&p.arrow?action('chevron-left','上一张','data-prev')+action('chevron-right','下一张','data-next'):''}
  ${items.length>1&&p.dots?'<div class="mu-carousel-dots"></div>':''}
</div>`,(root,p,draft)=>{
    const carousel=$('.mu-carousel',root),dots=$('.mu-carousel-dots',carousel);
    const prev=$('[data-prev]',carousel),next=$('[data-next]',carousel);
    const count=root.parts.length;
    let index=-1,timer,start,playing=p.auto;
    const pad=n=>String(n).padStart(2,'0');
    const slides=root.parts.map(({node,label,tone,icon:glyph},i)=>{
      const slide=document.createElement('section');
      slide.className='mu-slide';
      slide.style.setProperty('--tone','var(--'+tone+')');
      const position=pad(i+1)+' / '+pad(count);
      slide.setAttribute('aria-label',position);
      slide.innerHTML=`<span>${position}</span>${label?'<strong>'+esc(label)+'</strong>':''}${Mu.childIcon(glyph,108)}`;
      slide.append(node);
      carousel.insertBefore(slide,prev||dots);
      if(dots){
        const b=document.createElement('button');
        b.type='button';
        b.setAttribute('aria-label',label||'第 '+(i+1)+' 页');
        b.onclick=()=>show(i);
        dots.append(b);
      }
      return slide;
    });
    function show(n){
      if(!count)return;
      index=p.loop?(n+count)%count:Math.max(0,Math.min(count-1,n));
      if(prev){
        prev.disabled=!p.loop&&!index;
        next.disabled=!p.loop&&index===count-1;
      }
      const changed=root.model!==index;
      draft.slide=root.parts[index].node;
      draft.index=root.model=index;
      slides.forEach((s,i)=>s.hidden=i!==index);
      if(dots)[...dots.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      if(changed&&!root.rendering)root.changed();
    }
    function sync(){
      clearInterval(timer);
      if(count>1&&playing&&!document.hidden&&!carousel.matches(':focus-within')&&(!p['pause-on-hover']||!carousel.matches(':hover')))timer=setInterval(()=>show(index+1),p.seconds*1000);
    }
    root.actions.play=()=>{playing=true;sync();};
    root.actions.pause=()=>{playing=false;sync();};
    root.actions.setActiveItem=value=>root.actions.goTo(typeof value==='string'?root.parts.findIndex(item=>item.name===value):value);
    root.actions.next=()=>show(index+1);
    root.actions.prev=()=>show(index-1);
    root.actions.goTo=n=>{if(Number.isInteger(n)&&n>=0&&n<count)show(n);};
    if(prev){prev.onclick=root.actions.prev;next.onclick=root.actions.next;}
    carousel.onkeydown=e=>{
      if(e.target!==carousel&&e.target!==prev&&e.target!==next&&!dots?.contains(e.target))return;
      if(e.key==='ArrowLeft')show(index-1);
      if(e.key==='ArrowRight')show(index+1);
    };
    carousel.ontouchstart=e=>start=e.touches[0].clientX;
    carousel.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>35)show(index-Math.sign(dx));};
    carousel.onmouseenter=carousel.onmouseleave=carousel.onfocusin=sync;
    carousel.onfocusout=()=>queueMicrotask(()=>{if(carousel.isConnected)sync();});
    document.addEventListener('visibilitychange',sync);
    const restored=root.parts.findIndex(part=>part.node===draft.slide);
    if(count)show(restored>=0?restored:Math.min(count-1,draft.index??p.active));
    else {draft.slide=null;draft.index=0;root.model=-1;}
    sync();
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',sync);};
  },[
    ['直接放入普通元素',()=>`<mu-carousel>
  <div><strong>收集灵感</strong><p>整理素材与参考图</p></div>
  <div><strong>开始创作</strong><p>把想法变成设计稿</p></div>
</mu-carousel>`],
    ['只展示一项',()=>`<mu-carousel>
  <mu-carousel-item label="项目归档" icon="folder" tone="violet">单项时自动隐藏切换控件</mu-carousel-item>
</mu-carousel>`]
  ]);
})();
