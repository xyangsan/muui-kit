(() => {
  const {$,$$,esc,icon,clear,action,define,bindClear,toggle,flags,search,toast,modal,floating,closeFloat,copy} = Mu;
  for (const multi of [false,true]) {
    const type=multi?'checkbox':'radio';
    let seq=0;
    define(multi?'Checkbox':'Radio',multi?'多选支持全选、取消和部分选中状态。':'同组中选择一个选项，可使用方向键切换。',{
      column:['纵向排列',false], disabled:['禁用',false],options:['选项列表',multi?'设计稿,资源文件,交付说明':'仅自己,团队成员,所有人'],value:['初始选项',multi?'资源文件':'团队成员'],
      button:['按钮组',false],...(multi?{'select-all':['全选开关',false],label:['单项文字',''],checked:['单项选中',false]}:{})
    },(p,parts,root)=>{
      if(multi&&(root.closest('mu-checkbox-group')||p.label||root.nodes.length)){
        const title=p.label||root.nodes.map(n=>n.textContent).join('').trim()||p.value;
        return `<label class="mu-choice"><input class="mu-checkbox" type="checkbox" data-field="single" value="${esc(root.getAttribute('value')??title)}" ${flags(p,'disabled checked')}>${esc(title)}</label>`;
      }
      const name=type+ ++seq;
      const options=p.options.split(',').map(s=>s.trim()).filter(Boolean);
      return `<div class="${p.column?'mu-choice-list':'mu-row'} ${p.button?'mu-check-buttons':''}">
  ${multi&&p['select-all']?'<label class="mu-choice"><input type="checkbox" data-all '+flags(p,'disabled')+'>全选</label>':''}
  ${options.map((label,i)=>`<label class="mu-choice"><input type="${type}" class="mu-${type}" data-field="choice-${i}" name="${name}" value="${esc(label)}"${p.value.split(',').includes(label)?' checked':''}${flags(p,'disabled')}>${esc(label)}</label>`).join('\n  ')}
</div>`;
    },(root,p)=>{
      if(!multi||!p['select-all']||!$('[data-all]',root))return;
      const [all,...options]=$$('input',root);
      const sync=()=>{
        all.checked=options.length>0&&options.every(o=>o.checked);
        all.indeterminate=!all.checked&&options.some(o=>o.checked);
      };
      all.onchange=()=>options.forEach(o=>{o.checked=all.checked;root.draft[o.dataset.field]=o.checked;});
      options.forEach(o=>o.onchange=sync);
      sync();
    },multi?[
      ['多选分组',()=>`<mu-checkbox-group value="read,write" min="1" max="2">
  <mu-checkbox value="read">读取</mu-checkbox><mu-checkbox value="write">编辑</mu-checkbox><mu-checkbox value="share">共享</mu-checkbox>
</mu-checkbox-group>`],
      ['按钮组',()=>`<mu-checkbox-group value="desktop" button>
  <mu-checkbox-button value="desktop">桌面端</mu-checkbox-button>
  <mu-checkbox-button value="mobile">移动端</mu-checkbox-button>
  <mu-checkbox-button value="web">网页端</mu-checkbox-button>
</mu-checkbox-group>`],
      ['全选与部分选中',{'select-all':true,column:true,options:'读取,编辑,共享',value:'读取'}],['禁用状态',{disabled:true}]]:[['纵向选项',{column:true}],['禁用状态',{disabled:true}]]);
  }
  define('Switch','打开或关闭一项设置，状态即时生效。',{on:['默认开启',true],disabled:['禁用',false],label:['开关文字','接收更新提醒'],reverse:['标签在右',false],'active-icon':['开启图标',''],'inactive-icon':['关闭图标',''],loading:['加载中',false]},
    p=>{
      const normal=toggle(esc(p.label),p.on,'data-field="switch" '+flags({disabled:p.loading||p.disabled},'disabled')).replace('mu-switch-row','mu-switch-row'+(p.reverse?' reverse':''));
      if(p.loading)p={...p,'active-icon':'loader','inactive-icon':'loader'};
      if(!p['active-icon']&&!p['inactive-icon'])return normal;
      return normal.replace('<input','<i class="mu-switch-icons"><input').replace('</label>',`<b>${Mu.childIcon(p['active-icon'],13)}</b><b>${Mu.childIcon(p['inactive-icon'],13)}</b></i></label>`);
    },null,[['图标开关',{'active-icon':'sun','inactive-icon':'moon',label:'浅色模式'}],['默认关闭',{on:false}],['禁用状态',{disabled:true}]]);
  define('Slider','拖动滑块或使用键盘方向键精确调节数值。',{
    step:['步长',5,1,10], disabled:['禁用',false],value:['初始值',60,0,100],label:['标签','透明度'],unit:['单位','%']
  },p=>`<label class="mu-slider"><span>${esc(p.label)}</span>
  <input type="range" data-field="slider" min="0" max="100" value="${p.value}" step="${p.step}"${flags(p,'disabled')}><output></output>
</label>`,(root,p)=>{
    const input=$('input',root),sync=()=>{$('output',root).textContent=input.value+p.unit;input.style.setProperty('--filled',input.value+'%');};
    input.oninput=sync;sync();
  },[['精细调整',{step:1}],['禁用状态',{disabled:true}]]);
  define('Rate','悬停预览等级，点击或使用方向键评分。',{
    max:['星级数量',5,3,8], text:['显示分数',true], disabled:['禁用',false],value:['初始分数',4,0,8],clearable:['重复点击清空',true]
  },p=>`<div class="mu-rate" role="radiogroup" aria-label="评分">
  ${Array.from({length:p.max},(_,i)=>`<button type="button" data-index="${i+1}" role="radio" aria-label="${i+1} 分"${flags(p,'disabled')}>${icon('star',26)}</button>`).join('\n  ')}
  ${p.text?'<output></output>':''}
</div>`,(root,p,draft)=>{
    let score=Math.min(draft.rating ?? p.value,p.max);
    const stars=$$('button',root);
    function draw(n=score){
      root.model=score;
      stars.forEach((b,i)=>{b.classList.toggle('active',i<n);b.setAttribute('aria-checked',String(i+1===score));b.tabIndex=i+1===(score||1)?0:-1;});
      if(p.text) $('output',root).textContent=n+' / '+p.max;
    }
    stars.forEach((b,i)=>{
      b.onmouseenter=()=>{if(!p.disabled)draw(i+1);};
      b.onmouseleave=()=>draw();
      b.onclick=()=>{draft.rating=score=p.clearable&&score===i+1?0:i+1;draw();root.changed();};
      b.onkeydown=e=>{
        if (!/^Arrow/.test(e.key)) return;
        e.preventDefault();
        const next=stars[(i+(/Left|Down/.test(e.key)?-1:1)+stars.length)%stars.length];
        next.click();next.focus();
      };
    });
    draw();
  });
  define('Form','使用表单项组合输入框、选择器和开关。提交时校验必填项，重置时恢复初始值。',{
    vertical:['标签置顶',false],required:['名称必填',false],value:['初始名称',''],maxlength:['名称长度',32,2,64],submit:['提交文字','保存设置'],rules:['校验规则 JSON',''],'show-message':['显示错误信息',true],'scroll-to-error':['定位首个错误',true]
  },p=>`<form class="mu-form ${p.vertical?'vertical':''}" novalidate>
    <footer><button class="mu-btn primary" type="submit">${esc(p.submit)}</button><button class="mu-btn" type="reset">重置</button></footer>
    <output></output>
  </form>`,(root,p,draft)=>{
    const form=$('form',root),footer=$('footer',form),output=$('output',form);
    let rules={};
    try{rules=JSON.parse(p.rules||'{}');if(!rules||Array.isArray(rules)||typeof rules!=='object')throw Error();}
    catch{rules=null;output.textContent='校验规则需要 JSON 对象';}
    const fields=root.parts.map(({node,label,prop,required,message,min,max,type,trigger})=>{
      const row=document.createElement('div');
      const control=$(':scope > :not([slot]),:scope > [slot=default]',node);
      const project=prop==='name'&&control?.localName==='mu-input';
      required||=project&&p.required;
      const checks=[{required,min,max,type,message},...[rules?.[prop]].flat().filter(r=>r&&typeof r==='object')];
      required=checks.some(r=>r.required);
      const error=document.createElement('small');
      error.className='mu-validation';error.setAttribute('role','alert');
      row.innerHTML='<span></span>';
      row.firstChild.append(Mu.childLabel(node,'label',label||prop),required?' *':'');
      row.append(node,error);
      form.insertBefore(row,footer);
      if(project){
        const config={};
        if(root.hasAttribute('value')||draft.name)config.value=p.value;
        if(!control.hasAttribute('maxlength')||root.hasAttribute('maxlength'))config.maxlength=p.maxlength;
        if(Object.keys(config).length)control.configure(config);
        draft.name=p.value;
      }
      const input=$('input,textarea,select,button',node);
      if(input&&!input.hasAttribute('aria-label'))input.setAttribute('aria-label',label||prop);
      const read=()=>control?.matches('input[type=checkbox]')?control.checked:control?.value;
      const clear=()=>{
        input?.setCustomValidity('');input?.removeAttribute('aria-invalid');
        row.removeAttribute('data-invalid');error.textContent='';
      };
      const field={prop,control,read,clear,row,validate(){
        clear();
        if(control?.disabled)return true;
        const value=read(),text=String(value??'').trim();
        const reject=msg=>{
          row.dataset.invalid='true';
          if(p['show-message'])error.textContent=msg;
          input?.setAttribute('aria-invalid','true');input?.setCustomValidity(msg);
          return false;
        };
        for(const rule of checks){
          if(!text||value===false){
            if(rule.required)return reject(rule.message||'请填写'+(label||prop));
            continue;
          }
          const valid={email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text),phone:/^\+?[\d -]{7,20}$/.test(text),
            number:Number.isFinite(Number(text)),url:/^https?:\/\/[^\s/]+/i.test(text)};
          if(valid[rule.type]===false)return reject(rule.message||(label||prop)+'格式不正确');
          const length=Array.isArray(value)?value.length:[...text].length;
          if(rule.min&&length<rule.min)return reject(rule.message||'长度不能少于 '+rule.min);
          if(rule.max&&length>rule.max)return reject(rule.message||'长度不能超过 '+rule.max);
        }
        if(input?.validity&&!input.validity.valid)return reject(input.validationMessage);
        return true;
      }};
      const fire=event=>{if(event===trigger||checks.some(r=>r.trigger===event))validate(field);};
      node.oninput=()=>{clear();fire('change');};
      node.onchange=()=>{clear();fire('change');};
      node.onfocusout=e=>{if(!node.contains(e.relatedTarget))fire('blur');};
      return field;
    });
    root.readModel=()=>Object.fromEntries(fields.filter(f=>f.prop).map(f=>[f.prop,f.read()]));
    const validate=f=>{
      const valid=f.validate();
      root.emit('validate',{prop:f.prop,valid});
      return valid;
    };
    root.actions.validateField=prop=>{
      const keys=[prop].flat();
      return !!rules&&keys.map(key=>{
        const field=fields.find(f=>f.prop===key);
        return !!field&&validate(field);
      }).every(Boolean);
    };
    root.actions.clearValidate=prop=>fields.forEach(f=>{if(prop==null||[prop].flat().includes(f.prop))f.clear();});
    root.actions.scrollToField=prop=>fields.find(f=>f.prop===prop)?.row.scrollIntoView({block:'center'});
    root.actions.validate=()=>{
      if(!rules){output.textContent='校验规则需要 JSON 对象';return false;}
      output.textContent='';
      const valid=fields.map(validate).every(Boolean)&&form.checkValidity();
      if(!valid&&p['scroll-to-error'])$('[data-invalid]',form)?.scrollIntoView({block:'center'});
      return valid;
    };
    root.actions.submit=()=>form.requestSubmit();
    form.onsubmit=e=>{
      e.preventDefault();
      if(!root.actions.validate()){root.emit('invalid',fields.filter(f=>f.row.dataset.invalid).map(f=>f.prop));return;}
      const data=root.value;
      output.textContent=Object.values(data).map(v=>typeof v==='boolean'?v?'已开启':'已关闭':String(v||'未填写')).join(' · ');
      root.emit('save',data);
    };
    root.actions.resetFields=()=>{
      for(const {control,clear} of fields){
        clear();
        if(typeof control?.reset==='function')control.reset();
        else if(control?.matches('input[type=checkbox]'))control.checked=control.defaultChecked;
        else if(control?.matches('select'))[...control.options].forEach(o=>o.selected=o.defaultSelected);
        else if(control&&'defaultValue' in control)control.value=control.defaultValue;
      }
      output.textContent='';root.changed();
    };
    form.onreset=e=>{e.preventDefault();root.actions.resetFields();};
  },[['必填与格式校验',()=>`<mu-form submit="提交">
  <mu-form-item prop="email" label="联系邮箱" required type="email" trigger="blur">
    <mu-input placeholder="name@example.com"></mu-input>
  </mu-form-item>
  <mu-form-item prop="name" label="姓名" min="2" max="12" required trigger="change">
    <mu-input placeholder="输入 2 至 12 个字"></mu-input>
  </mu-form-item>
</mu-form>`]]);

  const permissions=['读取项目文件','写入工作区','使用终端','预览网页','导出项目','邀请协作者','管理版本'];
  define('Transfer','搜索权限后批量移动，支持筛选结果全选和双向移回。',{
    search:['显示搜索框',true],count:['显示数量',true],options:['权限列表',permissions.join(',')],value:['已选索引','0,3'],source:['左侧标题','可选权限'],target:['右侧标题','已选权限']
  },p=>{
    const side=(id,label)=>`<section class="mu-transfer-panel" data-side="${id}">
  <header><label class="mu-choice"><input type="checkbox">${label}</label><small ${p.count?'':'hidden'}></small></header>
  ${p.search?search('搜索'+label):''}
  <div class="mu-transfer-list"></div></section>`;
    return `<div class="mu-transfer">${side('source',esc(p.source))}
  <div class="mu-transfer-actions">${action('arrow-right','添加所选权限')}${action('arrow-left','移回所选权限')}</div>
  ${side('target',esc(p.target))}</div>`;
  },(root,p,draft)=>{
    const options=p.options.split(',').map(s=>s.trim()).filter(Boolean);
    const selected=draft.selected ??= new Set(p.value.split(',').filter(x=>x.trim()&&options[+x]).map(Number));
    root.model=[...selected];
    const panels=$$('.mu-transfer-panel',root), buttons=$$('.mu-transfer-actions button',root);
    panels.forEach((panel,i)=>{
      const searchBox=$('.mu-search',panel);
      if(searchBox) bindClear(searchBox,()=>render(i));
      $('header input',panel).onchange=e=>{
        $$('.mu-transfer-list input',panel).forEach(o=>o.checked=e.target.checked); count(i);
      };
      $('.mu-transfer-list',panel).onchange=()=>count(i);
      buttons[i].onclick=()=>{
        $$('.mu-transfer-list input:checked',panel).forEach(o=>i?selected.delete(+o.value):selected.add(+o.value));
        root.model=[...selected];render(0);render(1);root.changed();
      };
    });
    function count(i){
      const panel=panels[i], all=$('header input',panel), inputs=$$('.mu-transfer-list input',panel);
      const n=inputs.filter(x=>x.checked).length;
      all.disabled=!inputs.length;
      all.checked=n>0&&n===inputs.length;
      all.indeterminate=n>0&&!all.checked;
      buttons[i].disabled=!n;
      $('small',panel).textContent=n+' / '+inputs.length;
    }
    function render(i) {
      const panel=panels[i], q=$('input[type=search]',panel)?.value.trim()||'';
      const labels=options.map((name,idx)=>selected.has(idx)===!!i&&name.includes(q)?
        `<label class="mu-choice"><input type="checkbox" value="${idx}">${esc(name)}</label>`:'');
      $('.mu-transfer-list',panel).innerHTML=labels.join('')||'<div class="mu-select-empty">暂无符合项</div>';
      count(i);
    }
    render(0);render(1);
  });

  define('Upload','点击或拖入本地文件，切换列表和缩略图，点击图片查看大图。文件只在本机预览。',{
    view:['预览形式','列表',['列表','缩略图']], accept:['类型','图片与 PDF',['图片','图片与 PDF']],limit:['数量上限',4,1,8],mb:['单个 MB',5,1,20],multi:['多选',true],drag:['允许拖放',true],paste:['允许粘贴',true],disabled:['禁用上传',false],tip:['显示限制',true]
  },p=>`<div class="mu-upload">
  <label class="mu-upload-drop" tabindex="0">
    <input type="file" aria-label="选择本地文件" accept="image/*${p.accept==='图片'?'':',.pdf'}"${p.multi?' multiple':''}>
    ${icon('upload',26)}<strong>点击选择${p.drag?'、拖放':''}${p.paste?'或粘贴':''}文件</strong>
    <span ${p.tip?'':'hidden'}>${p.accept} · 最多 ${p.limit} 个 · 每个不超过 ${p.mb} MB</span>
  </label>
  <div class="mu-upload-head"><span></span>${Mu.segment(['列表','缩略图'],p.view,'显示方式')}</div>
  <div class="mu-upload-list"></div>
  <dialog class="mu-image-dialog"><img alt="">${action('x','关闭大图','data-dismiss')}</dialog>
</div>`,(root,p,draft)=>{
    const input=$('input',root),drop=$('.mu-upload-drop',root),list=$('.mu-upload-list',root),dialog=$('dialog',root);
    const files=draft.files ??= [];
    let view=p.view;
    input.disabled=p.disabled;
    drop.setAttribute('aria-disabled',String(p.disabled));
    const urls=new Map();
    function render(){
      root.model=[...files];
      list.classList.toggle('tiles',view==='缩略图');
      $$('.mu-upload-head button',root).forEach(b=>b.setAttribute('aria-pressed',String(view===b.dataset.choice)));
      const hint=$('.mu-upload-head>span',root);
      const invalid=files.length>p.limit||files.some(f=>f.size>p.mb*1048576 || (p.accept==='图片'&&!f.type.startsWith('image/')));
      hint.textContent=invalid?'已有文件超出当前限制':'已选择 '+files.length+' / '+p.limit;
      hint.style.color=invalid?'var(--orange)':'';
      list.replaceChildren();
      files.forEach((file,i)=>{
        const row=document.createElement('div'), image=file.type.startsWith('image/');
        row.className='mu-upload-file';
        const size=(file.size>1048576?(file.size/1048576).toFixed(2)+' MB':(file.size/1024).toFixed(1)+' KB');
        if (image&&!urls.has(file)) urls.set(file,URL.createObjectURL(file));
        const picture=image?`<button type="button" aria-label="查看大图"><img alt="" src="${urls.get(file)}"></button>`:icon('file-text',32);
        row.innerHTML=picture+`<div><span>${esc(file.name)}</span><small>${size}</small></div>`+action('x-circle','移除文件','data-remove');
        $('[data-remove]',row).disabled=p.disabled;
        if(image) $('button',row).onclick=e=>{
          const img=$('img',dialog);img.src=urls.get(file);img.alt=file.name;
          modal(dialog,e.currentTarget);
        };
        $('[data-remove]',row).onclick=()=>{
          if(image){URL.revokeObjectURL(urls.get(file));urls.delete(file);}
          files.splice(i,1);render();root.emit('remove',file);root.changed();
        };
        list.append(row);
      });
    }
    function add(incoming) {
      if(p.disabled)return;
      const prev=files.length;
      let message='';
      for (const file of incoming) {
        if (files.length>=p.limit) {message='已达到文件数量上限';break;}
        if (!file.type.startsWith('image/')&&!(p.accept!=='图片'&&/\.pdf$/i.test(file.name))) {message='文件类型不符';continue;}
        if (file.size>p.mb*1048576) {message='文件超过 '+p.mb+' MB';continue;}
        if (files.some(f=>f.name===file.name&&f.size===file.size)) {message='文件已在列表中';continue;}
        files.push(file);
        if (!p.multi) break;
      }
      input.value='';render();
      if(files.length!==prev)root.changed();
      if(message){toast(message,'warning');root.emit('error',message);}
    }
    root.actions.clear=()=>{files.length=0;urls.forEach(url=>URL.revokeObjectURL(url));urls.clear();render();root.changed();};
    input.onchange=e=>{e.stopPropagation();add(input.files);};
    root.actions.selectFiles=()=>input.click();
    const paste=e=>{
      if(p.disabled||!p.paste||!e.clipboardData?.files.length||e.defaultPrevented)return;
      if(!root.contains(e.target)){
        if(e.target.closest?.('input,textarea,[contenteditable],dialog,mu-upload'))return;
        if($$('mu-upload').length!==1||!drop.getClientRects().length)return;
      }
      e.preventDefault();
      const files=[...e.clipboardData.files];add(files);root.emit('paste',files);
    };
    drop.onkeydown=e=>{if(e.target===drop&&['Enter',' '].includes(e.key)){e.preventDefault();input.click();}};
    if(p.paste)document.addEventListener('paste',paste);
    drop.ondragover=e=>{e.preventDefault();if(p.drag&&!p.disabled)drop.classList.add('dragover');};
    drop.ondragleave=()=>drop.classList.remove('dragover');
    drop.ondrop=e=>{e.preventDefault();drop.classList.remove('dragover');if(p.drag)add(e.dataTransfer.files);};
    $$('.mu-upload-head button',root).forEach(b=>b.onclick=()=>{
      view=b.dataset.choice;
      root.dispatchEvent(new CustomEvent('mu-setting',{bubbles:true,detail:{key:'view',value:view}}));
      render();
    });
    render();
    return ()=>{document.removeEventListener('paste',paste);urls.forEach(url=>URL.revokeObjectURL(url));};
  });

  // Same HSV plane and three sliders as the desktop appearance settings.
  function fromHex(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
    const v=Math.max(r,g,b), d=v-Math.min(r,g,b);
    const h=d===0?0:v===r?(g-b)/d:v===g?2+(b-r)/d:4+(r-g)/d;
    return [(h*60+360)%360,v===0?0:d/v*100,v*100];
  }
  function toHex([h,s,v]){
    return '#'+[5,3,1].map(n=>{
      const k=(n+h/60)%6;
      return Math.round(255*v/100*(1-s/100*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0');
    }).join('').toUpperCase();
  }
  const swatches=['#3A83F7','#8974FF','#637F82','#129568','#C2672D','#A7656A'];
  define('ColorPicker','选择预设颜色，或打开取色器调整色相、饱和度和明度。',{
    presets:['显示预设',true],hex:['显示色值',true],value:['初始色值','#3A83F7'],colors:['预设色列表',swatches.join(',')],disabled:['禁用选择',false]
  },p=>`<div class="mu-color-picker">
  ${p.presets?`<div class="mu-swatches">${p.colors.split(',').filter(s=>/^#[0-9a-f]{6}$/i.test(s)).map(s=>s.toUpperCase()).map(s=>`<button data-swatch="${s}" style="--swatch:${s}" aria-label="${s}">${icon('check')}</button>`).join('')}</div>`:''}
  <div class="mu-row"><button class="mu-btn mu-picker-open" aria-label="打开取色器"><i></i><code></code>${icon('chevron-down',16)}</button>${action('copy','复制色值')}</div>
  <div class="mu-color-panel" hidden>
    <header><span>自定义颜色</span>${action('x','关闭取色器')}</header>
    <div class="mu-plane"><i></i></div>
    ${['色相','饱和度','明度'].map((v,i)=>`<label>${v}<input type="range" min="0" max="${i?100:360}" step="1"></label>`).join('')}
    <footer><div class="mu-field"><i></i><input maxlength="7" aria-label="HEX"></div>
      <button type="button" class="mu-btn small primary">应用</button></footer>
  </div>
</div>`,(root,p,draft)=>{
    const picker=$('.mu-color-picker',root), trigger=$('.mu-picker-open',root), panel=$('.mu-color-panel',root);
    if(p.disabled)$$('button',picker).forEach(b=>b.disabled=true);
    const plane=$('.mu-plane',panel), ranges=$$('input[type=range]',panel), hex=$('footer input',panel), apply=$('footer button',panel);
    let value=draft.color||(/^#[0-9a-f]{6}$/i.test(p.value)?p.value.toUpperCase():swatches[0]), hsv;
    function set(s) {
      root.model=draft.color=value=s;
      if(!root.rendering)root.changed();
      trigger.style.setProperty('--swatch',s);
      $('code',trigger).textContent=p.hex?s:'自定义';
      $$('[data-swatch]',root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.swatch===s)));
    }
    function sync(){
      const [h,s,v]=hsv;
      panel.style.setProperty('--hue','hsl('+h+' 100% 50%)');
      panel.style.setProperty('--swatch',toHex(hsv));
      panel.style.setProperty('--full',toHex([h,s,100]));
      $('i',plane).style.cssText='left:'+s+'%;top:'+(100-v)+'%';
      ranges.forEach((el,i)=>el.value=hsv[i]);
      hex.value=toHex(hsv);apply.disabled=false;hex.removeAttribute('aria-invalid');
    }
    floating(picker,trigger,panel,{onOpen:()=>{hsv=fromHex(value);sync();}});
    $$('[data-swatch]',root).forEach(b=>b.onclick=()=>{set(b.dataset.swatch);closeFloat();});
    $('.mu-row .mu-icon-btn',root).onclick=()=>copy(value,'已复制色值');
    $('header button',panel).onclick=()=>closeFloat(true);
    function pick(e){
      const r=plane.getBoundingClientRect();
      const percent=n=>Math.max(0,Math.min(100,n*100));
      hsv=[hsv[0],percent((e.clientX-r.left)/r.width),percent((r.bottom-e.clientY)/r.height)];
      sync();
    }
    plane.onpointerdown=e=>{plane.setPointerCapture(e.pointerId);pick(e);};
    plane.onpointermove=e=>{if(plane.hasPointerCapture(e.pointerId))pick(e);};
    ranges.forEach((el,i)=>el.oninput=()=>{hsv[i]=+el.value;sync();});
    hex.oninput=()=>{
      if(/^#?[a-f\d]{6}$/i.test(hex.value)) {hsv=fromHex('#'+hex.value.slice(-6));sync();}
      else {apply.disabled=true;hex.setAttribute('aria-invalid','true');}
    };
    hex.onkeydown=e=>{if(e.key==='Enter')apply.click();};
    apply.onclick=()=>{set(toHex(hsv));closeFloat(true);};
    set(value);
  });
})();
