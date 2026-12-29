// Structural elements share the same schema as the component reference.
(() => {
  const {childDefinitions:parts,$,$$,esc}=Mu;
  const label=['分组标题',''],disabled=['禁用整组',false];
  const extra=Mu.extraChildren={};
  function define(id,tag,name,summary,props,sample,apply){
    const spec={tag,name,summary,props,slots:{default:summary},samples:[sample],add:()=>sample,apply,
      events:{'props-change':'调用 configure 后返回配置','slot-change':'通过 setSlot 更新的插槽名'},
      methods:{'getProps()':'读取当前属性','configure(options)':'批量设置属性','getSlotNames()':'读取插槽名','setSlot(name, content)':'设置文字、节点或节点数组'}};
    (extra[id]??=[]).push(spec);
    return spec;
  }
  const row=define('layout','mu-row','行','一行使用 24 栏，列宽之和超过 24 时自动换行。',{
    gutter:['列间距，单位 px',0,0,80],justify:['水平排列','start',['start','center','end','space-between','space-around','space-evenly']],
    align:['垂直对齐','stretch',['stretch','top','middle','bottom']]
  },'<mu-row>\n  <mu-col span="8">8</mu-col>\n  <mu-col span="16">16</mu-col>\n</mu-row>',(el,p)=>{
    el.style.setProperty('--row-gap',el.hasAttribute('gutter')?p.gutter+'px':'');
    el.style.justifyContent=el.hasAttribute('justify')?p.justify:'';
    el.style.alignItems=el.hasAttribute('align')?({top:'start',middle:'center',bottom:'end'}[p.align]||'stretch'):'';
  });
  const col=define('layout','mu-col','列','放入文字或组件。span 和 offset 均以 24 栏为基准。',{
    span:['列宽',24,0,24],offset:['左侧间隔',0,0,23],xs:['小于 768px 的列宽，0 跟随 span',0,0,24],sm:['768px 起的列宽',0,0,24],md:['992px 起的列宽',0,0,24],lg:['1200px 起的列宽',0,0,24]
  },'<mu-col span="6" offset="2" xs="12">内容</mu-col>',(el,p)=>{
    for(const k of ['span','offset','xs','sm','md','lg'])el.style.setProperty('--col-'+k,p[k]||k==='span'?String(p[k]):'');
  });
  row.samples.push('<mu-row>\n  <mu-col span="6" xs="12">6</mu-col>\n  <mu-col span="6" xs="12">6</mu-col>\n  <mu-col span="12" xs="24">12</mu-col>\n</mu-row>');
  row.nested=[col.tag];col.nestedOnly=true;
  parts.layout=row;
  const region=(tag,name,key,value)=>define('container','mu-'+tag,name,'可放入文字、控件或嵌套容器。',
    key?{[key]:[name+'尺寸，支持 px、% 或 rem',value]}:{},`<mu-${tag}>${name}</mu-${tag}>`,(el,p)=>{
      if(key)el.style.setProperty('--region-size',el.hasAttribute(key)&&CSS.supports(key,p[key])?p[key]:'');
    });
  const main=region('main','主区域');
  main.props.padding=['内容内边距',16,0,64];
  main.apply=(el,p)=>el.style.padding=p.padding+'px';
  const header=region('header','顶栏','height','52px'),aside=region('aside','侧栏','width','160px');
  region('footer','底栏','height','42px');
  main.samples=[header.samples[0],aside.samples[0],main.samples[0]];
  main.add=()=>'<mu-main>新内容</mu-main>';
  parts.container=main;
  const group=(id,tag,name,leaf,sample)=>{
    const spec=define(id,tag,name,'放入 '+leaf+'，按声明顺序显示，禁用状态会传递给子项。',{label,disabled},sample);
    spec.group=true;spec.nested=[leaf];
    return spec;
  };
  const options=group('select','mu-options','选项集合','mu-option','<mu-options label="设计组"><mu-option value="ux">交互设计</mu-option><mu-option value="ui">视觉设计</mu-option></mu-options>');
  Object.assign(options.props,{value:['单个选项值',''],description:['单项辅助说明',''],options:['批量选项 JSON 数组','']});
  options.summary='可作为单个选项或成组选项。支持嵌套 mu-option，也可通过 options 传入 JSON 数组。';
  group('select','mu-option-group','选项分组','mu-option','<mu-option-group label="研发组"><mu-option value="web">前端开发</mu-option><mu-option value="app">客户端开发</mu-option></mu-option-group>').nested.push('mu-options');
  group('dropdown','mu-dropdown-group','菜单分组','mu-dropdown-item','<mu-dropdown-group label="文件"><mu-dropdown-item command="open">打开文件</mu-dropdown-item><mu-dropdown-item command="save">保存副本</mu-dropdown-item></mu-dropdown-group>');
  const submenu=group('navmenu','mu-sub-menu','子菜单','mu-menu-item','<mu-sub-menu label="工作区" open><mu-menu-item label="项目列表">全部项目</mu-menu-item><mu-sub-menu label="设置"><mu-menu-item label="权限">成员权限</mu-menu-item></mu-sub-menu></mu-sub-menu>');
  submenu.nested.push('mu-sub-menu');
  Object.assign(submenu.props,{open:['默认展开',false],icon:['菜单图标','folder']});

  // The standalone group owns selection. Children remain normal form controls.
  const checks=define('checkbox','mu-checkbox-group','多选组','放入 mu-checkbox 或 mu-checkbox-button，值由组统一管理。',{
    value:['选中值，逗号分隔',''],disabled,min:['至少选择',0,0,99],max:['最多选择，0 不限',0,0,99],button:['按钮组样式',false]
  },'<mu-checkbox-group value="read"><mu-checkbox value="read">读取</mu-checkbox><mu-checkbox value="write">写入</mu-checkbox></mu-checkbox-group>');
  const checkButton=define('checkbox','mu-checkbox-button','多选按钮','按钮文字，未提供时使用 label 或 value。',{
    value:['选项值',''],label:['显示名称',''],disabled:['禁用选项',false],checked:['初始选中',false]
  },'<mu-checkbox-button value="design">设计</mu-checkbox-button>');
  checkButton.apply=(el,p)=>{
    if(!el.isConnected)return;
    const box=document.createElement('label');
    box.className='mu-choice';
    box.innerHTML=`<input type="checkbox" value="${esc(p.value)}" ${p.checked?'checked':''} ${p.disabled?'disabled':''}>`;
    el.contentNodes??=[...el.childNodes];
    box.append(...(el.contentNodes.length?el.contentNodes:[p.label||p.value]));
    el.replaceChildren(box);
  };
  checks.nested=['mu-checkbox','mu-checkbox-button'];
  checks.events['mu-change']='已选值数组';
  checks.methods['setSelection(values)']='设置选中值数组';
  checks.methods['getSelection()']='读取已选值数组';
  checks.install=Class=>{
    Class.prototype.getSelection=function(){return $$('input:checked',this).map(n=>n.value);};
    Class.prototype.setSelection=function(values){this.configure({value:values.join(',')});};
  };
  checks.apply=(el,p)=>{
    if(!el.isConnected)return;
    el.classList.toggle('mu-check-buttons',p.button);
    const sync=()=>{
      const values=el.hasAttribute('value')?p.value.split(',').filter(Boolean):null;
      const inputs=$$('input[type=checkbox]',el);
      let count=0;
      for(const input of inputs){
        if(values)input.checked=values.includes(input.value);
        if(input.checked&&p.max&&count>=p.max)input.checked=false;
        if(input.checked)count++;
      }
      for(const input of inputs){
        const item=input.closest('mu-checkbox,mu-checkbox-button');
        input.disabled=p.disabled||!!item?.getProps().disabled||(input.checked?count<=p.min:!!p.max&&count>=p.max);
      }
    };
    el.onchange=e=>{
      if(!e.target.matches('input'))return;
      const values=el.getSelection();
      el.setAttribute('value',values.join(','));
      el.emit('mu-change',values);
    };
    el.monitor?.disconnect();
    el.monitor=new MutationObserver(sync);
    el.monitor.observe(el,{childList:true,subtree:true});
    queueMicrotask(sync);
  };
  Mu.flattenParts=(root,nodes)=>{
    const spec=root.definition.child;
    const walk=(items,groups=[])=>items.flatMap(node=>{
      const type=root.definition.childSpecs.find(s=>s.tag===node.localName);
      if(!type&&!spec.acceptElements)return [];
      const fields=(type||spec).read(node);
      if(type?.group){
        if(node.localName==='mu-options'&&!node.childElementCount&&!fields.options)return [{node,...fields,groups}];
        const nested=[...groups,{node,...fields}];
        if(fields.options){
          let options=[];
          try{options=JSON.parse(fields.options);}catch{}
          if(!Array.isArray(options))return [];
          return options.filter(o=>o!=null).map(item=>{
            const option=document.createElement('mu-option');
            option.textContent=String(item.label??item.value??item);
            option.setAttribute('value',item.value??item);
            return {node:option,groups:nested,disabled:fields.disabled||!!item.disabled,description:item.description};
          });
        }
        return walk([...node.children],nested);
      }
      return [{node,...fields,groups,disabled:fields.disabled||groups.some(g=>g.disabled)}];
    });
    return walk(nodes);
  };
})();
