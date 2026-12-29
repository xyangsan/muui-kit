(() => {
  const {$,$$,esc,icon,action,clear,search,bindClear,define,floating,closeFloat,position,toast} = Mu;
  const flags = (p, keys) => keys.split(' ').filter(k=>p[k]).map(k=>' '+k).join('');
  const sizes = ['尺寸','标准',['小','标准','大']];
  const size = p => ({小:'small',标准:'default',大:'large'})[p.size];
  const states = ['待开始','进行中','已完成','已归档'];
  const colors = ['muted','accent','green','violet'];
  const state = name => `<span class="mu-state" style="--tone:var(--${colors[states.indexOf(name)] || 'accent'})">${esc(name)}</span>`;
  const people = ['林晓','周予','陈一','李楠','许言','宋宁'];
  const avatar = name => `<span class="mu-avatar" style="--tone:var(--${['accent','violet','green','orange','red','muted'][people.indexOf(name)] || 'accent'})">${esc(name.slice(0,1))}</span>`;
  Object.assign(Mu, {states,state,people,avatar,flags});
  function keyList(event, container, selector, cursor) {
    if (event.isComposing || !['ArrowUp','ArrowDown','Enter','Home','End'].includes(event.key)) return;
    const items = $$(selector,container).filter(item => !item.disabled && !item.hidden);
    if (!items.length) return;
    event.preventDefault();
    let index = items.indexOf(cursor || document.activeElement);
    if (event.key === 'Enter') return items[Math.max(index,0)].click();
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = items.length-1;
    else if (event.key === 'ArrowDown') index = (index+1)%items.length;
    else index = index<1 ? items.length-1 : index-1;
    items[index].scrollIntoView({block:'nearest'});
    return items[index];
  }
  // Normalize JSON options once so keyboard navigation and search share the same nodes.
  function optionsFrom(raw,key='value'){
    function walk(items,level){
      if(!Array.isArray(items)||level>12)return [];
      return items.filter(v=>v!=null).map(item=>{
        const value=String((Object.hasOwn(item,key)?item[key]:item.value)??item.label??item);
        return {label:String(item.label??value),value,disabled:!!item.disabled,children:walk(item.children,level+1)};
      });
    }
    try{return walk(JSON.parse(raw),0);}catch{return [];}
  }
  let nextId = 0;
  function mountSelect(p,draft) {
      this.created = [];
      const attr = name => this.getAttribute(name);
      const {multiple,filterable,placeholder}=p;
      const limit=p['multiple-limit']||Infinity;
      const key=p['value-key']||'value';
      const id = 'mu-options-' + ++nextId;
      const items = p.options?optionsFrom(p.options,key):this.parts.map(({node:o,disabled,description,groups}) => ({description,group:groups.map(g=>g.label).filter(Boolean).join(' / '),
        value:o.getAttribute(key)??o.getAttribute('value')??(o.textContent.trim()||o.getAttribute('label')||''), label:o.getAttribute('label')??o.textContent.trim(), disabled
      }));
      const initial = [...new Set((attr('value') || '').split(',').filter(v=>items.some(o=>o.value===v)))];
      let selected = initial.slice(0,multiple ? limit : 1), cursor;
      const label = v => items.find(o=>o.value===v)?.label || v;
      const display = v => p.avatars ? avatar(label(v))+esc(label(v)) :
        p.status ? state(label(v)) : esc(label(v));
      this.classList.add('mu-select');
      this.innerHTML = `<div class="mu-field mu-select-control">
        <button type="button" class="mu-select-trigger" aria-haspopup="listbox" aria-controls="${id}" ${p.disabled?'disabled':''}></button>
        <span data-slot="prefix"></span><span class="mu-select-value"></span>${clear('清空选择')}${icon('chevron-down',18)}</div>
        <div class="mu-select-panel" hidden>${filterable ? search(p['allow-create'] ? '搜索或创建选项' : '搜索选项') : ''}
          <div class="mu-select-list" id="${id}" role="listbox" aria-label="${esc(placeholder)}" aria-multiselectable="${multiple}"></div>
          <div class="mu-select-empty" hidden>没有匹配的选项</div>
          ${multiple ? '<div class="mu-select-footer"></div>' : ''}<div data-slot="footer"></div></div>`;
      const trigger = $('.mu-select-trigger',this), tools = $('[data-clear]',this);
      const value = $('.mu-select-value',this), panel = $('.mu-select-panel',this);
      const list = $('.mu-select-list',this), input = $('input',panel);
      const change = () => {
        render();
        this.dispatchEvent(new Event('change',{bubbles:true}));
      };
      const render = () => {
        draft.selection={values:[...selected],created:this.created};
        this.model = multiple ? [...selected] : selected[0] || '';
        const disabled = trigger.disabled;
        trigger.setAttribute('aria-label', [placeholder,...selected.map(label)].join(' '));
        tools.hidden = disabled || !p.clearable || !selected.length;
        value.classList.toggle('is-empty', !selected.length);
        value.innerHTML = !selected.length ? esc(placeholder) : !multiple ? display(selected[0]) :
          selected.map(v=>`<span class="mu-tag">${display(v)}${disabled?'':action('x','移除 '+esc(label(v)))}</span>`).join('');
        $$('button',value).forEach((b,i)=>b.onclick=()=>{
          const [removed]=selected.splice(i,1);
          this.emit('remove-tag',removed);
          change();
          trigger.focus({preventScroll:true});
        });
        filter();
      };
      function highlight(option) {
        cursor?.classList.remove('is-current');
        cursor = option;
        if (cursor) cursor.classList.add('is-current');
        if (input) {
          if (option) input.setAttribute('aria-activedescendant',option.id);
          else input.removeAttribute('aria-activedescendant');
        }
      }
      const filter = () => {
        const query = input?.value.trim() || '', q = query.toLowerCase();
        const matches = items.filter(o => {
          if (typeof this.filterMethod === 'function') return this.filterMethod(query,o);
          return attr('filter-method')==='starts-with' ? o.label.toLowerCase().startsWith(q) : o.label.toLowerCase().includes(q);
        });
        if (p['allow-create'] && query && !items.some(o=>[o.label,o.value].some(s=>s.toLowerCase()===q))) {
          matches.push({value:query,label:query,create:true});
        }
        highlight(null);
        list.replaceChildren();
        matches.forEach((o,i)=>{
          if(o.group&&o.group!==matches[i-1]?.group){
            const header=document.createElement('div');
            header.className='mu-group-label';header.textContent=o.group;
            list.append(header);
          }
          const chosen = selected.includes(o.value), button = document.createElement('button');
          button.type='button';
          button.id = id+'-'+i;
          button.className='mu-select-option';
          button.setAttribute('role','option');
          button.setAttribute('aria-selected',String(chosen));
          button.disabled = !!o.disabled || (multiple && selected.length>=limit && !chosen);
          button.innerHTML = (o.create ? icon('plus')+'创建「'+esc(query)+'」' : display(o.value)) + (chosen ? icon('check') : '');
          if(o.description){
            const detail=document.createElement('small');
            detail.textContent=o.description;
            button.append(detail);
          }
          button.onpointermove=()=>{ if (!button.disabled) highlight(button); };
          button.onclick=()=>{
            if (o.create) {
              const added={...o,create:false};
              items.push(added);
              this.created.push(added);
            }
            selected = multiple ? chosen ? selected.filter(v=>v!==o.value) : [...selected,o.value] : [o.value];
            if (input) {input.value=''; $('[data-clear]',panel).hidden=true;}
            change();
            if (!multiple) closeFloat(true);
            else (input || trigger).focus({preventScroll:true});
          };
          list.append(button);
        });
        $('.mu-select-empty',this).hidden = matches.length > 0;
        if (multiple) $('.mu-select-footer',this).textContent = '已选 '+selected.length+(Number.isFinite(limit)?' / '+limit:'')+' 项';
        if (query) highlight($('button:not(:disabled)',list));
      };
      this.actions.clear=tools.onclick=()=>{if(!p.disabled&&selected.length){selected=[];change();this.emit('clear');trigger.focus({preventScroll:true});}};
      if (input) {
        input.setAttribute('role','combobox');
        input.setAttribute('aria-expanded','true');
        input.setAttribute('aria-controls',id);
        bindClear($('.mu-search',panel),filter);
      }
      const open = floating(this,trigger,panel,{
        anchor:trigger.parentElement,match:true,
        onOpen:()=>{
          if (input) {input.value=''; $('[data-clear]',panel).hidden=true; input.focus({preventScroll:true});}
          filter();
          list.scrollTop=0;
        }
      });
      this.onkeydown=e=>{
        if (e.target!==trigger && e.target!==input && !list.contains(e.target)) return;
        if (!this.classList.contains('open')) {
          if (e.key==='ArrowDown'||e.key==='ArrowUp') {e.preventDefault();open();}
          return;
        }
        if (e.key==='Backspace' && multiple && !input?.value && !e.isComposing) {if(selected.length){this.emit('remove-tag',selected.pop());change();}return;}
        const next = keyList(e,list,'button',cursor);
        if (next) {highlight(next); if (!input) next.focus();}
      };
      this.actions.choose=i=>{
        if(p.disabled||p.options||!items[i]||items[i].disabled)return;
        const value=items[i].value;
        if(multiple&&selected.includes(value))selected=selected.filter(v=>v!==value);
        else if(!multiple)selected=[value];
        else if(selected.length<limit)selected.push(value);
        else return;
        change();
      };
      this.actions.setSelection = (values,created=[]) => {
        for(const option of created){
          if(items.some(o=>o.value===option.value)) continue;
          items.push(option);
          this.created.push(option);
        }
        selected=[...new Set([values].flat().map(String))].filter(v=>items.some(o=>o.value===v)).slice(0,multiple ? limit : 1);
        render();
      };
      if(draft.selection)this.actions.setSelection(draft.selection.values,draft.selection.created);
      else render();
  }
  const statusSelect = (value='进行中', attrs='clearable filterable') =>
    `<mu-select status placeholder="选择项目状态" value="${value}" ${attrs}>
  ${states.map(s=>'<mu-option>'+s+'</mu-option>').join('\n  ')}
</mu-select>`;
  Mu.statusSelect = statusSelect;
  define('Select','从列表中选择一项或多项，支持搜索、创建和移除选项。',{
    size:sizes, multiple:['多选',false],'multiple-limit':['多选上限',0,0,99], clearable:['允许清空',false],filterable:['可搜索',false],
    'allow-create':['允许创建',false], disabled:['禁用',false],placeholder:['占位提示','请选择'],
    'filter-method':['过滤方式','includes',['includes','starts-with']], 'value-key':['选项键名','value'],value:['初始值',''],
    avatars:['显示头像',false],status:['状态圆点',false],options:['选项 JSON','']
  },()=>'',(root,p,draft)=>mountSelect.call(root,p,draft),[
    ['分组选择',()=>`<mu-select filterable clearable placeholder="选择岗位">
  <mu-options label="设计组">
    <mu-option value="ux">交互设计</mu-option><mu-option value="ui">视觉设计</mu-option>
  </mu-options>
  <mu-option-group label="开发组">
    <mu-options value="web" label="前端开发"></mu-options><mu-option value="ios">客户端开发</mu-option>
  </mu-option-group>
</mu-select>`],
    ['单选 · 工作状态',()=>statusSelect()],
    ['前缀匹配 · 地区',()=>`<mu-select filterable clearable filter-method="starts-with" placeholder="输入城市首字">
  <mu-option>杭州</mu-option><mu-option>上海</mu-option><mu-option>深圳</mu-option>
  <mu-option>北京</mu-option><mu-option disabled>成都</mu-option>
</mu-select>`]
  ]);

  define('Input','输入文字或网址。前缀和后缀与输入区域共用焦点和圆角。',{
    size:sizes, radius:['圆角',12,0,24], clearable:['允许清空',true], prefix:['显示前缀',true], suffix:['显示后缀',true], disabled:['禁用',false],
    value:['初始值',''],placeholder:['占位提示','请输入内容'],type:['输入类型','text',['text','password','email','url','search']],
    maxlength:['最大长度',64,1,256],readonly:['只读',false],required:['必填',false],'show-password':['密码可见切换',true],'show-word-limit':['显示字数统计',false]
  },p=>`<div class="mu-field mu-input-group" size="${size(p)}" style="border-radius:${p.radius}px">
  <span data-slot="prefix"></span>
  <input class="mu-input" type="${p.type}" maxlength="${p.maxlength}" data-field="domain" aria-label="${esc(p.placeholder)}" placeholder="${esc(p.placeholder)}" value="${esc(p.value)}"${flags(p,'disabled readonly required')}>
  ${p.clearable&&!p.readonly?clear('清空输入'):''}
  ${p.type==='password'&&p['show-password']?action('eye','显示密码',flags(p,'disabled')):''}
  ${p['show-word-limit']?'<small class="mu-word-count"></small>':''}<span data-slot="suffix"></span>
</div>`,(root,p)=>{
    const input=$('input',root),eye=$('[title="显示密码"]',root);
    bindClear($('.mu-field',root));
    const counter=$('.mu-word-count',root);
    if(counter){
      const sync=()=>counter.textContent=input.value.length+' / '+p.maxlength;
      input.addEventListener('input',sync);sync();
    }
    if(eye)eye.onclick=()=>{
      const reveal=input.type==='password';
      input.type=reveal?'text':'password';
      eye.innerHTML=icon(reveal?'eye-off':'eye');
      eye.title=reveal?'隐藏密码':'显示密码';eye.setAttribute('aria-label',eye.title);
    };
    root.actions.clear=()=>{
      if(p.disabled||p.readonly||!input.value)return;
      input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));
      root.emit('clear');root.changed();input.focus();
    };
    const clean=$('[data-clear]',root);
    if(clean)clean.onclick=root.actions.clear;
  },[
    ['搜索框',{type:'search',placeholder:'搜索文件',prefix:false,suffix:false,value:''}],
    ['密码可见性',{type:'password',placeholder:'输入密码',prefix:false,suffix:false,value:'example'}]
  ]);
  define('InputNumber','直接输入数字，或通过步进按钮调整数值。',{
    mode:['按钮位置','上下',['上下','左右']], step:['步长',1,.1,20,.1],disabled:['禁用',false],min:['最小值',0,-100,100],max:['最大值',20,1,200],value:['初始值',3,-100,200],controls:['步进按钮',true],precision:['小数位数',0,0,6],'step-strictly':['严格步长',false],readonly:['只读',false]
  },p=>`<div class="mu-field mu-input-number" data-mode="${p.mode}">
  <input type="number" data-field="count" aria-label="数量" value="${p.value}" min="${Math.min(p.min,p.max)}" max="${Math.max(p.min,p.max)}" step="${p['step-strictly']?p.step:'any'}"${flags(p,'disabled readonly')}>
  ${action(p.mode==='上下'?'chevron-up':'plus','增加','data-step="1"')}
  ${action(p.mode==='上下'?'chevron-down':'minus','减少','data-step="-1"')}
</div>`,(root,p)=>{
    const input=$('input',root);
    const update=()=>{
      const precision=Math.max(p.precision,Number.isInteger(p.step)?0:1);
      const raw=Number(input.value)||0;
      const adjusted=p['step-strictly']?+input.min+Math.round((raw-input.min)/p.step)*p.step:raw;
      const n=Number(Math.max(+input.min,Math.min(+input.max,adjusted)).toFixed(precision));
      input.value=n.toFixed(precision);
      $('[data-step="1"]',root).disabled=p.disabled||p.readonly||n===+input.max;
      $('[data-step="-1"]',root).disabled=p.disabled||p.readonly||n===+input.min;
    };
    input.onchange=update;
    $$('button',root).forEach(b=>b.hidden=!p.controls);
    $$('button',root).forEach(b=>b.onclick=()=>{
      input.value=Number(input.value)+Number(b.dataset.step)*p.step;
      update();
      input.dispatchEvent(new Event('input',{bubbles:true}));
      root.changed();
    });
    update();
  },[['小数与严格步长',{step:.5,precision:2,'step-strictly':true}],['左右加减',{mode:'左右'}],['禁用状态',{disabled:true}]]);
  const areas = {
    浙江省:{杭州市:['西湖区','滨江区','余杭区'],宁波市:['鄞州区','海曙区']},
    江苏省:{南京市:['玄武区','鼓楼区','建邺区'],苏州市:['姑苏区','吴中区','相城区']},
    广东省:{深圳市:['南山区','福田区','罗湖区'],广州市:['天河区','越秀区']},
    四川省:{成都市:['锦江区','武侯区'],绵阳市:['涪城区','游仙区']}
  };
  const regions=Object.entries(areas).map(([label,cities])=>({label,
    children:Object.entries(cities).map(([label,children])=>({label,children}))
  }));
  function leafPaths(nodes,parents=[]){
    return nodes.flatMap(node=>{
      const path=[...parents,node];
      return node.children.length?leafPaths(node.children,path):[path];
    });
  }
  define('Cascader','逐级选择省、市、区，或直接搜索完整路径。',{
    filterable:['可搜索',true], clearable:['允许清空',true], full:['完整路径',true],disabled:['禁用',false],placeholder:['占位提示','请选择省 / 市 / 区'],separator:['分隔符',' / '],value:['初始路径',''],options:['选项 JSON',''],'emit-path':['返回完整路径',true]
  },p=>`<div class="mu-cascader">
  <div class="mu-field">
    <button type="button" class="mu-cascader-trigger" aria-label="选择地区"${flags(p,'disabled')}></button>
    <span class="mu-select-value"></span>${clear('清空地区')}${icon('chevron-down')}
  </div>
  <div class="mu-cascader-panel" hidden>${p.filterable ? search(p.options?'搜索选项':'搜索省、市或区县'):''}
    <div class="mu-cascader-columns"></div>
  </div>
</div>`,(root,p,draft)=>{
    const casc=$('.mu-cascader',root), panel=$('.mu-cascader-panel',casc), columns=$('.mu-cascader-columns',panel);
    const trigger=$('button',casc), value=$('.mu-select-value',casc), clearButton=$('[data-clear]',casc), input=$('input',casc);
    const options=optionsFrom(p.options||JSON.stringify(regions)),paths=leafPaths(options);
    const keys=path=>path.map(o=>o.value);
    const labels=path=>path.map(o=>o.label);
    let path=[], selected=[];
    function commit(next) {
      selected=next;
      draft.path=keys(next);
      casc.value=p['emit-path']?[...draft.path]:draft.path.at(-1)||'';
      value.textContent=next.length ? p.full ? labels(next).join(p.separator) : next.at(-1).label : p.placeholder;
      trigger.setAttribute('aria-label',value.textContent);
      value.classList.toggle('is-empty',!next.length);
      clearButton.hidden=!next.length||!p.clearable||p.disabled;
      if(!root.rendering)casc.dispatchEvent(new Event('change',{bubbles:true}));
    }
    function choose(next) { commit(next);closeFloat(true); }
    function item(label, active, click, arrow, disabled=false) {
      const button=document.createElement('button');
      button.type='button';
      button.className='mu-cascader-item';
      button.setAttribute('aria-pressed',String(active));
      button.disabled=disabled;
      button.innerHTML=esc(label)+(arrow?icon('chevron-right',16):active?icon('check',16):'');
      button.onclick=click;
      return button;
    }
    function draw(focusLevel) {
      columns.replaceChildren();
      const term=input?.value.trim() || '';
      columns.classList.toggle('is-search',!!term);
      if (term) {
        paths.filter(a=>labels(a).join('').toLowerCase().includes(term.replaceAll(/[\s/]/g,'').toLowerCase())).forEach(a=>{
          columns.append(item(labels(a).join(p.separator),keys(a).join()===keys(selected).join(),()=>choose(a),false,a.some(o=>o.disabled)));
        });
        if (!columns.children.length) columns.innerHTML='<p class="mu-select-empty">没有匹配的选项</p>';
      } else {
        const levels=[options,...path.map(node=>node.children).filter(items=>items.length)];
        levels.forEach((names,level)=>{
          const col=document.createElement('div');
          col.className='mu-cascader-column';
          names.forEach(node=>col.append(item(node.label,path[level]===node,()=>{
            path=[...path.slice(0,level),node];
            if (!node.children.length) choose(path);
            else {draw(level+1);root.emit('expand-change',keys(path));}
          },!!node.children.length,node.disabled)));
          columns.append(col);
        });
      }
      position();
      if (focusLevel!=null) {
        const col=columns.children[focusLevel];
        if (col) ($('[aria-pressed="true"]',col)||$('button:enabled',col))?.focus();
      }
    }
    root.actions.clear=clearButton.onclick=()=>{if(p.disabled)return;commit([]);closeFloat(false,root);trigger.focus();root.emit('clear');};
    if (input) bindClear($('.mu-search',casc),()=>draw());
    const open=floating(casc,trigger,panel,{anchor:$('.mu-field',casc),onOpen:()=>{
      path=[...selected];
      if(input){input.value='';$('[data-clear]',panel).hidden=true;input.focus({preventScroll:true});}
      draw(input?null:0);
    }});
    casc.onkeydown=e=>{
      if (e.key==='ArrowDown' && !casc.classList.contains('open')) {e.preventDefault();open();return;}
      if (!casc.classList.contains('open') || e.isComposing) return;
      const col=e.target.closest('.mu-cascader-column');
      if (e.key==='ArrowLeft' && col?.previousElementSibling) {
        $('[aria-pressed="true"]',col.previousElementSibling)?.focus();
      } else if (e.key==='ArrowRight' && col) e.target.click();
      else keyList(e,col||$('.mu-cascader-column',columns)||columns,'button')?.focus();
    };
    const initial=draft.path?.join()??p.value;
    commit(paths.find(a=>keys(a).join()===initial||(!p['emit-path']&&a.at(-1).value===initial))||[]);
  });
})();
