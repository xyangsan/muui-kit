// Shared DOM, floating panels and component definitions. No network or build step.
const Mu = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const icon = (name, size = 18) => `<mu-icon name="${name}" size="${size}"></mu-icon>`;
  const action = (name, label, attrs = '') => `<button type="button" class="mu-icon-btn" title="${label}" aria-label="${label}" ${attrs}>${icon(name)}</button>`;
  const clear = label => action('x-circle', label, 'data-clear hidden');
  const segment = (list, current, name) => `<div class="mu-segments" role="group" aria-label="${name}">${list.map(item =>
    `<button type="button" data-choice="${item}" aria-pressed="${item === current}">${item}</button>`).join('')}</div>`;
  const toggle = (label, checked = false, attrs = '') => `<label class="mu-switch-row"><span>${label}</span><input class="mu-switch" type="checkbox" role="switch" ${checked ? 'checked' : ''} ${attrs}></label>`;
  const bindClear = (wrap, onInput = () => {}) => {
    const field = $('input', wrap), button = $('[data-clear]', wrap);
    const sync = () => { if (button) button.hidden = !field.value || field.disabled; };
    if (button) button.onclick = () => {
      field.value = '';
      field.dispatchEvent(new Event('input', {bubbles:true}));
      field.focus();
    };
    field.addEventListener('input', () => { sync(); onInput(field.value); });
    sync();
  };
  const search = (label, name = '') => `<div class="mu-field mu-search">${icon('search',19)}<input type="search" placeholder="${label}" aria-label="${label}" ${name}>${clear('清空搜索')}</div>`;
  const demos = new Map();
  function define(name, description, props, html, mount, presets = []) {
    demos.set(name.toLowerCase(), {name, description, props, html, mount, presets});
  }
  let toastTimer;
  function toast(message, type = 'info', duration = 2600) {
    const node = $('#mu-toast') || document.createElement('div');
    node.id='mu-toast';
    node.classList.add('mu-toast');
    node.setAttribute('role','status');
    const glyph = {success:'check-circle', info:'info', warning:'warning', error:'x-circle'}[type];
    const host = $('dialog[open]') || document.body;
    if (node.parentNode !== host) host.append(node);
    node.dataset.type = type;
    node.innerHTML = icon(glyph,20) + '<span>' + esc(message) + '</span>' + action('x','关闭提示');
    const close = () => {if(node.firstElementChild===mark)node.classList.remove('show');};
    const mark=node.firstElementChild;
    $('button',node).onclick = close;
    node.classList.add('show');
    clearTimeout(toastTimer);
    if(duration>0)toastTimer=setTimeout(close,duration);
    return close;
  }
  function notify(value,options={}){
    const config=typeof value==='object'&&value?value:{...options,message:value};
    const type=['success','info','warning','error'].includes(config.type)?config.type:'info';
    const close=toast(config.message??'',type,config.duration??2600);
    return {close};
  }
  for(const type of ['success','info','warning','error'])notify[type]=(message,options={})=>notify({...options,message,type});
  notify.close=()=>$('#mu-toast button')?.click();
  window.MuUI??={};
  window.MuUI.toast=notify;

  async function copy(content, label='已复制') {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const field = document.createElement('textarea'), previous = document.activeElement;
      field.value = content;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      ($('dialog[open]') || document.body).append(field);
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      field.remove();
      previous?.focus({preventScroll:true});
      if (!ok) { window.prompt('复制下方内容', content); return; }
    }
    toast(label,'success');
  }
  function download(filename, text, type='image/svg+xml') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type}));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // One active floating panel. A native popover keeps it above scroll containers and dialogs.
  let current;
  function closeFloat(refocus = false, owner) {
    if (!current || (owner && !owner.contains(current.root))) return;
    const {trigger, panel, root, onClose, observer} = current;
    current = undefined;
    observer.disconnect();
    panel.hidePopover?.();
    panel.hidden = true;
    root.classList.remove('open');
    trigger.setAttribute('aria-expanded','false');
    if (refocus) trigger.focus({preventScroll:true});
    onClose?.();
    root.closest('[data-mu]')?.emit('visible-change',false);
  }
  function position() {
    if (!current) return;
    const {anchor, panel, prefer, match} = current;
    const rect = anchor.getBoundingClientRect();
    if (!anchor.isConnected || !rect.width || rect.bottom < 0 || rect.top > innerHeight) return closeFloat();
    if (match) panel.style.width = rect.width + 'px';
    if(panel.classList.contains('mu-tooltip')){
      const [wanted,align='center']=prefer.split('-');
      const gap=10,pad=10,w=panel.offsetWidth,h=panel.offsetHeight;
      const space={top:rect.top,bottom:innerHeight-rect.bottom,left:rect.left,right:innerWidth-rect.right};
      const opposite={left:'right',right:'left',top:'bottom',bottom:'top'}[wanted];
      const vertical=['top','bottom'].includes(wanted);
      const side=space[wanted]<(vertical?h:w)+gap+pad&&space[opposite]>space[wanted]?opposite:wanted;
      const delta=align==='start'?0:align==='end'?1:.5;
      let x=vertical?rect.left+(rect.width-w)*delta:side==='left'?rect.left-w-gap:rect.right+gap;
      let y=!vertical?rect.top+(rect.height-h)*delta:side==='top'?rect.top-h-gap:rect.bottom+gap;
      x=Math.max(pad,Math.min(x,document.documentElement.clientWidth-w-pad));
      y=Math.max(pad,Math.min(y,innerHeight-h-pad));
      const len=vertical?w:h;
      const center=vertical?rect.left+rect.width/2-x:rect.top+rect.height/2-y;
      const tip=({start:14,center:len/2,end:len-14})[panel.dataset.arrow]??center;
      panel.dataset.side=side;
      panel.style.setProperty('--tip',Math.max(9,Math.min(len-9,tip))+'px');
      panel.style.left=x+'px';panel.style.top=y+'px';
      return;
    }
    const gap = 8, margin = 12, space = innerHeight - rect.bottom - gap - margin;
    const above = rect.top - gap - margin;
    // A date-and-time panel can be taller than either side of the field on phones.
    if(panel.classList.contains('mu-picker-panel')&&panel.scrollHeight+2>Math.max(space,above)){
      panel.dataset.side='sheet';
      panel.style.maxHeight=Math.max(90,innerHeight-margin*2)+'px';
      panel.style.left=Math.max(margin,(document.documentElement.clientWidth-panel.offsetWidth)/2)+'px';
      panel.style.top=Math.max(margin,innerHeight-panel.offsetHeight-margin)+'px';
      return;
    }
    const top = prefer === 'top' ? above > panel.offsetHeight || above > space : space < panel.scrollHeight+2 && above > space;
    panel.dataset.side = top ? 'top' : 'bottom';
    panel.style.maxHeight = Math.max(90, top ? above : space) + 'px';
    const offset = ['top','center'].includes(prefer) ? (rect.width - panel.offsetWidth) / 2 : 0;
    const left = Math.max(margin,Math.min(rect.left + offset, document.documentElement.clientWidth - panel.offsetWidth - margin));
    panel.style.left = left + 'px';
    panel.style.setProperty('--tip',Math.min(panel.offsetWidth-16,Math.max(16,rect.left+rect.width/2-left))+'px');
    panel.style.top = (top ? rect.top - gap - panel.offsetHeight : rect.bottom + gap) + 'px';
  }
  function floating(root, trigger, panel, {anchor = trigger, prefer, match = false, onOpen, onClose} = {}) {
    trigger.setAttribute('aria-expanded','false');
    panel.classList.add('mu-floating');
    if (panel.showPopover) panel.popover = 'manual';
    panel.hidden = true;
    function open() {
      if (current?.root === root || trigger.disabled || !trigger.isConnected) return;
      closeFloat();
      root.classList.add('open');
      trigger.setAttribute('aria-expanded','true');
      panel.hidden = false;
      panel.showPopover?.();
      const observer = new ResizeObserver(position);
      current = {root,trigger,panel,anchor,prefer,onClose,observer,match};
      observer.observe(panel);
      observer.observe(anchor);
      onOpen?.();
      root.closest('[data-mu]')?.emit('visible-change',true);
      position();
    }
    const owner=root.closest('[data-mu]');
    if(owner){
      owner.actions.open=open;
      owner.actions.close=()=>closeFloat(false,owner);
    }
    trigger.onclick = () => current?.root === root ? closeFloat() : open();
    return open;
  }
  document.addEventListener('pointerdown', e => {
    if (current && !e.composedPath().includes(current.root)) closeFloat();
  }, true);
  document.addEventListener('focusin', e => {
    if (current && !current.root.contains(e.target)) closeFloat();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && current) {
      e.preventDefault();
      e.stopPropagation();
      closeFloat(true);
    }
  }, true);
  addEventListener('resize', position);
  addEventListener('scroll', position, true);
  function modal(dialog, opener, {mask=true} = {}) {
    closeFloat();
    dialog.showModal();
    dialog.addEventListener('close', () => {
      if (dialog.contains($('#mu-toast'))) document.body.append($('#mu-toast'));
      opener?.focus({preventScroll:true});
    }, {once:true});
    dialog.onclick = e => {
      const b = dialog.getBoundingClientRect();
      if (e.target.closest('[data-dismiss]') || (mask && e.target === dialog && (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom))) dialog.close();
    };
  }
  return {$,$$,icon,esc,action,clear,search,bindClear,segment,toggle,demos,define,toast,copy,download,floating,position,closeFloat,modal};
})();
