// The playground edits inert markup. Only a small set of presentational nodes
// and known Mu controls may be instantiated by the live preview.
(() => {
  const {$,$$,esc}=Mu;
  function parse(markup){
    const template=document.createElement('template');
    template.innerHTML=markup;
    return template;
  }
  const allowed=new Set('span div p b strong i em small code kbd br mark u s input button mu-icon mu-input mu-input-number mu-select mu-option mu-switch mu-button mu-tag mu-rate mu-checkbox mu-radio'.split(' '));
  const registered=new Map();
  for(const demo of Mu.demos.values()){
    for(const spec of demo.childSpecs||[])registered.set(spec.tag,spec.fields);
    registered.set(demo.tag,demo.fields);
  }
  const attrs=new Set('title aria-label disabled checked readonly required placeholder type value maxlength'.split(' '));
  function safeMarkup(text,extra=[]){
    const template=parse(text);
    for(const el of $$('*',template.content)){
      if(!allowed.has(el.localName)&&!extra.includes(el.localName))throw Error('不支持 <'+el.localName+'>');
      const fields=registered.get(el.localName)||[];
      for(const attr of el.getAttributeNames()){
        if(attrs.has(attr)||attr==='data-id'||el.localName.startsWith('mu-')&&fields.some(f=>f.attr===attr))continue;
        throw Error('不支持属性 '+attr);
      }
      if(el.matches('input')&&!['text','checkbox','number'].includes(el.type))throw Error('仅支持文字、数字和勾选框');
      if(el.matches('button')&&!el.hasAttribute('type'))el.type='button';
    }
    return template.innerHTML;
  }
  const childEl=html=>parse(html).content.firstElementChild;
  const assigned=(node,key)=>[...node.childNodes].filter(n=>(n.slot||'default')===key);
  function childContent(node,key){
    return assigned(node,key).map(n=>{
      if(n.nodeType===3)return esc(n.textContent);
      if(n.nodeType!==1)return '';
      return n.localName==='template'||key!=='default'?n.innerHTML:n.outerHTML;
    }).join('').trim();
  }
  function writeContent(el,key,html){
    assigned(el,key).forEach(n=>n.remove());
    if(!html)return;
    const tag=el.localName==='mu-table-column'?'template':key==='default'?'':'span';
    const wrapper=tag?`<${tag}${key==='default'?'':' slot="'+key+'"'}>${html}</${tag}>`:html;
    el.append(parse(wrapper).content);
  }
  const title=el=>el.getAttribute('label')||el.getAttribute('title')||el.getAttribute('prop')||el.textContent.trim()||el.localName;
  const panels=[['props','属性','sliders'],['slots','插槽','code'],['children','子组件','layers']];
  function markup(d){
    return `<aside class="mu-settings">
      <div class="mu-edit-tabs"></div>
      <div class="mu-options" data-panel="props"></div>
      <div class="mu-slot-editor" data-panel="slots" hidden></div>
      ${d.child?'<div class="mu-child-editor" data-panel="children" hidden></div>':''}
    </aside>`;
  }
  function bind(d,live,props,children,slots,update){
    const settings=$('.mu-settings'),parent=$('.mu-slot-editor',settings),child=$('.mu-child-editor',settings);
    const instance=()=>live.firstElementChild;
    const controls=MuVue.editorFields();
    controls.buttons($('.mu-edit-tabs',settings),panels.slice(0,d.child?3:2).map(([id,name,glyph])=>
      [name,{'data-editor':id,'aria-pressed':id==='props'},glyph]));
    const tool=(name,label,attrs)=>['',{class:'mu-icon-btn',title:label,'aria-label':label,...attrs},name];
    let selected=0,sequence=children?.length,mode='props',childMode='props',currentSlot,childSlot='default';
    let spec=d.child;
    const choices=d.childSpecs?.filter(s=>!s.nestedOnly)||[];
    let addType=spec?.tag;
    const typeAt=i=>choices.find(s=>s.tag===childEl(children[i]).localName)||d.child;
    const note=$('.mu-slot-preview');
    const defaults=Mu.slotDefaults[d.id]||{};
    const original=spec?.samples.slice();
    function activate(){
      if(mode!=='children')return;
      const el=instance();
      if(['tabs','navmenu'].includes(d.id)){
        const node=el.nodes.filter(n=>!n.slot)[selected];
        el.activate(el.parts.findIndex(item=>item.node===node||item.groups.some(g=>g.node===node)));
      }
      if(d.id==='carousel')el.goTo(selected);
      if(d.id==='collapse'&&!el.querySelectorAll('.mu-collapse>details')[selected]?.open)el.toggle(selected);
    }
    function preview(){
      note.hidden=true;
      note.replaceChildren();
      let html;
      if(mode==='slots'){
        const selector=d.slots[currentSlot]?.[1],target=selector&&$(selector,instance());
        if(target?.getClientRects().length)return;
        if((d.id==='tree'&&currentSlot==='item')||(d.id==='tabs'&&currentSlot==='header'))return;
        html=slots[currentSlot];
      }else if(mode==='children'&&['select','dropdown'].includes(d.id)){
        const el=childEl(children[selected]);
        html=spec.group?esc(el.textContent):childContent(el,'default')||esc(title(el));
      }
      if(!html)return;
      note.innerHTML=`<small>${mode==='children'?spec.name:currentSlot} 预览</small><div inert>${html}</div>`;
      note.hidden=false;
    }
    function apply(isChild=false){
      if(isChild){
        if(d.id==='select')props.options='';
        if(['timeline','dropdown'].includes(d.id))props.items='';
        if(['tabs','navmenu','collapse'].includes(d.id))props.labels='';
        if(d.id==='breadcrumb')props.label='';
        if('active' in props){
          const max=children.length-(d.id==='steps'?0:1);
          props.active=Math.min(max,props.active);
          $('.mu-options',settings).activeMax=max;
        }
      }
      update();
      activate();preview();
    }
    function slotEditor(box,isChild=false){
      const definitions=isChild?spec.slots:d.slots;
      const keys=Object.keys(definitions);
      let key=isChild?childSlot:currentSlot;
      if(!keys.includes(key))key=keys[0];
      if(isChild)childSlot=key;else currentSlot=key;
      const collection=!isChild&&spec&&key==='default';
      const desc=isChild?definitions[key]:definitions[key][0];
      controls.clear(box);
      box.innerHTML=`<div class="mu-slot-keys"></div>
        <p>${esc(desc)}</p>${collection?'<div data-slot-link></div>':
        `<div data-slot-field></div>
        <div role="status" class="mu-slot-warning" hidden></div>
        <div class="mu-slot-actions"></div>
        <small>可用 span、strong、mu-icon 等标签，输入时实时预览。</small>`}`;
      controls.buttons($('.mu-slot-keys',box),keys.map(k=>[k,{'data-slot-key':k,'aria-pressed':k===key}]));
      if(collection)controls.buttons($('[data-slot-link]',box),[['编辑 '+children.length+' 个子项',{'data-child-slots':''},'layers']]);
      else controls.buttons($('.mu-slot-actions',box),[
        ['填入示例',{'data-example':''},'sparkles'],['清空',{'data-empty':''}],['恢复',{'data-restore':''}]
      ]);
      for(const b of $$('[data-slot-key]',box))b.onclick=()=>{
        if(isChild)childSlot=b.dataset.slotKey;else currentSlot=b.dataset.slotKey;
        slotEditor(box,isChild);preview();
      };
      if(collection){
        $('[data-child-slots]',box).onclick=()=>open('children','default');
        return;
      }
      const warning=$('[role=status]',box);
      const initial=()=>isChild?childContent(childEl(original[selected]),key):defaults[key]||'';
      const value=isChild?childContent(childEl(children[selected]),key):slots[key]??initial();
      const wrapper=$('[data-slot-field]',box);
      const input=controls.field(wrapper,{type:'textarea',value,label:'编辑 '+key+' 插槽',placeholder:'输入文字或 HTML，留空恢复默认内容'},raw=>{
        let value;
        try{value=safeMarkup(raw,isChild?spec.nested:[]);}
        catch(e){warning.hidden=false;warning.textContent=e.message+'，已保留上次有效预览。';return;}
        warning.hidden=true;
        if(isChild){
          const el=childEl(children[selected]);writeContent(el,key,value);
          save(el);
        }else{
          slots[key]=value;
          if(d.id==='input')props[key]=!!value;
          if(d.id==='container'&&key==='footer'&&value)props.footer=true;
          apply();
          instance().dispatchEvent(new CustomEvent('slot-change',{bubbles:true,detail:key}));
        }
      });
      const fill=wrapper.fill=value=>{input.set(value);input.focus();};
      $('[data-restore]',box).onclick=()=>fill(initial());
      $('[data-empty]',box).onclick=()=>fill('');
      $('[data-example]',box).onclick=()=>fill(
        !isChild&&d.id==='tree'&&key==='item'?'<mu-icon name="file-text" size="15"></mu-icon> <strong>{{label}}</strong> <small>第 {{level}} 层</small>':
        !isChild&&d.id==='tabs'&&key==='header'?'<strong>{{index}} · {{label}}</strong>':
        isChild&&spec.nested?childContent(childEl(spec.samples[0]),'default'):
        isChild&&d.id==='table'&&key==='default'?'<strong>{{index}} · {{value}}</strong>':
        isChild&&d.id==='form'&&key==='default'?'<mu-input placeholder="请填写内容" clearable></mu-input>':
        key==='icon'?'<mu-icon name="star" size="16"></mu-icon>':
        '<mu-icon name="sparkles" size="16"></mu-icon> <strong>自定义内容</strong>');
    }
    function save(el){
      children[selected]=el.outerHTML;
      const button=$('.mu-edit-item[aria-pressed=true]',child);
      button.title=$('span',button).textContent=title(el);
      apply(true);
    }
    function fieldControls(box,el,definition,change,content=false){
      const values=definition.read(el);
      if(d.id==='select'&&definition.tag==='mu-option')values.value=el.getAttribute(props['value-key'])??values.value;
      const fields=[...definition.fields];
      if(content){
        fields.push({attr:'content',type:'text',options:[],label:'内容'});
        values.content=el.textContent;
      }
      for(const {attr,type,options,min,max,label} of fields){
        const row=document.createElement('div');
        row.dataset.attr=attr;
        row.innerHTML='<code>'+esc(attr)+'</code><div></div>';
        box.append(row);
        controls.field(row.lastChild,{value:values[attr],type:options.length?'select':type,options,min,max,label},value=>{
          const key=attr==='value'&&el.localName==='mu-option'&&/^data-[a-z0-9-]+$/.test(props['value-key'])&&el.hasAttribute(props['value-key'])?props['value-key']:attr;
          if(type==='boolean')el.toggleAttribute(key,value);
          else if(key==='content')el.textContent=value;
          else if(value===''||value==null)el.removeAttribute(key);
          else el.setAttribute(key,value);
          change();
        });
      }
    }
    function fields(box){
      const el=childEl(children[selected]);
      fieldControls(box,el,spec,()=>save(el));
      if(!spec.nested)return;
      const nested=document.createElement('div');
      nested.className='mu-nested-fields';
      box.append(nested);
      const items=()=>[...el.children].filter(node=>spec.nested.includes(node.localName));
      const render=index=>{
        const list=items(),item=list[index];
        const def=item&&d.childSpecs.find(s=>s.tag===item.localName);
        controls.clear(nested);
        nested.innerHTML=`<div class="mu-child-head">
          <div data-nested-picker></div>
          <div data-nested-tools></div></div>`;
        controls.buttons($('[data-nested-tools]',nested),[
          tool('plus','添加 '+spec.nested[0],{'data-nested-add':''}),
          tool('trash','删除当前子项',{'data-nested-remove':'',disabled:!item})
        ]);
        const options=list.map((n,i)=>({value:i,label:(i+1)+' · '+n.localName+' '+title(n).slice(0,18)}));
        const picker=controls.field($('[data-nested-picker]',nested),{type:'select',label:'选择嵌套子组件',disabled:!list.length,options,value:index},render);
        if(def)fieldControls(nested,item,def,()=>{
          save(el);
          picker.options.value[index].label=(index+1)+' · '+item.localName+' '+title(item).slice(0,18);
        },!item.children.length);
        $('[data-nested-add]',nested).onclick=()=>{
          const next=d.childSpecs.find(s=>s.tag===spec.nested[0]);
          const node=childEl(next.add(++sequence));
          if(next.tag==='mu-col'){node.removeAttribute('offset');node.textContent='新列';}
          if(!list.length)el.replaceChildren();
          el.append(node);save(el);render(list.length);
        };
        $('[data-nested-remove]',nested).onclick=()=>{
          item.remove();save(el);render(Math.max(0,index-1));
        };
      };
      render(0);
    }
    function renderChild(){
      const count=children.length;
      spec=typeAt(selected);
      controls.clear(child);
      child.innerHTML=`<div class="mu-child-head">${choices.length>1?'<div data-add-type></div>':`<code>${spec.tag}</code>`}<div data-insert-tool></div></div>
        <div class="mu-child-list" aria-label="${spec.name}列表">${children.map((_,i)=>
          `<div data-index="${i}" draggable="true"></div>`).join('')}</div>
        <div class="mu-child-tabs"><strong>${spec.name} ${selected+1}</strong><div data-parts></div></div>
        <section class="${childMode==='props'?'mu-child-fields':'mu-slot-editor'}"></section>`;
      controls.buttons($('[data-insert-tool]',child),[['添加',{'data-insert':''},'plus']]);
      controls.buttons($('[data-parts]',child),[['属性',{'data-part':'props','aria-pressed':childMode==='props'}],
        ['插槽',{'data-part':'slots','aria-pressed':childMode==='slots'}]]);
      $$('[data-index]',child).forEach((row,i)=>{
        const label=title(childEl(children[i]));
        controls.buttons(row,[
          [[String(i+1).padStart(2,'0'),label],{class:'mu-edit-item','aria-pressed':i===selected,title:label}],
          tool('arrow-up','上移'+spec.name,{'data-move':'-1',disabled:i===0}),
          tool('arrow-down','下移'+spec.name,{'data-move':'1',disabled:i===count-1}),
          tool('copy','复制'+spec.name,{'data-clone':''}),
          tool('trash','移除'+spec.name,{'data-remove':'',disabled:count===1})
        ]);
      });
      const chooser=$('[data-add-type]',child);
      if(chooser)controls.field(chooser,{type:'select',value:addType,options:choices.map(s=>s.tag),label:'待添加的子组件'},v=>addType=v);
      if(childMode==='props')fields($('section',child));
      else slotEditor($('section',child),true);
      const list=$('.mu-child-list',child),active=$('[aria-pressed=true]',list);
      list.scrollTop=active.offsetTop-list.clientHeight/2+16;
    }
    function move(i,j){
      if(j<0||j>=children.length||i===j)return;
      children.splice(j,0,children.splice(i,1)[0]);
      original.splice(j,0,original.splice(i,1)[0]);
      selected=j;renderChild();apply(true);
    }
    if(child){
      let drag;
      child.ondragstart=e=>{
        const row=e.target.closest('[data-index]');
        if(!row)return;
        drag=+row.dataset.index;e.dataTransfer.setData('text/plain',String(drag));
        e.dataTransfer.effectAllowed='move';
      };
      child.ondragover=e=>{
        const row=e.target.closest('[data-index]');
        if(drag==null||!row)return;
        e.preventDefault();
        $('.drag-over',child)?.classList.remove('drag-over');
        row.classList.add('drag-over');
      };
      child.ondragend=()=>{drag=null;$('.drag-over',child)?.classList.remove('drag-over');};
      child.ondrop=e=>{
        const row=e.target.closest('[data-index]');
        if(!row||drag==null)return;
        e.preventDefault();move(drag,+row.dataset.index);child.ondragend();
      };
      child.onclick=e=>{
        const b=e.target.closest('button');
        if(!b||b.closest('.mu-slot-editor,.mu-nested-fields'))return;
        const i=Number(b.parentElement.dataset.index);
        if(b.dataset.move)return move(i,i+Number(b.dataset.move));
        if(b.hasAttribute('data-insert')||b.hasAttribute('data-clone')){
          const n=++sequence,clone=b.hasAttribute('data-clone');
          selected=clone?i+1:children.length;
          const next=choices.find(s=>s.tag===addType);
          const el=childEl(clone?children[i]:next.add(n));
          if(clone){
            for(const attr of ['name','data-id','value','command',...(d.id==='form'?['prop']:[])]){
              if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr)+'-'+n);
            }
            const key=el.hasAttribute('label')?'label':el.hasAttribute('title')?'title':null;
            if(key)el.setAttribute(key,el.getAttribute(key)+' 副本');
          }
          children.splice(selected,0,el.outerHTML);original.splice(selected,0,el.outerHTML);
          childMode='props';
        }else if(b.hasAttribute('data-remove')){
          children.splice(i,1);original.splice(i,1);
          selected=Math.min(selected-(i<selected?1:0),children.length-1);
        }else if(b.dataset.part)childMode=b.dataset.part;
        else if(b.classList.contains('mu-edit-item'))selected=i;
        else return;
        renderChild();
        if(b.matches('[data-insert],[data-clone],[data-remove]'))apply(true);
        else{activate();preview();}
      };
    }
    function open(next,key){
      mode=next;
      for(const b of $$('[data-editor]',settings))b.setAttribute('aria-pressed',String(b.dataset.editor===mode));
      for(const panel of $$('[data-panel]',settings))panel.hidden=panel.dataset.panel!==mode;
      if(next==='slots'){currentSlot=key||currentSlot;slotEditor(parent);}
      if(next==='children'){
        if(key){childMode='slots';childSlot=key;}
        renderChild();activate();
      }
      settings.scrollTop=0;preview();
    }
    for(const b of $$('[data-editor]',settings))b.onclick=()=>open(b.dataset.editor);
    live.onEditSlot=(key,isChild=false,value)=>{
      $('[data-view="preview"]').click();
      if(isChild){
        const match=children.findIndex(s=>childEl(s).localName===isChild);
        if(match>=0)selected=match;
        else{
          const target=choices.find(s=>s.tag===isChild);
          if(target){
            const html=target.add(++sequence);
            selected=children.length;children.push(html);original.push(html);
            apply(true);
          }
        }
      }
      open(isChild?'children':'slots',key);
      settings.closest('.mu-playground').scrollIntoView({block:'center'});
      const textarea=$('textarea',settings.querySelector('[data-panel]:not([hidden])'));
      if(textarea&&value!==undefined){
        textarea.closest('[data-slot-field]').fill(value);
      }
      textarea?.focus({preventScroll:true});
    };
    open('props');
    return {preview,dispose:()=>controls.clear(settings)};
  }
  Mu.editor={markup,bind};
})();
