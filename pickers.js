// Calendar and time columns share one pending value. Only confirmation changes the model.
(() => {
  const {$,$$,icon,action,clear,define,floating,closeFloat} = Mu;
  const pad=n=>String(n).padStart(2,'0');
  const parts=d=>[d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds()];
  function print([year,month,day,h,m,s],pattern) {
    const tokens={YYYY:year,MM:pad(month),DD:pad(day),HH:pad(h),hh:pad(h%12||12),mm:pad(m),ss:pad(s),A:h<12?'上午':'下午'};
    return pattern.replace(/YYYY|MM|DD|HH|hh|mm|ss|A/g,k=>tokens[k]);
  }
  const daysIn=(year,month)=>new Date(year,month,0).getDate();
  let seq=0;
  for(const name of ['TimePicker','DatePicker','DateTimePicker']) {
    const date=name!=='TimePicker', time=name!=='DatePicker';
    const label=date?time?'日期时间':'日期':'时间';
    const glyph=date?time?'calendar-clock':'calendar':'clock';
    const formats=date?time?['YYYY-MM-DD HH:mm:ss','YYYY年MM月DD日 HH:mm','YYYY/MM/DD A hh:mm']:['YYYY-MM-DD','YYYY年MM月DD日','YYYY/MM/DD']:
      ['HH:mm:ss','HH:mm','A hh:mm:ss','A hh:mm'];
    const values=date?time?['YYYY-MM-DDTHH:mm:ss','YYYY-MM-DD HH:mm','YYYY-MM-DDTHH:mm']:['YYYY-MM-DD','YYYY/MM/DD']:['HH:mm:ss','HH:mm'];
    define(name,time?'点击输入框打开面板，用滚轮、方向键或点击选择时间。确认后才更新绑定值。':'单击输入框选择日期，显示格式和绑定格式可分别设置。',{
      format:['显示格式',formats[0],formats], 'value-format':['绑定格式',values[0],values],
      ...(time?{'minute-step':['分钟步长',1,1,30],'second-step':['秒数步长',1,1,30],'arrow-control':['上下箭头',false]}:{}),
      ...(!date?{'is-range':['时间范围',false],'range-separator':['范围分隔符',' – ']}:{}),
      clearable:['允许清空',true],disabled:['禁用',false],readonly:['只读',false],placeholder:['占位提示','请选择'+label],
      value:['初始值',''],...(time?{'min-hour':['最早小时',0,0,23],'max-hour':['最晚小时',23,0,23]}:{}),
      'show-now':['显示此刻',true],size:['尺寸','标准',['小','标准','大']]
    },p=>`<div class="mu-picker">
      <div class="mu-field" size="${p.size==='标准'?'default':p.size==='小'?'small':'large'}">
        <button type="button" class="mu-picker-trigger" aria-haspopup="dialog" ${p.disabled||p.readonly?'disabled':''}>
          <span data-slot="prefix">${icon(glyph)}</span><span class="mu-picker-display"></span>
        </button>${p.clearable?clear('清空'+label):''}
      </div>
      <section class="mu-picker-panel" aria-label="选择${label}" role="dialog" hidden>
        ${p['is-range']?`<div class="mu-time-range" role="group" aria-label="选择起止时间">
          <button type="button">开始 <b></b></button><button type="button">结束 <b></b></button>
        </div>`:''}
        <div class="mu-picker-panes">
          ${date?`<div class="mu-date-pane">
            <header>${action('chevron-left','上个月')}<b></b>${action('chevron-right','下个月')}</header>
            <div class="mu-days">${[...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('')}</div>
            <div class="mu-days mu-dates"></div>
          </div>`:''}
          ${time?`<div class="mu-time-pane">
            <div class="mu-time-head"></div>
            <div class="mu-time-columns"></div>
          </div>`:''}
        </div>
        ${p['is-range']?'<div class="mu-range-warning" role="status" hidden>结束时间不能早于开始时间</div>':''}
        <footer>${p['show-now']?'<button class="mu-now" type="button">'+(time?'此刻':'今天')+'</button>':''}
          <span data-slot="footer"></span>
          <button type="button" class="mu-btn small text" data-cancel>取消</button>
          <button type="button" class="mu-btn small primary" data-ok>确定</button>
        </footer>
      </section>
    </div>`,(root,p,draft)=>{
      const picker=$('.mu-picker',root), trigger=$('.mu-picker-trigger',picker), display=$('.mu-picker-display',picker);
      const panel=$('.mu-picker-panel',picker), clearBtn=$('[data-clear]',picker);
      const showSeconds=p.format.includes('ss')&&p['value-format'].includes('ss');
      const low=Math.min(p['min-hour'],p['max-hour']), high=Math.max(p['min-hour'],p['max-hour']);
      const steps=[1,p['minute-step'],p['second-step']];
      function normalize(v){
        const next=[...v];
        if(time) {
          next[3]=Math.max(low,Math.min(high,next[3]));
          next[4]-=next[4]%steps[1];
          next[5]=p['value-format'].includes('ss')?next[5]-next[5]%steps[2]:0;
        }
        return next;
      }
      function parse(raw) {
        const text=String(raw).trim();
        if(!text)return null;
        if(!date&&!/^\d{1,2}:\d{2}(:\d{2})?$/.test(text))return null;
        if(date&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}([ T]\d{1,2}:\d{2}(:\d{2})?)?$/.test(text))return null;
        const nums=text.match(/\d+/g)?.map(Number) || [];
        const today=parts(new Date()).slice(0,3);
        const [y,m,d]=date?nums.splice(0,3):today;
        const [h=0,min=0,s=0]=nums;
        if(!(y>=1000&&y<=9999&&m>=1&&m<=12&&d>=1&&d<=daysIn(y,m)))return null;
        if(time?nums.length<2||nums.length>3||h>23||min>59||s>59:nums.length)return null;
        return normalize([y,m,d,h,min,s]);
      }
      const range=p['is-range'], endpoints=$$('.mu-time-range button',panel),ok=$('[data-ok]',panel);
      const [from,to]=p.value.split(',');
      const after=start=>{const end=[...start];end[3]=Math.min(high,start[3]+1);return end;};
      const seconds=v=>v[3]*3600+v[4]*60+v[5];
      let saved=draft.date===undefined?parse(from):draft.date&&normalize(draft.date);
      let end=range&&saved?(draft.end?normalize(draft.end):parse(to))||after(saved):null;
      if(end&&seconds(end)<seconds(saved))end=after(saved);
      let pending,view,pair,active;
      function rangeState(){
        if(!range)return;
        endpoints.forEach((el,i)=>{
          el.setAttribute('aria-pressed',String(active===i));
          $('b',el).textContent=print(pair[i],p.format);
        });
        ok.disabled=seconds(pair[1])<seconds(pair[0]);
        $('.mu-range-warning',panel).hidden=!ok.disabled;
      }
      function update() {
        draft.date=saved;
        draft.end=end;
        const value=v=>print(v,p['value-format']);
        root.model=range?(saved?[value(saved),value(end)]:[]):saved?value(saved):'';
        root.displayValue=saved?print(saved,p.format)+(range?p['range-separator']+print(end,p.format):''):'';
        display.textContent=root.displayValue||p.placeholder;
        display.classList.toggle('is-empty',!saved);
        trigger.setAttribute('aria-label',label+' '+display.textContent);
        if(clearBtn)clearBtn.hidden=!saved||p.disabled||p.readonly;
      }
      function commit(next) {
        const old=root.model;
        if(range){
          if(next&&ok.disabled)return;
          saved=next?pair[0]:null;end=next?pair[1]:null;
        }else saved=next;
        update();
        closeFloat(true,root);
        if(String(old)!==String(root.model))root.changed();
      }
      const wheels=[];
      function choose(w,index,move=true) {
        const n=Math.max(0,Math.min(w.values.length-1,index));
        pending[w.unit]=w.values[n];
        if(w.active!==n) {
          if(w.active!=null)w.list.children[w.active].setAttribute('aria-selected','false');
          w.active=n;
          const selected=w.list.children[n];
          selected.setAttribute('aria-selected','true');
          w.list.setAttribute('aria-activedescendant',selected.id);
          if(w.prev){w.prev.disabled=!n;w.next.disabled=n===w.values.length-1;}
          rangeState();
        }
        if(move)w.list.scrollTop=n*w.list.firstElementChild.offsetHeight;
      }
      if(time) {
        const columns=$('.mu-time-columns',panel);
        ['时','分','秒'].slice(0,showSeconds?3:2).forEach((unit,i)=>{
          const head=document.createElement('span');
          head.textContent=unit;
          $('.mu-time-head',panel).append(head);
          const col=document.createElement('div');
          const values=[];
          for(let n=i?0:low;n<=(i?59:high);n+=steps[i])values.push(n);
          const id='mu-time-'+ ++seq;
          col.className='mu-time-col';
          col.innerHTML=(p['arrow-control']?action('chevron-up','上一'+unit):'')+
            `<div class="mu-time-list" tabindex="0" role="listbox" aria-label="${unit}">
              ${values.map(n=>`<div role="option" id="${id}-${n}" aria-selected="false">${pad(n)}</div>`).join('')}
            </div>`+(p['arrow-control']?action('chevron-down','下一'+unit):'');
          const list=$('.mu-time-list',col);
          const [prev,next]=$$('button',col);
          const w={list,values,unit:i+3,prev,next};
          wheels.push(w);
          if(prev){prev.onclick=()=>choose(w,w.active-1);next.onclick=()=>choose(w,w.active+1);}
          list.onscroll=()=>{
            if(!panel.hidden&&list.clientHeight)choose(w,Math.round(list.scrollTop/list.firstElementChild.offsetHeight),false);
          };
          list.onclick=e=>{
            if(e.target.matches('[role=option]'))choose(w,values.indexOf(+e.target.textContent));
          };
          list.onkeydown=e=>{
            const delta={ArrowUp:-1,ArrowDown:1,PageUp:-5,PageDown:5,Home:-60,End:60}[e.key];
            if(delta)choose(w,w.active+delta);
            else if(e.key==='ArrowLeft'||e.key==='ArrowRight')wheels[i+(e.key==='ArrowLeft'?-1:1)]?.list.focus({preventScroll:true});
            else if(e.key==='Enter'){
              if(range&&!active)endpoints[1].click();
              else commit(pending);
            }
            else return;
            e.preventDefault();
          };
          columns.append(col);
        });
      }
      function calendar() {
        if(!date)return;
        const y=view.getFullYear(),m=view.getMonth()+1;
        const grid=$('.mu-dates',panel), today=parts(new Date());
        $('.mu-date-pane b',panel).textContent=y+' 年 '+m+' 月';
        grid.replaceChildren();
        for(let d=1;d<=daysIn(y,m);d++) {
          const btn=document.createElement('button');
          btn.type='button';
          btn.textContent=d;
          if(d===1)btn.style.gridColumn=(view.getDay()||7);
          btn.setAttribute('aria-label',y+'年'+m+'月'+d+'日');
          btn.setAttribute('aria-pressed',String(pending[0]===y&&pending[1]===m&&pending[2]===d));
          if(today[0]===y&&today[1]===m&&today[2]===d)btn.className='today';
          btn.onclick=()=>{
            pending.splice(0,3,y,m,d);
            if(!time)return commit(pending);
            $$('button',grid).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
          };
          grid.append(btn);
        }
        Mu.position();
      }
      if(date)$$('.mu-date-pane header button',panel).forEach((b,i)=>b.onclick=()=>{
        view.setMonth(view.getMonth()+(i?1:-1));calendar();
      });
      function stage(v) {
        pending=normalize(v);
        if(range)pair[active]=pending;
        view=new Date(pending[0],pending[1]-1,1);
        calendar();
        wheels.forEach(w=>choose(w,w.values.indexOf(pending[w.unit])));
        rangeState();
      }
      endpoints.forEach((el,i)=>el.onclick=()=>{active=i;stage(pair[i]);});
      const open=floating(picker,trigger,panel,{anchor:trigger.parentElement,onOpen:()=>{
        const start=normalize(saved||parts(new Date()));
        active=0;
        if(range)pair=[start,end?[...end]:after(start)];
        stage(start);
        panel.scrollTop=0;
      }});
      trigger.onkeydown=e=>{
        if(e.key==='ArrowDown'){
          e.preventDefault();open();
          (wheels[0]?.list||$('.mu-dates [aria-pressed=true],.mu-dates .today',panel)||$('.mu-dates button',panel)).focus({preventScroll:true});
        }
      };
      root.actions.clear=()=>{if(!p.disabled&&!p.readonly&&saved){commit(null);trigger.focus();root.emit('clear');}};
      if(clearBtn)clearBtn.onclick=root.actions.clear;
      ok.onclick=()=>commit(pending);
      $('[data-cancel]',panel).onclick=()=>closeFloat(true,root);
      if(p['show-now'])$('.mu-now',panel).onclick=()=>stage(parts(new Date()));
      panel.id='mu-picker-'+ ++seq;
      trigger.setAttribute('aria-controls',panel.id);
      root.actions.confirm=()=>{if(!panel.hidden)commit(pending);};
      update();
    },time&&!date?[
      ['选择时间范围',{'is-range':true,format:'HH:mm','value-format':'HH:mm',value:'09:00,18:00'}],
      ['每 15 分钟',{format:'HH:mm','value-format':'HH:mm','minute-step':15,value:'13:15'}],
      ['工作时段 · 方向按钮',{'min-hour':9,'max-hour':18,'arrow-control':true,format:'A hh:mm',value:'15:30:00'}]
    ]:[]);
  }
})();
