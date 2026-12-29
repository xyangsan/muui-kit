(() => {
  const {$,$$,esc,icon,action,copy}=Mu;
  const descriptions={
    'value-format':'确认后写入 value 的格式','format':'输入框显示格式','minute-step':'相邻分钟选项的间隔','second-step':'显示秒时的选项间隔',
    'min-hour':'可选择的起始小时','max-hour':'可选择的最后一小时','arrow-control':'在每列两端增加方向按钮','show-now':'使用当前时间作为待选值',
    'multiple-limit':'多选数量上限，0 表示不限','value-key':'从 mu-option 的指定属性读取选项值','filter-method':'包含或前缀匹配，也可设置实例的 filterMethod 函数',
    'allow-create':'可搜索时允许创建选项','show-all-levels':'显示完整路径或仅显示最后一级','max-size':'单个文件大小上限，单位 MB',
    'close-on-click-modal':'点击遮罩关闭','close-on-press-escape':'按 Esc 关闭','page-size':'每页显示的条目数','current-page':'从 1 开始的页码',
    'active':'初始位置，从 0 开始','duration':'显示时长，单位秒','interval':'自动播放间隔，单位秒','radius':'局部圆角，单位 px，未指定时跟随主题',
    'disabled':'禁用交互','clearable':'有值时显示清空按钮','filterable':'启用搜索过滤','placeholder':'无值时的占位文字',
    'labels':'按顺序填写名称，用英文逗号分隔','options':'用英文逗号分隔可选项','colors':'用英文逗号分隔六位 HEX 色值'
  };
  function describe(d,f) {
    if(d.id==='icon'&&f.key==='color')return '六位 HEX 色值，留空时跟随文字';
    if(f.key==='rules')return '以字段 prop 为键的 JSON 对象，支持 required、min、max、type、message 和 trigger';
    if(f.key==='duration'&&d.id==='progress')return '高亮从左向右移动一次的秒数';
    if(f.key==='radius'&&d.id!=='input')return f.label+'，单位 px';
    if(f.key==='value'&&d.id==='timepicker')return '初始时间，范围模式用英文逗号分隔起止值';
    if(f.key==='is-range')return '同一天内的起止时间，返回两个值的数组';
    if(f.key==='options'&&['select','cascader'].includes(d.id))return d.id==='select'?'JSON 数组，支持 label、value、disabled。留空时使用 mu-option':'JSON 数组，子项通过 children 嵌套，支持 label、value、disabled';
    if(f.key==='data')return d.id==='tree'?'JSON 对象，目录为对象，文件为字符串数组':'JSON 对象数组，字段与 mu-table-column 的 prop 对应';
    if(f.key==='items')return d.id==='timeline'?'用英文逗号分隔事件，每项为 时间|标题|说明':'用英文逗号分隔菜单项';
    if(f.key==='value'&&['select','checkbox','transfer','cascader'].includes(d.id))return f.label+'，多个值用英文逗号分隔';
    if(['rate','border'].includes(d.id))return f.label;
    return descriptions[f.attr]||f.label;
  }
  const edit=key=>`<button class="mu-run" data-open-slot="${key}">${icon('pencil',14)}编辑</button>`;
  function childDocs(d){
    const code=v=>'<code>'+esc(v)+'</code>';
    return (d.childSpecs||[]).map(spec=>{
      const {tag,name,summary,fields,slots,samples,events,methods}=spec;
      const sections=[
        [['属性名','说明','类型与取值','默认值'],fields.map(f=>[
          code(f.attr),esc(f.label),code(f.type)+(f.options.length?'<div class="mu-enum">'+f.options.map(code).join(' ')+'</div>':f.type==='number'?' <small>'+f.min+' – '+f.max+'</small>':''),f.initial===''?'—':code(f.initial)
        ])],
        [['事件名','触发条件或返回值','监听示例'],Object.entries(events).map(([key,desc])=>[code(key),esc(desc),code("el.addEventListener('"+key+"', e => console.log(e.detail))")])],
        [['插槽名','插入位置','用法'],Object.entries(slots).map(([key,desc])=>[code(key),esc(desc),(d.child&&!spec.nestedOnly?edit(key)+' ':'')+code(key==='default'?'<'+tag+'>…</'+tag+'>':'<span slot="'+key+'">…</span>')])],
        [['方法名','说明','示例调用'],Object.entries(methods).map(([key,desc])=>[code(key),esc(desc),code('el.'+key)])]
      ];
      const sample=tag==='mu-main'?samples.find(s=>s.startsWith('<mu-main')):d.id==='table'?samples.at(-1):samples[0];
      return `<section class="mu-child-reference" data-child-tag="${tag}" tabindex="-1" aria-label="${tag} 子组件">
        <header><h3>${name} API</h3>${code('<'+tag+'>')}${action('copy','复制子组件示例','data-copy-child')}</header>
        <p>${esc(summary)}</p><pre class="mu-code">${esc(sample)}</pre>
        <div class="mu-api-tabs" role="tablist" aria-label="${name} API 分类">${tabs.map((title,i)=>`<button id="${tag}-tab-${i}" role="tab" aria-selected="${!i}" tabindex="${i?-1:0}" aria-controls="${tag}-panel-${i}">${title}<small>${sections[i][1].length}</small></button>`).join('')}</div>
        ${sections.map(([head,rows],i)=>`<div class="mu-api-scroll" role="tabpanel" id="${tag}-panel-${i}" aria-labelledby="${tag}-tab-${i}" ${i?'hidden':''}>
          <table data-view-type="${i}"><thead><tr>${head.map(s=>'<th>'+s+'</th>').join('')}</tr></thead>
          <tbody>${rows.map(cols=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`).join('')}
      </section>`;
    }).join('');
  }
  const tabs=['属性','事件','插槽','方法'];
  function markup(d){
    const counts=[d.fields.length,...[d.events,d.slots,d.methods].map(o=>Object.keys(o).length)];
    return `<section class="mu-api" aria-label="${d.name} API">
      <header><h2>组件 API</h2><code>&lt;${d.tag}&gt;</code>${action('copy','复制组件标签','data-copy-name')}${d.childSpecs?.length?`<button class="mu-child-link" data-child-link>子组件 <code>${d.childSpecs.length}</code>${icon('arrow-down',14)}</button>`:''}</header>
      <div class="mu-api-panel">
        <div class="mu-api-tabs" role="tablist" aria-label="API 分类">${tabs.map((label,i)=>
          `<button role="tab" id="mu-api-${i}" aria-controls="mu-reference" aria-selected="${!i}" tabindex="${i?-1:0}">${label}<small>${counts[i]}</small></button>`).join('')}</div>
        <div id="mu-reference" role="tabpanel"></div>
        <div class="mu-api-log" hidden><span></span><code></code></div>
      </div>
      ${childDocs(d)}
      <details class="mu-install"><summary>${icon('code',17)}在本地页面中使用${icon('chevron-down',16)}</summary>
        <p>将页面与 ui-components 文件夹放在同一级。引入一次组件库即可使用所有标签。布尔属性写成 <code>disabled="false"</code> 可显式关闭。加载完成后可通过实例的 <code>configure()</code> 批量更新。</p>
        <pre class="mu-code"></pre>${action('copy','复制引入示例','data-install')}</details>
    </section>`;
  }
  function bind(d,live,getSource){
    const api=$('.mu-api'),panel=$('#mu-reference',api),buttons=$$('.mu-api-panel [role=tab]',api),log=$('.mu-api-log',api);
    const el=()=>live.firstElementChild;
    api.addEventListener('click',e=>{
      const button=e.target.closest('[data-open-slot]');
      if(button)live.onEditSlot(button.dataset.openSlot,button.closest('.mu-child-reference')?.dataset.childTag);
    });
    const installation=()=>'<script defer src="./ui-components/mu-ui.js"></script>\n'+getSource();
    $('.mu-install',api).ontoggle=()=>$('.mu-install pre',api).textContent=installation();
    $('[data-install]',api).onclick=()=>copy(installation());
    $('[data-copy-name]',api).onclick=()=>copy(d.tag);
    const childRefs=$$('.mu-child-reference',api);
    if(childRefs.length)$('[data-child-link]',api).onclick=()=>{childRefs[0].focus({preventScroll:true});childRefs[0].scrollIntoView({block:'start'});};
    for(const child of childRefs){
      $('[data-copy-child]',child).onclick=()=>copy($('pre',child).textContent,'子组件示例已复制');
      const tabs=$$('[role=tab]',child),panes=$$('[role=tabpanel]',child);
      tabs.forEach((b,i)=>{
        b.onclick=()=>tabs.forEach((button,j)=>{
          button.setAttribute('aria-selected',String(i===j));
          button.tabIndex=i===j?0:-1;panes[j].hidden=i!==j;
        });
        b.onkeydown=e=>{
          const j={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key];
          if(j==null)return;
          e.preventDefault();tabs[j].focus();tabs[j].click();
        };
      });
    }
    function record(label,value){
      log.hidden=false;
      $('span',log).textContent=label;
      $('code',log).textContent=JSON.stringify(value,(key,v)=>v instanceof File?v.name:v)??'已执行';
    }
    for(const key of Object.keys(d.events)){
      live.addEventListener(key,e=>{
        if(e.target!==el()&&!['input','click'].includes(key))return;
        if(key==='click'&&!log.hidden&&Object.keys(d.events).length>1)return;
        record(key,key==='click'?e.target.closest('button,a,summary')?.textContent.trim()||e.target.localName:e.detail);
      },true);
    }
    const row=cols=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
    const code=s=>'<code>'+esc(s)+'</code>';
    const prop=f=>{
      const value=f.encode(f.initial),opt=f.options.map(f.encode);
      return row([code(f.attr),esc(describe(d,f)),code(f.type)+(opt.length?'<div class="mu-enum">'+opt.map(code).join(' ')+'</div>':f.type==='number'?' <small>'+f.min+' – '+(f.max===Number.MAX_SAFE_INTEGER?'随子项数量变化':f.max)+'</small>':''),value===''?'—':code(value)]);
    };
    function select(i){
      buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;});
      panel.setAttribute('aria-labelledby',buttons[i].id);
      const headers=[['属性名','说明','类型与取值','默认值'],['事件名','触发条件或返回值','监听示例'],['插槽名','插入位置','用法'],['方法名','说明','示例调用']][i];
      let rows;
      if(!i)rows=d.fields.map(prop);
      if(i===1)rows=Object.entries(d.events).map(([name,info])=>row([code(name),esc(info),code(`el.addEventListener('${name}', e => console.log(${['click','input'].includes(name)?'e.target':'e.detail'}))`)]));
      if(i===2)rows=Object.entries(d.slots).map(([name,[desc]])=>{
        let usage=name==='default'?d.child?.samples[0]||'<span>自定义内容</span>':'<span slot="'+name+'">自定义内容</span>';
        if((d.id==='tree'&&name==='item')||(d.id==='tabs'&&name==='header'))usage='<template slot="'+name+'">{{index}} · {{label}}</template>';
        return row([code(name),esc(desc),edit(name)+' '+code(usage)]);
      });
      if(i===3)rows=Object.entries(d.methods).map(([signature,[desc]])=>{
        const fn=signature.split('(')[0],args=exampleArgs(d,fn);
        if(fn==='setSlot'&&d.child&&args[0]==='default')return row([code(signature),esc(desc),edit('default')+' '+code("setSlot('default', [document.createElement('"+d.child.tag+"')])")]);
        return row([code(signature.includes('(')?signature:signature+'()'),esc(desc),`<button class="mu-run" data-method="${fn}">${icon('play',14)}${esc(fn+'('+args.map(v=>JSON.stringify(v)).join(', ')+')')}</button>`]);
      });
      panel.innerHTML=`<div class="mu-api-scroll"><table data-view-type="${i}"><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
    }
    buttons.forEach((b,i)=>{
      b.onclick=()=>select(i);
      b.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','End','Home'].includes(e.key))return;
        e.preventDefault();
        const next=buttons[e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowLeft'?3:1))%4];
        next.focus();next.click();
      };
    });
    panel.onclick=e=>{
      const fn=e.target.closest('[data-method]')?.dataset.method;
      if(!fn)return;
      const args=exampleArgs(d,fn),node=el();
      if(fn==='setSlot')return live.onEditSlot(args[0],false,args[1]);
      if(fn==='configure')live.dispatchEvent(new CustomEvent('mu-configure',{detail:args[0]}));
      else{
        if(['open','focus','start','show','play','next','prev','goTo','activate','toggle'].includes(fn)){
          const preview=$('[data-view="preview"]');
          if(preview?.getAttribute('aria-pressed')==='false')preview.click();
          live.scrollIntoView({block:'center'});
        }
        const result=node[fn](...args);
        record(fn+'()',result===node?node.getProps():result??node.value);
        live.dispatchEvent(new Event('mu-read'));
        return;
      }
      record(fn+'()',el().getProps());
    };
    select(0);
  }
  function exampleArgs(d,name){
    const f=d.fields.find(f=>f.type==='boolean')||d.fields.find(f=>f.type==='number')||d.fields[0];
    const v=f.type==='boolean'?!f.initial:f.type==='number'?Math.min(f.max,f.initial+f.step):f.initial;
    if(d.id==='icon'&&name==='configure')return [{size:32}];
    return {setSlot:[Object.keys(d.slots).find(k=>!d.child||k!=='default')||'default','自定义内容'],setActiveItem:[1],scrollToField:['name'],validateField:['name'],sort:['progress','descending'],setSelection:[['u-03']],show:['更改已保存','success'],goTo:[2],activate:[1],toggle:[1],configure:[{[f.attr]:v}]}[name]||[];
  }
  Mu.reference={markup,bind};
})();
