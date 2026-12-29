// Public attributes, example controls and the API reference all use the same schema.
(() => {
  const {$,$$,esc,demos}=Mu;
  const kebab=s=>s.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase();
  const camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
  const names={
    button:{kind:'type'},link:{line:'underline'},
    inputnumber:{mode:'controls-position'},cascader:{full:'show-all-levels'},switch:{on:'checked'},
    upload:{view:'list-type',multi:'multiple',mb:'max-size'},colorpicker:{hex:'show-hex'},transfer:{search:'filterable'},
    table:{size:'page-size',zebra:'stripe',filter:'filterable'},
    pagination:{size:'page-size',count:'total'},progress:{percent:'percentage',state:'status',loop:'indeterminate'},
    tree:{check:'show-checkbox',open:'default-expand-all'},carousel:{auto:'autoplay',seconds:'interval'},
    tooltip:{side:'placement'},popover:{side:'placement'},breadcrumb:{sep:'separator'},collapse:{single:'accordion'},
    dialog:{mask:'close-on-click-modal',esc:'close-on-press-escape'},
    drawer:{side:'direction',mask:'close-on-click-modal',esc:'close-on-press-escape'}
  };
  const enums={
    标准:'default',小:'small',大:'large',主要:'primary',默认:'default',文字:'text',成功:'success',危险:'danger',警告:'warning',错误:'error',信息:'info',
    横向:'horizontal',纵向:'vertical',左侧:'left',右侧:'right',居左:'left',居中:'center',居右:'right',上方:'top',下方:'bottom',顶部:'top',底部:'bottom',
    无:'never',轻微:'always',悬浮:'hover',实线:'solid',虚线:'dashed',点线:'dotted',上下:'right',左右:'both',列表:'list',缩略图:'picture',
    图片:'image','图片与 PDF':'image-pdf',常规:'normal',异常:'exception',箭头:'arrow',斜线:'slash',全部:'all',语义:'semantic',中性:'neutral'
  };
  function field(id,key,[label,initial,choices,max,step=1]){
    const attr=names[id]?.[key]||kebab(key), type=typeof initial;
    const options=Array.isArray(choices)?choices:[];
    const encode=v=>options.includes(v)&&Object.hasOwn(enums,v)?enums[v]:v;
    const parse=v=>{
      if(v==null)return initial;
      if(type==='boolean')return !['false','0','off'].includes(String(v).toLowerCase());
      if(type==='number'){
        if(v===''||!Number.isFinite(+v))return initial;
        return Math.max(choices,Math.min(max,Number((Math.round((+v-choices)/step)*step+choices).toFixed(5))));
      }
      if(options.length)return options.find(o=>o===v||encode(o)===String(v))??initial;
      return String(v);
    };
    return {key,attr,label,initial,options,encode,parse,type,min:choices,max,step};
  }
  const sample={
    form:{required:true},tag:{closable:true},
    input:{value:'studio.muai',placeholder:'输入域名',prefix:true,suffix:true},
    select:{multiple:true,clearable:true,filterable:true,'allow-create':true,avatars:true,'multiple-limit':3,'value-key':'data-id',placeholder:'选择协作者',value:'u-01,u-02'},
    timepicker:{value:'09:30:00'},datepicker:{value:'2026-06-15'},datetimepicker:{value:'2026-06-15T09:30:00'}
  };
  const slotDefaults={input:{prefix:'https://',suffix:'.com'}};
  function attributes(d,p){
    const attrs={};
    for(const f of d.fields) {
      const value=p[f.key]??f.initial;
      if(value!==f.initial || ['size','kind','format','value-format','value','label','href'].includes(f.key)&&value!==''){
        attrs[f.attr]=f.encode(value);
      }
    }
    return attrs;
  }
  function example(d,p,children=d.child?.samples,overrides={}) {
    const attrs=Object.entries(attributes(d,p)).map(([k,v])=>v===true?k:k+'="'+esc(v)+'"');
    const nodes=children?.slice()||[];
    for(const [name,content] of Object.entries({...slotDefaults[d.id],...overrides})){
      if(!content||d.id==='input'&&!p[name])continue;
      if((d.id==='tree'&&name==='item')||(d.id==='tabs'&&name==='header')){
        nodes.push(`<template slot="${name}">${content}</template>`);continue;
      }
      nodes.push(name==='default'?content:`<span slot="${name}">${content}</span>`);
    }
    const body=nodes.map(s=>'  '+s.replaceAll('\n','\n  ')).join('\n');
    let tag='<'+d.tag;
    for(const token of attrs)tag+=(tag.split('\n').at(-1).length+token.length>62?'\n  ':' ')+token;
    return tag+'>'+(body?'\n'+body+'\n':'')+'</'+d.tag+'>';
  }
  function read(root) {
    const controls=$$('input:checked:not([data-all])',root);
    const input=$('input',root);
    switch(root.definition.id){
      case 'input':return input?.value;
      case 'slider':case 'inputnumber':return input?.valueAsNumber;
      case 'radio':return controls[0]?.value||'';
      case 'checkbox':return controls.map(o=>o.value);
      case 'switch':return input?.checked;
      case 'form':return root.readModel?.();
      case 'tree':return controls.map(o=>o.dataset.node||o.parentElement.textContent.trim());
      case 'cascader':return $('.mu-cascader',root)?.value;
      default:return root.model;
    }
  }
  class MuElement extends HTMLElement {
    static get observedAttributes(){return this.definition.fields.map(f=>f.attr);}
    constructor(){
      super();
      this.definition=this.constructor.definition;
      this.draft={};
      this.actions={};
      for(const type of ['focusin','focusout']){
        this.addEventListener(type,e=>{
          if(this.rendering||this.contains(e.relatedTarget)||!this.definition.events['mu-focus'])return;
          this.emit(type==='focusin'?'mu-focus':'mu-blur',this.value);
        });
      }
      this.addEventListener('change',e=>{
        if(this.rendering||e.target.closest('.mu-search'))return;
        const native=['input','slider','inputnumber','cascader','radio','checkbox','switch','tree','form'];
        if(e.target===this||native.includes(this.definition.id))this.emit('mu-change',this.value);
      });
    }
    connectedCallback(){
      this.dataset.mu=this.definition.id;
      if(!this.nodes)this.nodes=[...this.childNodes].filter(n=>n.nodeType===1||n.textContent.trim());
      this.render();
    }
    disconnectedCallback(){this.dispose();}
    dispose(){
      Mu.closeFloat(false,this);
      this.childObserver?.disconnect();
      Mu.restoreParts(this);
      this.cleanup?.();
      this.cleanup=null;
    }
    attributeChangedCallback(key,prev,next){
      if(prev===next)return;
      if(key==='filter-method')this.filterMethod=undefined;
      if(['value','checked','options','items','data','current-page','active','first','value-key'].includes(key))this.draft={};
      if(this.nodes&&this.isConnected&&!this.batch)this.render();
    }
    configure(options){
      this.batch=true;
      try{
        for(const f of this.definition.fields){
          const key=Object.hasOwn(options,f.attr)?f.attr:camel(f.attr);
          if(!Object.hasOwn(options,key))continue;
          const value=options[key];
          if(f.attr==='filter-method'&&typeof value==='function'){
            this.filterMethod=value;
            continue;
          }
          const json=f.key==='data'||f.key==='rules'||(f.key==='options'&&['cascader','select'].includes(this.definition.id));
          if(value==null)this.removeAttribute(f.attr);
          else if(json&&typeof value==='object')this.setAttribute(f.attr,JSON.stringify(value));
          else this.setAttribute(f.attr,value===true?'':value);
        }
      }finally{this.batch=false;}
      if(this.nodes&&this.isConnected){this.render();this.emit("props-change",this.getProps());}
      return this;
    }
    getProps(){
      return Object.fromEntries(this.definition.fields.map(f=>[f.attr,f.encode(f.parse(this.getAttribute(f.attr)))]));
    }
    getSlotNames(){return Object.keys(this.definition.slots);}
    setSlot(name,content){
      if(!this.getSlotNames().includes(name))throw new RangeError('Unknown slot '+name);
      const keep=(this.nodes||[...this.childNodes]).filter(n=>(n.slot||'default')!==name);
      const nodes=Mu.slotNodes(name,content);
      if(!this.nodes)this.replaceChildren(...keep,...nodes);
      else{
        this.nodes=keep.concat(nodes);
        this.shell=null;
        this.render();
      }
      this.emit('slot-change',name);
      return this;
    }
    get value(){return read(this);}
    set value(value){
      if(this.definition.id==='switch')this.configure({checked:value});
      else {
        this.draft={};
        this.configure({value:value??''});
      }
    }
    reset(){
      if(this.actions.resetFields){this.actions.resetFields();return;}
      this.draft={};this.render();
    }
    emit(name,detail){this.dispatchEvent(new CustomEvent(name,{bubbles:true,detail}));}
    changed(){this.dispatchEvent(new Event('change',{bubbles:true}));}
    focus(opts){
      const candidates=$$('input,button,a[href],[tabindex="0"],summary,[contenteditable]',this);
      candidates.find(n=>!n.disabled&&n.getClientRects().length)?.focus(opts);
    }
    blur(){if(this.contains(document.activeElement))document.activeElement.blur();}
    project(){
      for(const [name,[,selector,mode]] of Object.entries(this.definition.slots)){
        const nodes=this.nodes.filter(n=>(n.slot||'default')===name);
        const target=selector&&$(selector,this);
        if(!nodes.length||!target)continue;
        if(this.definition.id==='input'&&!this.props[name])continue;
        if(mode==='before')target.before(...nodes);
        else if(mode==='append')target.append(...nodes);
        else if(mode==='prepend')target.prepend(...nodes);
        else target.replaceChildren(...nodes);
      }
    }
    render(){
      if(!this.isConnected)return;
      this.rendering=true;
      this.dispose();
      this.actions={};
      this.model=undefined;
      const d=this.definition;
      const props=Object.fromEntries(d.fields.map(f=>[f.key,f.parse(this.getAttribute(f.attr))]));
      if(d.id==='container'&&this.nodes.some(n=>n.slot==='footer')&&!this.hasAttribute('footer'))props.footer=true;
      this.props=props;
      if(d.child)Mu.collectChildren(this);
      this.innerHTML=d.html(props,this.parts,this);
      // Keep edited input values when only appearance or constraints are changed.
      for(const input of $$('input[data-field]',this)){
        const key=input.dataset.field, prop=input.matches('[type=checkbox],[type=radio]')?'checked':'value';
        if(Object.hasOwn(this.draft,key))input[prop]=this.draft[key];
        const save=()=>{
          if(input.type==='radio')$$('input[type=radio]',this).forEach(r=>this.draft[r.dataset.field]=r.checked);
          else this.draft[key]=input[prop];
        };
        input.addEventListener('input',save);
        input.addEventListener('change',save);
      }
      this.cleanup=d.mount?.(this,props,this.draft);
      for(const button of $$('button:not([type])',this)){
        if(!button.closest('form')||!this.contains(button.closest('form')))button.type='button';
      }
      this.project();
      if(d.id==='input'&&!this.hasAttribute('radius'))$('.mu-field',this).style.removeProperty('border-radius');
      this.rendering=false;
      if(d.child)Mu.observeChildren(this);
    }
  }
  Object.assign(Mu,{attributes,example,slotDefaults});

  // Selectors identify the replaceable content, never the surrounding control.
  const pickerSlots={prefix:['输入区前置图标','[data-slot=prefix]'],footer:['底部快捷操作','[data-slot=footer]']};
  const overlaySlots={trigger:['触发按钮文字','.mu-overlay-demo>button span'],header:['面板标题','h2'],default:['面板正文','.mu-dialog-body'],footer:['底部操作区','footer']};
  const slots={
    button:{default:['按钮文字','[data-slot=default]'],icon:['前置图标','[data-slot=icon]']},
    link:{default:['链接内容','a span']},
    typography:{heading:['标题内容','.mu-type>div'],default:['正文','.mu-type>div:nth-child(3)']},

    container:{header:['顶栏', 'header'],aside:['侧栏','aside'],main:['主区域','section'],footer:['底栏','footer']},
    card:{header:['卡片标题','strong'],default:['正文，需开启说明文本','.mu-card>p'],footer:['底部操作','footer']},
    divider:{default:['横向分割线文字','.mu-divider span']},
    input:{prefix:['输入框前置内容','[data-slot=prefix]'],suffix:['清空按钮之后的内容','[data-slot=suffix]']},
    inputnumber:{increase:['增加按钮图标','[data-step="1"]'],decrease:['减少按钮图标','[data-step="-1"]']},
    select:{prefix:['选中值前的内容','[data-slot=prefix]'],footer:['下拉列表底部','[data-slot=footer]']},
    cascader:{footer:['层级列表底部','.mu-cascader-panel','append']},
    radio:{header:['选项组上方','div','prepend']},checkbox:{header:['选项组上方','div','prepend']},
    switch:{default:['开关标签','.mu-switch-row span']},slider:{default:['滑块标签','label span']},
    timepicker:pickerSlots,datepicker:pickerSlots,datetimepicker:pickerSlots,
    upload:{trigger:['上传入口','strong'],tip:['文件限制提示','.mu-upload-drop span']},
    rate:{suffix:['评分后的内容','.mu-rate','append']},colorpicker:{header:['调色面板标题','.mu-color-panel header span']},
    transfer:{source:['来源列表底部','[data-side=source]','append'],target:['目标列表底部','[data-side=target]','append']},
    form:{footer:['提交与重置操作区','footer']},
    table:{empty:['没有匹配记录时的内容'],header:['表格上方','.mu-table-wrap','prepend'],footer:['分页下方','.mu-table-wrap','append']},
    tag:{prefix:['前置图标','[data-slot=prefix]'],default:['标签内容','[data-slot=default]']},progress:{default:['进度条附加说明','.mu-progress-row','append']},
    tree:{item:['节点模板，可使用 {{label}}、{{level}}、{{leaf}}、{{index}}'],header:['目录上方','.mu-tree','prepend']},pagination:{suffix:['分页后的内容','.mu-pager-demo','append']},
    badge:{default:['角标附着的内容','.mu-badge>span']},timeline:{},
    carousel:{},toast:{trigger:['第一个触发按钮的内容','.mu-notify']},
    loading:{default:['加载遮罩下的内容','.mu-load-card>div'],text:['遮罩文字','.mu-loading-mask span:last-child']},
    popconfirm:{reference:['触发按钮文字','[aria-haspopup] span'],default:['确认说明','.mu-popconfirm p']},
    tooltip:{default:['触发内容','button span'],content:['提示内容','[role=tooltip]']},
    popover:{reference:['触发按钮文字','[aria-haspopup] span'],default:['成员说明','.mu-popover>p']},
    navmenu:{footer:['内容末尾','.mu-nav-menu','append']},tabs:{header:['页签标题模板，支持 {{label}}、{{index}}、{{name}}']},
    breadcrumb:{},dropdown:{trigger:['菜单触发文字','[aria-haspopup] span']},
    steps:{},dialog:overlaySlots,drawer:overlaySlots,
    collapse:{}
  };
  const floatIds=['select','cascader','colorpicker','timepicker','datepicker','datetimepicker','dropdown','tooltip','popover','popconfirm','dialog','drawer'];
  const values={
    input:'输入文字',inputnumber:'数值',radio:'选中项',checkbox:'选中值数组',switch:'开关布尔值',slider:'当前数值',rate:'当前分数',
    select:'单选值或多选值数组',cascader:'所选路径数组',timepicker:'时间字符串或起止时间数组',datepicker:'日期字符串',datetimepicker:'日期时间字符串',
    colorpicker:'十六进制色值',transfer:'已选索引数组',form:'名称、状态与提醒设置',upload:'本地 File 数组',table:'页码、排序和关键词',
    tree:'勾选节点名称数组',pagination:'当前页码',badge:'未读数量',carousel:'轮播索引',navmenu:'菜单索引',
    tabs:'页签索引',steps:'当前步骤索引',collapse:'已展开的索引数组'
  };
  const specific={
    cascader:{'expand-change':'展开层级的路径'},card:{favorite:'收藏状态',expand:'详情展开状态'},select:{'remove-tag':'移除的选项值'},
    tree:{'node-click':'节点名称、层级、类型和序号','node-expand':'展开的节点名','node-collapse':'折叠的节点名'},
    tabs:{'tab-click':'点击的页签索引、名称和标签'},navmenu:{select:'点击的菜单索引和标签',open:'展开的菜单组名称',close:'收起的菜单组名称'},
    table:{'sort-change':'排序列和方向','row-click':'点击的行数据和索引'},pagination:{'current-change':'当前页码'},
    form:{invalid:'未通过校验的字段名数组',validate:'字段名称和校验结果',save:'校验成功后的表单对象'},upload:{paste:'粘贴的文件列表',remove:'移除的文件',error:'校验失败的说明'},tag:{close:'关闭的标签值'},
    toast:{show:'消息内容与类型'},progress:{finish:'单次进度动画结束'},loading:{'visible-change':'遮罩显示状态'},
    dropdown:{command:'菜单项的 index、label 和 command'},popover:{copy:'成员邮箱'},popconfirm:{confirm:'确认操作',cancel:'取消操作'},
    dialog:{confirm:'提交的项目名称'},drawer:{confirm:'提交的项目设置'},typography:{input:'编辑示例文字'}
  };
  const methods={
    input:{select:['选中输入框内的文字',el=>$('input',el)?.select()]},
    table:{'sort(prop, order)':['按列排序，方向为 ascending 或 descending'],clearSort:['取消排序'],clearFilter:['清空筛选条件']},
    inputnumber:{increase:['增加一个步长','[data-step="1"]'],decrease:['减少一个步长','[data-step="-1"]']},
    card:{toggle:['展开或收起详情','footer button']},select:{'setSelection(values)':['设置一个值或数组']},
    upload:{selectFiles:['打开本机文件选择器']},
    form:{'scrollToField(prop)':['滚动到指定字段'],'validateField(prop)':['校验字段名或字段名数组并返回结果'],'clearValidate(prop)':['清除字段校验，省略时清除所有'],resetFields:['重置表单及校验'],validate:['返回校验结果'],submit:['校验并提交表单']},pagination:{prev:['上一页'],next:['下一页'],'goTo(page)':['跳到指定页，从 1 开始']},
    tree:{clearChecked:['清空勾选',el=>{$$('.mu-tree-row input',el).forEach(n=>{n.checked=false;n.indeterminate=false;});el.changed();}],
      getCheckedNodes:['返回已勾选节点名称',el=>el.value],getHalfCheckedNodes:['返回半选节点名称',el=>$$('.mu-tree-row input:indeterminate',el).map(o=>o.dataset.node||o.parentElement.textContent.trim())],
      expandAll:['展开所有节点',el=>$$('[aria-expanded]',el).forEach(b=>b.setAttribute('aria-expanded','true'))],
      collapseAll:['收起所有节点',el=>$$('[aria-expanded]',el).forEach(b=>b.setAttribute('aria-expanded','false'))]},
    tag:{close:['关闭标签'],show:['重新显示标签']},
    progress:{pause:['暂停动画'],resume:['继续动画'],play:['重新播放进度动画','button']},badge:{clear:['标为已读','.mu-badge']},
    carousel:{'setActiveItem(indexOrName)':['按索引或名称切换'],play:['开启自动播放'],pause:['暂停自动播放'],prev:['上一张'],next:['下一张'],'goTo(index)':['跳到指定轮播页，从 0 开始']},
    tabs:{'activate(index)':['切换页签，从 0 开始']},navmenu:{'activate(index)':['激活菜单项，从 0 开始'],expandAll:['展开所有分组',el=>$$('nav details',el).forEach(n=>n.open=true)],collapseAll:['折叠所有分组',el=>$$('nav details',el).forEach(n=>n.open=false)]},
    steps:{'goTo(index)':['跳到指定步骤'],next:['前进一步或重新开始'],prev:['返回上一步']},
    collapse:{'toggle(index)':['切换折叠项，从 0 开始'],close:['收起全部']},
    toast:{'show(message, type)':['显示一条指定内容和类型的提示'],close:['关闭提示']},loading:{start:['开始加载'],stop:['停止加载']}
  };
  for(const [id,d] of demos){
    d.id=id;
    d.tag='mu-'+kebab(d.name);
    d.fields=Object.entries(d.props).map(([k,v])=>field(id,k,v));
    d.initial={...Object.fromEntries(d.fields.map(f=>[f.key,f.initial])),...sample[id]};
    d.child=Mu.childDefinitions[id];
    d.slots=slots[id];
    d.childSpecs=[...new Set([d.child,...(Mu.extraChildren[id]||[])].filter(Boolean))];
    for(const spec of d.childSpecs)Mu.registerChild(spec,field);
    if(d.child){
      const slot='按顺序放入 '+d.childSpecs.filter(s=>!s.nestedOnly).map(s=>s.tag).join('、')+(d.child.acceptElements?' 或普通元素':'');
      d.slots={default:[slot],...d.slots};
    }
    const panel=floatIds.includes(id), picker=['timepicker','datepicker','datetimepicker'].includes(id);
    const clearable=picker||['input','cascader','select'].includes(id);
    d.events={
      ...(['input','inputnumber','select','radio','checkbox','switch','cascader','slider','rate','colorpicker','upload','form'].includes(id)||picker?{'mu-focus':'组件获得焦点','mu-blur':'焦点离开组件'}:{}),
      ...(['input','inputnumber','slider'].includes(id)?{input:'原生输入事件，可从 target.value 读取'}:{}),
      ...(values[id]?{'mu-change':values[id]}:{}),...(id==='dialog'||id==='drawer'?{open:'面板打开',close:'面板关闭'}:{}),
      ...(panel?{'visible-change':'面板打开为 true，收起为 false'}:{}),
      ...(clearable?{clear:'清空当前值'}:{}),...specific[id],'props-change':'调用 configure 后的属性配置','slot-change':'调用 setSlot 后的插槽名',click:'原生点击事件'
    };
    d.methods={
      ...methods[id],...(panel?{open:['打开面板'],close:['关闭面板']}:{}),
      ...(picker?{confirm:['提交面板当前选择']}:{}),...(clearable||id==='upload'?{clear:['清空当前值']}:{}),
      ...((panel||values[id]||['button','link','breadcrumb','color'].includes(id))?{focus:['聚焦首个可用控件'],blur:['移除组件内焦点']}:{}),
      'getSlotNames()':['获取全部插槽名'],'setSlot(name, content)':['替换插槽，接收文本、节点或节点数组，null 清空'],
      'configure(options)':['批量更新属性，支持短横线或驼峰写法'],'getProps()':['读取当前属性配置'],reset:['按当前属性恢复初始状态']
    };
    class Component extends MuElement {static definition=d;}
    for(const [signature,[,fn]] of Object.entries(d.methods)){
      const key=signature.split('(')[0];
      if(key in Component.prototype)continue;
      Component.prototype[key]=function(...args){
        if(typeof fn==='string')return $(fn,this)?.click();
        if(fn)return fn(this,...args);
        return this.actions[key]?.(...args);
      };
    }
    for(const f of d.fields){
      const key=camel(f.attr);
      if(key in Component.prototype||key==='filterMethod')continue;
      Object.defineProperty(Component.prototype,key,{
        get(){return f.encode(f.parse(this.getAttribute(f.attr)));},
        set(value){this.configure({[f.attr]:value});}
      });
    }
    customElements.define(d.tag,Component);
  }
  Mu.iconAPI={
    id:'icon',tag:'mu-icon',name:'Icon',fields:Object.entries({
      name:['图标名称',''],size:['图标尺寸',20,8,512],stroke:['线宽',1.8,.5,5,.1],color:['图标颜色',''],label:['无障碍名称','']
    }).map(([key,spec])=>field('icon',key,spec)),
    slots:{default:['未找到图标时的替代内容']},events:{render:'绘制完成，返回图标名称','slot-change':'替代内容已更新','props-change':'调用 configure 后的图标配置'},
    methods:{'setSlot(name, content)':['更新 default 插槽的替代文字或节点'],'getSlotNames()':['获取插槽名'],'configure(options)':['批量设置图标属性'],'getProps()':['读取图标配置'],draw:['按当前属性重绘'],'toSVG()':['返回 SVG 源码']}
  };
})();
