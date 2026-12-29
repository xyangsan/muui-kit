// A collection is declared in its parent's default slot. The playground examples
// are normal markup, independent of the number of children the renderer receives.
(() => {
  const {esc,icon}=Mu;
  const label=['显示名称',''], disabled=['禁用此项',false], glyph=['图标名称',''];
  const parts={
    carousel:{
      tag:'mu-carousel-item',name:'轮播项',acceptElements:true,
      summary:'每个直接子元素占一页。可使用普通元素，也可以用 mu-carousel-item 设置标题、图标和颜色。页码、指示点和切换范围随内容更新。',
      props:{name:['页面标识',''],label:['标题和指示点名称',''],icon:glyph,tone:['主题色','accent',['accent','violet','green','orange','red']]},
      slots:{default:'当前页的自定义内容，可以放文字、图片或其他组件。'},
      samples:[
        '<mu-carousel-item label="设计交付" icon="layers">同步团队的色彩与排版规范</mu-carousel-item>',
        '<mu-carousel-item label="组件开发" icon="code" tone="violet">在不同屏幕上预览交互效果</mu-carousel-item>',
        '<mu-carousel-item label="版本发布" icon="check-circle" tone="green">整理变更记录，分享给协作者</mu-carousel-item>'
      ],
      add:n=>`<mu-carousel-item label="新页面 ${n}" icon="sparkles" tone="orange">自定义轮播内容</mu-carousel-item>`
    },
    table:{
      tag:'mu-table-column',name:'表格列',
      summary:'一项定义一列，声明顺序就是列顺序。prop 读取每行对应字段，支持 user.name 这样的嵌套路径。未声明列时从首行数据推断。',
      props:{prop:['行数据的字段路径',''],label:['列标题，留空时使用 prop',''],width:['列宽，单位 px，0 为自动',0,0,1600],
        align:['对齐方式','left',['left','center','right']],'header-align':['表头对齐','auto',['auto','left','center','right']],sortable:['允许点击列标题排序',false],
        format:['单元格显示方式','text',['text','avatar','status','percent']]},
      slots:{default:'用 template 自定义每行内容。文本中可引用 {{value}}、{{row.字段}} 和从 1 开始的 {{index}}。',header:'自定义表头内容，保留列排序功能。'},
      samples:[
        '<mu-table-column prop="title" label="项目"></mu-table-column>',
        '<mu-table-column prop="person" label="负责人" format="avatar"></mu-table-column>',
        '<mu-table-column prop="status" label="状态" format="status"></mu-table-column>',
        '<mu-table-column prop="progress" label="进度" align="right" sortable>\n  <template>{{value}}%</template>\n</mu-table-column>'
      ],
      add:n=>`<mu-table-column prop="title" label="列 ${n}" sortable></mu-table-column>`
    },
    select:{
      tag:'mu-option',name:'选项',summary:'每个 mu-option 提供一个候选项。设置 value-key 时从对应属性读取值，传入 options 后优先使用数据列表。',
      props:{value:['选中后返回的值，留空时使用正文',''],label:['选项文字，未提供时读取正文',''],disabled,description:['选项补充说明','']},
      slots:{default:'选项文字。'},
      samples:Mu.people.map((name,i)=>`<mu-option data-id="u-0${i+1}">${esc(name)}</mu-option>`),
      add:n=>`<mu-option value="u-${n}" data-id="u-${n}">新成员 ${n}</mu-option>`
    },
    form:{
      tag:'mu-form-item',name:'表单项',
      summary:'每个表单项包裹一个输入控件，prop 作为提交对象的字段名。使用不同的字段名，便于独立读取和校验。',
      props:{prop:['提交对象中的字段名',''],label:['表单项标题',''],required:['校验非空值',false],message:['必填校验提示','']},
      slots:{default:'放入一个 mu-input、mu-select、mu-switch 或原生表单控件。'},
      samples:[
        '<mu-form-item label="项目名称" prop="name">\n  <mu-input placeholder="请输入项目名称"></mu-input>\n</mu-form-item>',
        '<mu-form-item label="工作状态" prop="status">\n  '+Mu.statusSelect().replaceAll('\n','\n  ')+'\n</mu-form-item>',
        '<mu-form-item label="到期提醒" prop="reminder">\n  <mu-switch label="到期前提醒我"></mu-switch>\n</mu-form-item>'
      ],
      add:n=>`<mu-form-item label="字段 ${n}" prop="field${n}">\n  <mu-input placeholder="请输入内容"></mu-input>\n</mu-form-item>`
    },
    tabs:{
      tag:'mu-tab-pane',name:'页签',acceptElements:true,
      summary:'每一项同时生成一个页签和一个内容面板。键盘切换会跳过禁用项。',
      props:{name:['页签标识',''],label,icon:glyph,disabled},slots:{default:'选中该页签时显示的内容。'},
      samples:[
        ['folder','文件','设计规范.md','组件清单.csv'],['branch','变更','新增 12 枚图标','更新表单文档'],['terminal','终端','工作区已连接','等待下一条命令']
      ].map(([g,title,...lines])=>`<mu-tab-pane label="${title}" icon="${g}">\n${lines.map(s=>'  <div>'+icon(g==='folder'?'file-text':g,16)+s+'</div>').join('\n')}\n</mu-tab-pane>`),
      add:n=>`<mu-tab-pane label="新页签 ${n}" icon="file-text">页签内容</mu-tab-pane>`
    },
    steps:{
      tag:'mu-step',name:'步骤',acceptElements:true,
      summary:'子元素按声明顺序组成流程。active 从 0 开始，等于步骤数量时表示全部完成。',
      props:{title:['步骤标题',''],description:['步骤说明',''],icon:glyph},slots:{default:'自定义步骤说明，优先于 description。'},
      samples:['<mu-step title="创建项目">填写基本信息</mu-step>','<mu-step title="配置成员">邀请协作者</mu-step>','<mu-step title="开始协作">完成配置</mu-step>'],
      add:n=>`<mu-step title="步骤 ${n}">填写步骤说明</mu-step>`
    },
    timeline:{
      tag:'mu-timeline-item',name:'时间节点',acceptElements:true,
      summary:'每个子元素生成一个时间节点。父组件的 placement 和 reverse 分别控制时间位置和展示顺序。',
      props:{timestamp:['时间文字',''],title:['节点标题',''],type:['节点颜色','primary',['primary','success','warning','danger','info']],hollow:['空心节点',false],'hide-timestamp':['隐藏时间',false]},slots:{default:'节点说明或自定义内容。'},
      samples:[
        '<mu-timeline-item timestamp="09:42" title="创建项目">林晓创建了项目，并设置了初始目标。</mu-timeline-item>',
        '<mu-timeline-item timestamp="10:16" title="邀请成员">周予和陈一加入了协作。</mu-timeline-item>',
        '<mu-timeline-item timestamp="11:08" title="更新设计稿">已补充交互标注，等待评审。</mu-timeline-item>'
      ],
      add:n=>`<mu-timeline-item timestamp="12:00" title="新节点 ${n}">事件说明</mu-timeline-item>`
    },
    collapse:{
      tag:'mu-collapse-item',name:'折叠项',acceptElements:true,
      summary:'每项生成一组标题和正文。手风琴模式下只保留一个展开项，指定 open 可覆盖首项默认展开。',
      props:{title:['面板标题',''],value:['右侧说明',''],open:['初始展开',false],disabled},slots:{default:'展开后显示的正文。'},
      samples:[
        '<mu-collapse-item title="项目说明">设计基础控件、表单和数据展示组件，统一桌面端的视觉与操作。</mu-collapse-item>',
        '<mu-collapse-item title="成员与权限">项目负责人可以邀请团队成员，并分配查看、编辑或管理权限。</mu-collapse-item>',
        '<mu-collapse-item title="更新记录">新增深色主题、图标筛选和窄屏分页。</mu-collapse-item>'
      ],
      add:n=>`<mu-collapse-item title="新面板 ${n}">折叠项内容</mu-collapse-item>`
    },
    navmenu:{
      tag:'mu-menu-item',name:'菜单项',summary:'按声明顺序生成导航按钮。切换按钮时显示该项的正文。',
      props:{label,icon:glyph,disabled},slots:{default:'右侧或下方的内容区。'},
      samples:[
        '<mu-menu-item label="我的项目" icon="folder">MuAI 工作台</mu-menu-item>',
        '<mu-menu-item label="最近访问" icon="clock">桌面端设计规范</mu-menu-item>',
        '<mu-menu-item label="我的收藏" icon="star">图标收藏夹</mu-menu-item>'
      ],add:n=>`<mu-menu-item label="菜单 ${n}" icon="folder">内容区</mu-menu-item>`
    },
    dropdown:{
      tag:'mu-dropdown-item',name:'下拉项',summary:'每项对应一条菜单命令。触发后通过父组件的 command 事件读取命令值和菜单文字。',
      props:{command:['命令值，默认使用正文',''],icon:glyph,disabled,divided:['上方显示分割线',false]},slots:{default:'菜单文字和内联内容。'},
      samples:[
        '<mu-dropdown-item command="copy" icon="copy">复制链接</mu-dropdown-item>',
        '<mu-dropdown-item command="download" icon="download">导出数据</mu-dropdown-item>',
        '<mu-dropdown-item command="star" icon="star">收藏组件</mu-dropdown-item>',
        '<mu-dropdown-item command="reset" icon="refresh">重置收藏</mu-dropdown-item>'
      ],add:n=>`<mu-dropdown-item command="action-${n}">操作 ${n}</mu-dropdown-item>`
    },
    breadcrumb:{
      tag:'mu-breadcrumb-item',name:'路径项',summary:'父组件自动插入分隔符，最后一项表示当前位置。',
      props:{href:['上级路径的链接地址','']},slots:{default:'路径文字或图标。'},
      samples:[
        '<mu-breadcrumb-item href="#overview">组件库</mu-breadcrumb-item>',
        '<mu-breadcrumb-item href="#navmenu">导航菜单</mu-breadcrumb-item>',
        '<mu-breadcrumb-item>面包屑</mu-breadcrumb-item>'
      ],add:n=>`<mu-breadcrumb-item>页面 ${n}</mu-breadcrumb-item>`
    }
  };
  Object.assign(parts.collapse.slots,{header:'自定义标题，优先于 title',value:'右侧的状态或说明',icon:'折叠箭头，展开时旋转'});
  parts.steps.slots.icon='步骤图标，优先于状态图标';
  parts.tabs.slots.header='自定义页签按钮，优先于 label';
  Object.assign(parts.form.props,{min:['最小长度',0,0,256],max:['最大长度，0 不限',0,0,256],type:['校验类型','text',['text','email','url','number','phone']],trigger:['校验时机','submit',['submit','blur','change']]});
  const actions={
    carousel:['activate','切换到当前轮播页',(root,i)=>root.goTo(i)],
    tabs:['activate','切换到当前页签',(root,i)=>root.activate(i)],
    navmenu:['activate','激活当前菜单项',(root,i)=>root.activate(i)],
    steps:['activate','跳转到当前步骤',(root,i)=>root.goTo(i)],
    collapse:['toggle','展开或收起本项',(root,i)=>root.toggle(i)],
    table:['sort','按本列升序排列，需开启排序',(root,i)=>root.sort(root.parts[i].prop,'ascending')],
    form:['validate','校验当前字段',(root,i)=>root.validateField(root.parts[i].prop)],
    dropdown:['choose','执行当前菜单命令',(root,i)=>root.querySelectorAll('[role=menuitem]')[i]?.click()],
    select:['choose','选择或取消当前选项',(root,i)=>root.actions.choose(i)],
    timeline:['scrollToItem','定位到当前时间节点',(root,i)=>root.parts[i].node.closest('article')?.scrollIntoView({block:'center'})],
    breadcrumb:['navigate','打开该上级链接',(root,i)=>root.parts[i].node.closest('a')?.click()]
  };
  for(const [id,spec] of Object.entries(parts)){
    const [name,desc,run]=actions[id];
    spec.action={name,run};
    spec.events={'props-change':'批量更新后的属性','slot-change':'更新的插槽名','item-action':'调用 '+name+' 时返回当前索引'};
    spec.methods={'configure(options)':'批量设置属性','getProps()':'读取属性','setSlot(name, content)':'使用文字或节点替换插槽','getSlotNames()':'读取插槽名',[name+'()']:desc};
    if(['tabs','navmenu','form'].includes(id))spec.slots.label='自定义标签内容';
    if(['steps','timeline','collapse'].includes(id))spec.slots.title='自定义标题';
  }
  Mu.slotNodes=(name,content)=>[content].flat().filter(n=>n!=null).flatMap(value=>{
    if(value instanceof DocumentFragment)return Mu.slotNodes(name,[...value.childNodes]);
    let node=value instanceof Node?value:document.createTextNode(value);
    if(name!=='default'){
      if(node.nodeType!==1){const span=document.createElement('span');span.append(node);node=span;}
      node.slot=name;
    }else if(node.nodeType===1)node.removeAttribute('slot');
    return node;
  });
  Mu.childLabel=(node,name,fallback)=>{
    const label=node.querySelector?.(':scope > [slot="'+name+'"]');
    if(!label)return fallback;
    const clone=(label.content||label).cloneNode(true);
    clone.removeAttribute?.('slot');
    return clone;
  };
  Mu.childDefinitions=parts;
  Mu.childIcon=(name,size=16)=>MuIcons.names.includes(name)?icon(name,size):'';

  // Keep the original elements (and their listeners) when rendering new controls.
  // Only changes to the declarations themselves require rebuilding the parent.
  const camel=attr=>attr.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
  Mu.registerChild=(spec,field)=>{
    spec.fields=Object.entries(spec.props).map(([key,config])=>field('',key,config));
    spec.read=node=>Object.fromEntries(spec.fields.map(f=>[f.attr,f.parse(node.getAttribute(f.attr))]));
    class Child extends HTMLElement {
      static get observedAttributes(){return spec.apply?spec.fields.map(f=>f.attr):[];}
      connectedCallback(){spec.apply?.(this,this.getProps());}
      disconnectedCallback(){this.monitor?.disconnect();}
      attributeChangedCallback(){if(this.isConnected)spec.apply?.(this,this.getProps());}
      getProps(){return spec.read(this);}
      emit(type,detail){this.dispatchEvent(new CustomEvent(type,{detail,bubbles:true}));}
      getSlotNames(){return Object.keys(spec.slots);}
      setSlot(name,content){
        if(!this.getSlotNames().includes(name))throw new RangeError('Unknown slot '+name);
        const keep=[...this.childNodes].filter(n=>(n.slot||'default')!==name);
        const nodes=Mu.slotNodes(name,content);
        if(this.contentNodes){this.contentNodes=nodes;spec.apply(this,this.getProps());}
        else this.replaceChildren(...keep,...nodes);
        this.emit('slot-change',name);
        return this;
      }
      [spec.action?.name||'locate'](){
        const root=this.closest('[data-mu]'),i=root?.parts?.findIndex(p=>p.node===this);
        if(!(i>=0))return;
        if(!spec.action)return this.scrollIntoView({block:'nearest'});
        const result=spec.action.run(root,i);
        this.emit('item-action',i);
        return result;
      }
      configure(values){
        for(const {attr} of spec.fields){
          const key=Object.hasOwn(values,attr)?attr:camel(attr);
          if(!Object.hasOwn(values,key))continue;
          const v=values[key];
          if(v==null)this.removeAttribute(attr);
          else this.setAttribute(attr,attr==='options'&&Array.isArray(v)?JSON.stringify(v):v===true?'':v);
        }
        this.emit('props-change',this.getProps());
        return this;
      }
    }
    for(const f of spec.fields)if(!(camel(f.attr) in Child.prototype)){
      Object.defineProperty(Child.prototype,camel(f.attr),{
        get(){return f.parse(this.getAttribute(f.attr));},
        set(value){this.configure({[f.attr]:value});}
      });
    }
    spec.install?.(Child);
    customElements.define(spec.tag,Child);
  };
  const content=n=>n.nodeType===1||n.nodeType===3&&n.textContent.trim();
  Mu.collectChildren=root=>{
    root.childObserver?.disconnect();
    root.declarations=[];
    const spec=root.definition.child;
    if(root.shell){
      // New siblings can be prepended/appended to the host or replace its content.
      const retained=root.nodes.filter(n=>n.parentNode!==root&&root.contains(n));
      const next=[];
      let inserted=false;
      for(const node of [...root.childNodes].filter(content)){
        if(!root.shell.has(node))next.push(node);
        else if(!inserted){next.push(...retained);inserted=true;}
      }
      root.nodes=next;
    }
    root.parts=Mu.flattenParts(root,root.nodes.filter(n=>n.nodeType===1&&(!n.slot||n.slot==='default')));
  };
  // Keep event handlers on menu content when moving it out of a nested group.
  Mu.takePart=(root,part)=>{
    if(part.groups?.length){
      const marker=document.createComment('mu-item');
      part.node.before(marker);
      root.declarations.push({marker,node:part.node});
    }
    return part.node;
  };
  Mu.restoreParts=root=>{
    for(const {marker,node} of root.declarations||[]){
      if(root.contains(node))marker.replaceWith(node);
      else marker.remove();
    }
    root.declarations=[];
  };
  Mu.observeChildren=root=>{
    const spec=root.definition.child;
    // Column and option definitions are read as data, not visible controls.
    const unused=root.nodes.filter(n=>!root.contains(n));
    if(unused.length){
      const source=document.createElement('div');
      source.hidden=true;
      source.append(...unused);
      root.append(source);
    }
    root.shell=new Set([...root.childNodes].filter(content));
    const members=new Set([...root.nodes,...root.parts.flatMap(item=>[item.node,...item.groups.map(g=>g.node)]),
      ...root.nodes.flatMap(n=>n.querySelectorAll?[...n.querySelectorAll(root.definition.childSpecs.map(s=>s.tag).join(','))]:[])]);
    const observer=root.childObserver=new MutationObserver(records=>{
      if(!root.isConnected)return;
      const relevant=records.some(r=>{
        if(r.type==='attributes')return members.has(r.target);
        if(r.target===root)return true;
        if([...r.removedNodes].some(n=>members.has(n)||root.nodes.some(child=>n.contains(child))))return true;
        if(members.has(r.target)||members.has(r.target.parentElement)&&r.target.slot)return true;
        if(spec.tag==='mu-option'||spec.tag==='mu-table-column'||spec.tag==='mu-dropdown-item')
          return members.has(r.target)||members.has(r.target.parentElement);
        return false;
      });
      if(relevant)root.render();
    });
    observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,
      attributeFilter:[...root.definition.childSpecs.flatMap(s=>s.fields.map(f=>f.attr)),'slot',root.getAttribute('value-key')||'value']});
  };
})();
