// Single local entry point. Supports file:// without fetching or compiling modules.
(() => {
  if(window.MuUI?.ready)return;
  const origin=document.currentScript,base=new URL('.',origin.src);
  if(!document.documentElement.dataset.muTheme)document.documentElement.dataset.muTheme='light';
  for(const file of ['desktop-theme.css','components.css']){
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL(file,base);
    if(origin.parentNode===document.head)document.head.insertBefore(link,origin);
    else document.head.append(link);
  }
  const files=['icons','core','fields','pickers','forms','examples','data','feedback','children','structures','elements'];
  const ready=Promise.all(files.map(name=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=new URL(name+'.js',base);
    script.async=false;
    script.onload=resolve;
    script.onerror=()=>reject(new Error('无法加载 '+name+'.js'));
    document.head.append(script);
  }))).then(()=>customElements.whenDefined('mu-time-picker'));
  window.MuUI={ready,toast:(...args)=>ready.then(()=>window.MuUI.toast(...args))};
})();
