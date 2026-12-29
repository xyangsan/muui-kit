(() => {
  let serial=0;
  const {$,$$,esc,icon,action,clear,bindClear,define,avatar,toggle,toast,copy,floating,modal,closeFloat,statusSelect} = Mu;
  const types={成功:['check-circle','success','更改已保存'],信息:['info','info','正在同步工作区'],警告:['warning','warning','请检查必填项'],错误:['x-circle','error','保存失败，请重试']};
  define('Toast','点击按钮查看短暂提示，可主动关闭。连续触发时更新当前消息。',{type:['提示类型','全部',['全部','信息','成功','警告','错误']],message:['提示内容',''],duration:['持续秒数',3,1,10]},p=>
    Object.entries(types).filter(([name])=>p.type==='全部'||p.type===name).map(([name,[glyph,t]])=>`<button class="mu-btn mu-notify" data-tone="${t}">${icon(glyph)}${name}提示</button>`).join('\n'),(root,p)=>{
    let close;
    root.actions.show=(text=p.message,tone=$('button',root).dataset.tone)=>{
      const [,kind,message]=Object.values(types).find(([,t])=>t===tone)||types.信息;
      const content=text||message;
      close=toast(content,kind,p.duration*1000);
      root.emit('show',{message:content,type:kind});
    };
    root.actions.close=()=>close?.();
    $$('button',root).forEach(b=>b.onclick=()=>root.actions.show(p.message,b.dataset.tone));
  });
  define('Loading','在加载区域上方显示遮罩与进度反馈，完成后恢复操作。',{
    duration:['持续秒数',2,1,6], text:['文字说明',true],message:['加载文案','正在同步…'],label:['触发文字','刷新']
  },p=>`<section class="mu-loading">
  <div class="mu-load-card">${icon('cloud',28)}<div>云端文档<p class="mu-small">数据已同步</p></div>
    <button class="mu-btn small">${esc(p.label)}</button></div>
  <div class="mu-loading-mask" role="status" hidden><span class="mu-spin">${icon('loader',22)}</span><span>${p.text?esc(p.message):''}</span></div>
</section>`,(root,p)=>{
    const b=$('button',root),mask=$('.mu-loading-mask',root);
    let timer;
    root.actions.stop=()=>{
      clearTimeout(timer);mask.hidden=true;b.disabled=false;
      root.emit('visible-change',false);
    };
    root.actions.start=b.onclick=()=>{
      clearTimeout(timer);mask.hidden=false;b.disabled=true;
      root.emit('visible-change',true);
      timer=setTimeout(root.actions.stop,p.duration*1000);
    };
    return ()=>clearTimeout(timer);
  });

  define('Dropdown','菜单悬浮在触发器旁，支持方向键选择、回车执行和 Esc 关闭。',{
    icon:['菜单图标',true],disabled:['禁用',false],label:['触发文字','更多操作'],items:['覆盖菜单项',''],'hide-on-click':['点击后关闭',true]
  },p=>`<div class="mu-dropdown">
  <button class="mu-btn" aria-haspopup="menu" ${p.disabled?'disabled':''}><span>${esc(p.label)}</span> ${icon('chevron-down')}</button>
  <div class="mu-dropdown-menu" role="menu" hidden>
  </div>
</div>`,(root,p)=>{
    const wrap=$('.mu-dropdown',root),menu=$('.mu-dropdown-menu',wrap),trigger=$('button',wrap);
    const items=p.items?p.items.split(',').map(label=>({node:document.createTextNode(label)})):root.parts;
    let group;
    for(const item of items){
      const title=item.groups?.map(g=>g.label).join(' / ');
      if(title&&title!==group){
        const header=document.createElement('div');
        header.className='mu-group-label';header.textContent=title;menu.append(header);
      }
      group=title;
      const button=document.createElement('button');
      button.type='button';button.setAttribute('role','menuitem');
      button.disabled=!!item.disabled;
      button.classList.toggle('is-divided',!!item.divided);
      if(p.icon)button.innerHTML=Mu.childIcon(item.icon);
      button.append(Mu.takePart(root,item));
      menu.append(button);
    }
    const enabled=$$('button:enabled',menu);
    trigger.disabled||=!enabled.length;
    const open=floating(wrap,trigger,menu,{onOpen:()=>enabled[0]?.focus({preventScroll:true})});
    wrap.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      e.preventDefault();
      if (!wrap.classList.contains('open')) {open();return;}
      const n=enabled.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1);
      const b=e.key==='Home'?enabled[0]:e.key==='End'?enabled.at(-1):enabled[(n+enabled.length)%enabled.length];
      b.focus({preventScroll:true});
    };
    const buttons=$$('[role=menuitem]',menu);
    buttons.forEach((button,i)=>button.onclick=()=>{
      if(p['hide-on-click'])closeFloat(true,root);
      root.emit('command',{index:i,label:button.textContent.trim(),command:items[i].command||button.textContent.trim()});
    });
  },[['分组菜单',()=>`<mu-dropdown label="项目操作">
  <mu-dropdown-group label="共享"><mu-dropdown-item command="copy" icon="copy">复制链接</mu-dropdown-item><mu-dropdown-item command="share" icon="share">邀请成员</mu-dropdown-item></mu-dropdown-group>
  <mu-dropdown-group label="管理"><mu-dropdown-item command="archive" icon="archive">归档</mu-dropdown-item></mu-dropdown-group>
</mu-dropdown>`]]);

  define('Popover','点击按钮显示成员信息和操作，点击空白处或按 Esc 收起。',{
    side:['优先位置','下方',['上方','下方']],label:['成员名称','林晓'],content:['说明文字','负责工作台设计与组件规范维护。'],email:['复制邮箱','linxiao@example.com'],width:['面板宽度',280,220,400]
  },p=>`<div class="mu-popover-wrap">
  <button class="mu-btn" aria-haspopup="dialog">${avatar(p.label)} <span>${esc(p.label)}</span> ${icon('chevron-down',16)}</button>
  <section class="mu-popover" style="width:${p.width}px" role="dialog" aria-label="成员详情" hidden>
    <header>${avatar(p.label)}<div><b>${esc(p.label)}</b><p>产品设计 · 项目负责人</p></div>${action('x','关闭','data-dismiss')}</header>
    <p>${esc(p.content)}</p>
    <button class="mu-btn small">${icon('mail',15)}复制邮箱</button>
  </section>
</div>`,(root,p)=>{
    const wrap=$('.mu-popover-wrap',root),panel=$('.mu-popover',root);
    floating(wrap,$('button',wrap),panel,{prefer:p.side==='上方'?'top':'bottom'});
    $('[data-dismiss]',root).onclick=()=>closeFloat(true);
    $('.mu-btn',panel).onclick=()=>{closeFloat(true);copy(p.email,'邮箱已复制');root.emit('copy',p.email);};
  });
  define('Popconfirm','需要二次确认时，在操作按钮附近显示确认面板。移除后可以恢复示例。',{
    label:['按钮文字','移除文件'],heading:['确认标题','确认移除这份文件？'],description:['提示内容','该文件会从当前项目中移除。'],confirm:['确认文字','确认移除'],cancel:['取消文字','取消'],restore:['显示恢复按钮',true]
  },p=>
    `<div class="mu-popconfirm-wrap">
  <button class="mu-btn danger" aria-haspopup="dialog">${icon('trash',16)}<span>${esc(p.label)}</span></button>
  <div class="mu-popconfirm" role="dialog" aria-label="确认移除" hidden>
    <b>${icon('warning',18)}${esc(p.heading)}</b>
    <p>${esc(p.description)}</p>
    <footer><button class="mu-btn small">${esc(p.cancel)}</button><button class="mu-btn small danger">${esc(p.confirm)}</button></footer>
  </div>
  <button class="mu-btn" hidden>恢复文件</button>
</div>`,(root,p)=>{
    const wrap=$('.mu-popconfirm-wrap',root),panel=$('.mu-popconfirm',root),[button,cancel,confirm,restore]=$$('button',root);
    floating(wrap,button,panel,{onOpen:()=>cancel.focus({preventScroll:true})});
    cancel.onclick=()=>{closeFloat(true);root.emit('cancel');};
    confirm.onclick=()=>{
      closeFloat();if(p.restore){button.hidden=true;restore.hidden=false;restore.focus();}else button.focus();root.emit('confirm');
    };
    restore.onclick=()=>{restore.hidden=true;button.hidden=false;button.focus();};
  });
  define('Tooltip','悬停或聚焦控件查看说明，箭头会随浮层的位置指向触发器。',{
    side:['显示位置','top',['top','top-start','top-end','bottom','bottom-start','bottom-end','left','left-start','left-end','right','right-start','right-end']],
    effect:['外观','dark',['dark','light']],'show-arrow':['显示箭头',true],'arrow-position':['箭头位置','auto',['auto','start','center','end']],content:['提示内容','可通过右侧设置调整预览'],label:['触发文字','查看说明'],disabled:['禁用',false]
  },p=>`<span class="mu-tooltip-anchor"><button class="mu-btn" ${p.disabled?'disabled':''}>${icon('help')}<span>${esc(p.label)}</span></button>
  <span class="mu-tooltip" data-effect="${p.effect}" data-arrow="${p['show-arrow']?p['arrow-position']:'none'}" role="tooltip" hidden>${esc(p.content)}</span>
</span>`,(root,p)=>{
    const wrap=$('.mu-tooltip-anchor',root),trigger=$('button',root),tip=$('.mu-tooltip',root);
    tip.id='mu-tooltip-'+ ++serial;
    trigger.setAttribute('aria-describedby',tip.id);
    const open=floating(wrap,trigger,tip,{prefer:p.side});
    trigger.onclick=open;
    trigger.onmouseenter=open;
    trigger.onfocus=open;
    trigger.onblur=()=>{if(wrap.classList.contains('open'))closeFloat();};
    wrap.onmouseleave=()=>{if(wrap.classList.contains('open')&&document.activeElement!==trigger)closeFloat();};
  });
  define('Collapse','展开或折叠内容。开启手风琴模式后，同时只保留一项展开。',{
    single:['手风琴模式',true],first:['默认展开首项',true],labels:['覆盖折叠标题','']
  },()=>'<div class="mu-collapse"></div>',(root,p,draft)=>{
    const group='mu-accordion-'+ ++serial,wrap=$('.mu-collapse',root),labels=p.labels.split(',');
    const explicit=root.parts.some(part=>part.open);
    let expanded=false;
    const panels=root.parts.map(({node,title,open,disabled},i)=>{
      const panel=document.createElement('details');
      panel.innerHTML=`<summary>${icon('chevron-down')}</summary><div class="mu-collapse-body"></div>`;
      const heading=Mu.childLabel(node,'header',Mu.childLabel(node,'title',labels[i]||title||'面板 '+(i+1)));
      const summary=panel.firstChild;
      summary.innerHTML='<span></span><small></small><i></i>';
      summary.children[0].append(heading);
      summary.children[1].append(Mu.childLabel(node,'value',root.parts[i].value));
      summary.children[2].append(Mu.childLabel(node,'icon',Object.assign(document.createElement('mu-icon'),{name:'chevron-down',size:17})));
      if(p.single)panel.name=group;
      panel.open=(!p.single||!expanded)&&(draft.opened?draft.opened.includes(node):explicit?open:!i&&p.first);
      expanded||=panel.open;
      if(disabled){
        const summary=$('summary',panel);
        summary.setAttribute('aria-disabled','true');
        summary.onclick=e=>e.preventDefault();
      }
      panel.lastElementChild.append(node);
      wrap.append(panel);
      return panel;
    });
    root.actions.toggle=i=>{if(panels[i]&&!root.parts[i].disabled)panels[i].open=!panels[i].open;};
    root.actions.close=()=>panels.forEach(el=>el.open=false);
    const read=()=>panels.flatMap((el,i)=>el.open?[i]:[]);
    root.model=read();
    panels.forEach(el=>el.ontoggle=()=>{
      if(!root.contains(el))return;
      const next=read();
      if(String(root.model)!==String(next)){
        draft.opened=next.map(i=>root.parts[i].node);
        root.model=next;root.changed();
      }
    });
  });
  for(const drawer of [false,true]){
    const name=drawer?'Drawer':'Dialog', label=drawer?'设置抽屉':'对话框', kind=name.toLowerCase();
    define(name,drawer?'从侧边滑入编辑项目设置。取消会放弃修改，保存后再次打开可查看结果。':'点击按钮打开对话框，支持键盘导航、表单校验和焦点返回。',{
      ...(drawer?{side:['打开方向','右侧',['左侧','右侧']],radius:['内侧圆角',0,0,36]}:{}),
      mask:['遮罩关闭',true], esc:['Esc 关闭',true],'show-close':['显示关闭按钮',true],heading:['面板标题',drawer?'项目设置':'新建项目'],width:['面板宽度',drawer?410:450,300,640],label:['触发文字','打开'+label],confirm:['确认文字',drawer?'保存设置':'创建项目'],cancel:['取消文字','取消']
    },p=>`<div class="mu-overlay-demo">
  <button class="mu-btn primary" aria-haspopup="dialog">${icon(drawer?'panel':'dialog')}<span>${esc(p.label)}</span></button>
  <output></output>
  <dialog class="mu-${kind}" data-side="${p.side||'居中'}" style="width:min(${p.width}px,100vw - 24px);--drawer-radius:${p.radius||0}px">
    <form method="dialog">
      <header><h2>${esc(p.heading)}</h2>${p['show-close']?action('x','关闭','data-dismiss'):''}</header>
      <div class="mu-dialog-body">
        <label>项目名称<span class="mu-field"><input name="project" required autofocus maxlength="48" placeholder="请输入项目名称" value="${drawer?'MuAI 组件库':''}">${clear('清空输入')}</span></label>
        ${drawer?'<div>工作状态'+statusSelect()+'</div>'+toggle('开启项目提醒',true):'<div class="mu-small">创建后可在项目设置中邀请成员。</div>'}
      </div>
      <footer><button type="button" class="mu-btn" data-dismiss>${esc(p.cancel)}</button><button type="submit" class="mu-btn primary">${esc(p.confirm)}</button></footer>
    </form>
  </dialog>
</div>`,(root,p)=>{
      const trigger=$('button',root), dialog=$('dialog',root), form=$('form',dialog);
      const input=$('[name=project]',form), select=$('mu-select',form), reminder=$('.mu-switch',form);
      let saved=input.value, status=select?.value, checked=reminder?.checked;
      bindClear($('.mu-field',form),()=>input.setCustomValidity(''));
      $('h2',dialog).id='mu-'+kind+'-'+ ++serial;
      dialog.setAttribute('aria-labelledby',$('h2',dialog).id);
      root.actions.close=()=>dialog.close();
      dialog.onclose=()=>{root.emit('visible-change',false);root.emit('close');};
      root.actions.open=trigger.onclick=()=>{
        if(dialog.open)return;
        input.value=saved;input.dispatchEvent(new Event('input'));
        if(drawer&&form.contains(select)){select.setSelection([status]);reminder.checked=checked;}
        modal(dialog,trigger,{mask:p.mask});root.emit('visible-change',true);root.emit('open');
      };
      dialog.oncancel=e=>{if(!p.esc)e.preventDefault();};
      form.onsubmit=e=>{
        e.preventDefault();
        if(!form.contains(input)){
          const data=Object.fromEntries(new FormData(form));
          dialog.close();
          root.emit('confirm',data);
          return;
        }
        if(!input.value.trim()) {input.setCustomValidity('请输入项目名称');input.reportValidity();return;}
        $('output',root).textContent=(drawer?'已保存 · ':'已创建 · ')+input.value.trim();
        if(drawer){saved=input.value.trim();status=select.value;checked=reminder.checked;}
        dialog.close();
        root.emit('confirm',{name:input.value.trim(),status,reminder:checked});
      };
    },drawer?[]:[
      ['确认操作',()=>`<mu-dialog label="确认归档" heading="归档项目" confirm="归档" width="380">
  归档后，项目将移入归档列表，成员仍可查看历史记录。
</mu-dialog>`],
      ['填写资料',()=>`<mu-dialog label="填写资料" heading="邀请协作者" confirm="发送邀请">
  <label>邮箱<input class="mu-field" name="email" type="email" placeholder="name@example.com" required></label>
  <label>角色<select class="mu-field" name="role"><option>编辑者</option><option>查看者</option></select></label>
</mu-dialog>`],
      ['自定义头部与底部',()=>`<mu-dialog label="查看详情" width="520">
  <span slot="header"><mu-icon name="layers"></mu-icon> 版本详情</span>
  <strong>MuUI 组件手册</strong><p>预览组件，修改属性，通过插槽组合自定义内容。</p>
  <span slot="footer"><button type="button" class="mu-btn primary" data-dismiss>知道了</button></span>
</mu-dialog>`]
    ]);
  }
})();
