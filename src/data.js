import {MuSelect} from './selection.js'
import {h,ref,watch,onMounted,onUpdated,onBeforeUnmount} from 'vue'
import {mu,marker,px,glyph,btn,nodes,toggle,array,flag,state} from './base.js'

export const MuTableColumn=marker('TableColumn','prop label type fixed:v width:u minWidth:u align sortable:b sortMethod:f filters:a filterMethod:f formatter:f selectable:f reserveSelection:b showOverflowTooltip:b','default header filter')
function table(name,virtual){
  return mu(name,'data:a columns:a rowKey:v stripe:b border:b radius:u=14 height:u maxHeight:u width:u rowHeight:n=42 emptyText highlightCurrentRow:b showHeader:b=true showSummary:b summaryMethod:f',
    'default empty append cell header-cell','select select-all selection-change filter-change sort-change row-click cell-click expand-change current-change scroll',
    'setFilter(prop,value) clearFilter(prop) getFilters() clearSelection() getSelectionRows() toggleRowSelection(row,selected) toggleAllSelection() toggleRowExpansion(row,expanded) setCurrentRow(row) clearSort() sort(prop,order) scrollTo(options) setScrollTop(top) setScrollLeft(left) scrollToRow(index)',
    ({p,s,emit,root,t})=>{
      const el=ref(),selection=ref([]),expanded=ref([]),current=ref(),sortBy=ref({}),offset=ref(0)
      // Use actual cell widths, including label and fractionally distributed space.
      let observer
      function pin(){
        const table=el.value?.firstElementChild
        if(!table?.rows.length)return
        const row=Array.from(table.rows).find(r=>r.querySelector('[data-fixed]'))
        if(!row)return
        for(const side of ['left','right']){
          let offset=0
          const cells=Array.from(row.cells)
          if(side==='right')cells.reverse()
          for(const cell of cells)if(cell.dataset.fixed===side){
            table.style.setProperty('--pin-'+cell.cellIndex,offset+'px')
            offset+=cell.getBoundingClientRect().width
          }
        }
      }
      function observe(){
        observer?.disconnect()
        const row=el.value?.firstElementChild?.querySelector('[data-fixed]')?.parentElement
        if(row)for(const cell of row.cells)observer?.observe(cell)
        pin()
      }
      onMounted(()=>{if(typeof ResizeObserver!=='undefined')observer=new ResizeObserver(pin);observe()})
      onUpdated(observe)
      onBeforeUnmount(()=>observer?.disconnect())
      const id=row=>typeof p.rowKey==='function'?p.rowKey(row):p.rowKey?row[p.rowKey]:row
      const selected=row=>selection.value.some(o=>id(o)===id(row))
      function setSelection(rows){selection.value=rows;emit('selection-change',rows)}
      const clearSelection=()=>setSelection([])
      const toggleRowSelection=(row,yes=!selected(row))=>{
        const next=selection.value.filter(o=>id(o)!==id(row))
        if(yes)next.push(row)
        setSelection(next);emit('select',next,row)
      }
      const toggleAllSelection=(items=p.data||[])=>{
        const rest=selection.value.filter(o=>!items.some(item=>id(item)===id(o)))
        setSelection(items.every(selected)?rest:rest.concat(items));emit('select-all',selection.value)
      }
      function toggleRowExpansion(row,yes=!expanded.value.includes(id(row))){
        const next=expanded.value.filter(key=>key!==id(row))
        if(yes)next.push(id(row))
        expanded.value=next;emit('expand-change',row,next)
      }
      function setCurrentRow(row){const old=current.value;current.value=row;emit('current-change',row,old)}
      const sort=(prop,order)=>{sortBy.value={prop,order};emit('sort-change',sortBy.value)}
      const columns=()=>p.columns?.map(c=>({...c,prop:c.dataKey??c.prop,label:c.title??c.label}))||nodes(s.default?.()).filter(o=>o.kind==='MuTableColumn')
      const filters=ref({})
      const getFilters=()=>({...filters.value})
      function setFilter(prop,value){
        const next=getFilters()
        if(prop==null)filters.value={}
        else{
          if(value===undefined)delete next[prop]
          else next[prop]=value
          filters.value=next
        }
        if(el.value)el.value.scrollTop=0
        offset.value=0
        emit('filter-change',getFilters())
      }
      const clearFilter=prop=>setFilter(prop,undefined)
      function filterControl(column){
        const {prop,filters:choices}=column
        if(!choices?.length&&!column.slots?.filter)return null
        const value=filters.value[prop],change=v=>setFilter(prop,v)
        if(column.slots?.filter)return column.slots.filter({column,value,change,clear:()=>clearFilter(prop)})
        return h(MuSelect,{class:'muui-column-filter',size:'small','aria-label':'筛选'+(column.label||prop),
          options:[{label:'全部',value:-1},...choices.map((o,i)=>({label:o.text??o.label??String(o.value),value:i}))],
          modelValue:choices.findIndex(item=>item.value===value),'onUpdate:modelValue':i=>change(choices[i]?.value)})
      }
      let reserve=false
      watch(()=>p.data,rows=>{
        if(!selection.value.length)return
        const updated=new Map((rows||[]).map(r=>[id(r),r]))
        const next=selection.value.filter(r=>reserve||updated.has(id(r))).map(r=>updated.get(id(r))??r)
        if(next.length!==selection.value.length||next.some((r,i)=>r!==selection.value[i]))setSelection(next)
      })
      const setScrollTop=top=>el.value.scrollTop=top
      return {setFilter,getFilters,clearFilter,clearSelection,getSelectionRows:()=>selection.value.slice(),toggleRowSelection,toggleAllSelection,toggleRowExpansion,setCurrentRow,sort,clearSort:()=>sort(null,null),
        scrollTo:options=>el.value.scrollTo(options),setScrollTop,setScrollLeft:left=>el.value.scrollLeft=left,scrollToRow:i=>setScrollTop(i*p.rowHeight),draw:()=>{
          const cols=columns(),{prop,order}=sortBy.value
          const fixed=(c,i)=>{
            const side=c.fixed==='right'?'right':flag(c.fixed)?'left':undefined
            return {'data-fixed':side,style:{width:px(c.width),minWidth:px(c.minWidth||c.width),textAlign:c.align,
              ...(side?{[side]:'var(--pin-'+i+',0px)'}:{})}}
          }
          const filtered=cols.filter(c=>Object.prototype.hasOwnProperty.call(filters.value,c.prop))
          const rows=(p.data||[]).filter(row=>filtered.every(c=>{
            const value=filters.value[c.prop]
            return c.filterMethod?c.filterMethod(value,row,c):row[c.prop]===value
          }))
          reserve=!!p.rowKey&&cols.some(c=>c.type==='selection'&&flag(c.reserveSelection))
          if(order){
            const compare=cols.find(c=>c.prop===prop)?.sortMethod||((a,b)=>String(a[prop]).localeCompare(String(b[prop]),undefined,{numeric:true}))
            rows.sort((a,b)=>compare(a,b)*(order==='ascending'?1:-1))
          }
          const start=virtual?Math.min(offset.value,Math.max(0,rows.length-1)):0
          const end=virtual?Math.min(rows.length,start+Math.ceil((parseFloat(p.height)||300)/p.rowHeight)+4):rows.length
          const header=cols.map((c,i)=>{
            const sorted=prop===c.prop&&order,allowed=rows.filter((r,j)=>!c.selectable||c.selectable(r,j))
            const title=c.slots?.header?.({column:c,$index:i})||s['header-cell']?.({column:c,columnIndex:i})||c.label
            return h('th',{'aria-sort':sorted||undefined,...fixed(c,i)},c.type==='selection'?[h('input',{type:'checkbox','aria-label':'全选',
              checked:!!allowed.length&&allowed.every(selected),indeterminate:allowed.some(selected)&&!allowed.every(selected),onChange:()=>toggleAllSelection(allowed)})]:
              [flag(c.sortable)?btn([title,glyph(sorted==='ascending'?'chevron-up':'chevron-down',14)],()=>sort(c.prop,!sorted?'ascending':sorted==='ascending'?'descending':null)):title,filterControl(c)])
          })
          const spacer=count=>count>0?h('tr',[h('td',{colspan:cols.length,style:{height:px(count*p.rowHeight),padding:0}})]):null
          const body=rows.slice(start,end).map((row,j)=>{
            const i=start+j,expand=cols.find(c=>c.type==='expand'),open=expanded.value.includes(id(row))
            return [h('tr',{class:{current:p.highlightCurrentRow&&current.value===row},style:virtual?{height:px(p.rowHeight)}:{},onClick:e=>{setCurrentRow(row);emit('row-click',row,e)}},
              cols.map((c,k)=>{
                const value=row[c.prop],scope={row,column:c,$index:i,rowData:row,cellData:value,rowIndex:i,columnIndex:k}
                let cell
                if(c.type==='selection')cell=[h('input',{type:'checkbox','aria-label':'选择第 '+(i+1)+' 行',checked:selected(row),disabled:c.selectable&&!c.selectable(row,i),onChange:()=>toggleRowSelection(row)})]
                else if(c.type==='index')cell=String(i+1)
                else if(c.type==='expand')cell=[btn(glyph(open?'chevron-down':'chevron-right'),()=>toggleRowExpansion(row),{'aria-expanded':open})]
                else cell=c.slots?.default?.(scope)||s.cell?.(scope)||[c.cellRenderer?.(scope)??c.formatter?.(row,c,value,i)??String(value??'')]
                return h('td',{...fixed(c,k),title:flag(c.showOverflowTooltip)?String(value):undefined,onClick:e=>emit('cell-click',row,c,e)},cell)
              })),open&&expand&&h('tr',[h('td',{colspan:cols.length},expand.slots?.default?.({row,$index:i}))])]
          })
          const sums=p.showSummary&&(p.summaryMethod?.({columns:cols,data:rows})||cols.map((c,i)=>i===0?'合计':rows.every(r=>typeof r[c.prop]==='number')?rows.reduce((n,r)=>n+r[c.prop],0):''))
          return root('table',{ref:el,style:{borderRadius:px(p.radius),width:px(p.width),height:px(p.height??(virtual?300:undefined)),maxHeight:px(p.maxHeight)},class:{stripe:p.stripe,border:p.border},
            onScroll:e=>{offset.value=Math.max(0,Math.floor(e.target.scrollTop/p.rowHeight)-2);emit('scroll',e)}},[
            h('table',[p.showHeader&&h('thead',[h('tr',header)]),h('tbody',[spacer(start),body,spacer(rows.length-end)]),sums&&h('tfoot',[h('tr',sums.map((x,i)=>h('td',fixed(cols[i]||{},i),String(x))))])]),
            !rows.length&&h('div',s.empty?.()||p.emptyText||t('empty')),s.append?.()])
        }}
    })
}
export const MuTable=table('Table',false),MuTableV2=table('TableV2',true)

function tree(name,virtual){
  return mu(name,'data:a nodeKey=id props:o showCheckbox:b checkStrictly:b defaultExpandAll:b defaultExpandedKeys:a defaultCheckedKeys:a filterNodeMethod:f highlightCurrent:b currentNodeKey:v height:n=260 itemSize:n=34 draggable:b',
    'default item empty','node-click check check-change current-change node-expand node-collapse node-drop',
    'filter(query) getNode(key) getCheckedKeys(leafOnly) setCheckedKeys(keys) getCheckedNodes() setCheckedNodes(nodes) setChecked(key,checked) getCurrentNode() getCurrentKey() setCurrentKey(key) setCurrentNode(node) getHalfCheckedKeys() getHalfCheckedNodes() setExpandedKeys(keys) scrollTo(offset) scrollToNode(key)',
    ({root,s,p,emit,t})=>{
      const el=ref(),query=ref(''),checked=ref([]),expanded=ref([]),current=ref(p.currentNodeKey),start=ref(0)
      const key=data=>data?.[p.props?.value||p.nodeKey]??data
      const build=()=>{
        const flat=[]
        function walk(items,parent){
          return (items||[]).map(data=>{
            const children=data[p.props?.children||'children']
            const node={data,key:key(data),label:data[p.props?.label||'label'],parent,level:(parent?.level||0)+1,isLeaf:!children?.length,disabled:data[p.props?.disabled||'disabled']}
            flat.push(node);node.children=walk(children,node)
            return node
          })
        }
        walk(p.data);return flat
      }
      const getNode=k=>build().find(n=>n.key===k)
      const getCheckedKeys=leaf=>build().filter(n=>(!leaf||n.isLeaf)&&checked.value.includes(n.key)).map(n=>n.key)
      const getCheckedNodes=()=>build().filter(n=>checked.value.includes(n.key)).map(n=>n.data)
      const half=n=>!p.checkStrictly&&!checked.value.includes(n.key)&&n.children.some(c=>checked.value.includes(c.key)||half(c))
      const getHalfCheckedKeys=()=>build().filter(half).map(n=>n.key)
      const getHalfCheckedNodes=()=>build().filter(half).map(n=>n.data)
      function update(keys){
        const values=new Set(keys),nodes=build()
        if(!p.checkStrictly){
          for(const n of nodes)if(!n.disabled&&values.has(n.parent?.key))values.add(n.key)
          for(const n of nodes.reverse())if(!n.isLeaf&&!n.disabled&&n.children.every(o=>values.has(o.key)))values.add(n.key)
        }
        checked.value=[...values]
      }
      function setChecked(k,yes){
        const values=new Set(checked.value),node=getNode(k)
        if(!node||node.disabled)return
        function visit(n){
          if(n.disabled)return
          if(yes)values.add(n.key);else values.delete(n.key)
          if(!p.checkStrictly)n.children.forEach(visit)
        }
        visit(node)
        if(!p.checkStrictly)for(let parent=node.parent;parent;parent=parent.parent)values.delete(parent.key)
        update([...values])
        emit('check-change',node.data,yes);emit('check',node.data,{checkedKeys:getCheckedKeys(),checkedNodes:getCheckedNodes(),halfCheckedKeys:getHalfCheckedKeys(),halfCheckedNodes:getHalfCheckedNodes()})
      }
      const setCurrentKey=k=>{current.value=k;emit('current-change',getNode(k)?.data)}
      const setExpandedKeys=keys=>expanded.value=keys.slice()
      const filter=q=>{query.value=q;start.value=0;if(el.value)el.value.scrollTop=0}
      function visible(){
        const rows=build(),q=query.value
        const match=n=>!q||(p.filterNodeMethod?p.filterNodeMethod(q,n.data,n):String(n.label).includes(q))||n.children.some(match)
        const shown=n=>!n.parent||expanded.value.includes(n.parent.key)&&shown(n.parent)
        return rows.filter(n=>q?match(n):shown(n))
      }
      watch(()=>[p.data,p.defaultExpandAll,p.defaultExpandedKeys],()=>setExpandedKeys(p.defaultExpandAll?build().map(n=>n.key):p.defaultExpandedKeys||[]),{immediate:true})
      watch(()=>[p.checkStrictly,p.defaultCheckedKeys],()=>update(p.defaultCheckedKeys||[]),{immediate:true})
      watch(()=>p.currentNodeKey,k=>current.value=k)
      const scrollTo=offset=>el.value.scrollTop=offset
      let dragged
      return {getNode,getCheckedNodes,getCheckedKeys,setCheckedKeys:update,setCheckedNodes:items=>update(items.map(key)),setChecked,getHalfCheckedKeys,getHalfCheckedNodes,
        setCurrentKey,getCurrentKey:()=>current.value,getCurrentNode:()=>getNode(current.value)?.data,setCurrentNode:data=>setCurrentKey(key(data)),filter,setExpandedKeys,scrollTo,
        scrollToNode:k=>scrollTo(Math.max(0,visible().findIndex(n=>n.key===k))*p.itemSize),draw:()=>{
          const rows=visible(),from=virtual?Math.min(start.value,Math.max(0,rows.length-1)):0,to=virtual?Math.min(rows.length,from+Math.ceil(p.height/p.itemSize)+4):rows.length
          return root('tree',{ref:el,role:'tree',style:virtual?{height:px(p.height)}:{},onScroll:e=>start.value=Math.max(0,Math.floor(e.target.scrollTop/p.itemSize)-2)},[
            !rows.length&&(s.empty?.()||t('empty')),h('div',{style:{paddingTop:px(from*p.itemSize),paddingBottom:px((rows.length-to)*p.itemSize)}},rows.slice(from,to).map(node=>{
              const {key:k,data,isLeaf}=node,open=expanded.value.includes(k)
              const expand=()=>{expanded.value=toggle(expanded.value,k);emit(open?'node-collapse':'node-expand',data,node)}
              return h('div',{role:'treeitem','aria-level':node.level,'aria-expanded':isLeaf?undefined:open,class:{selected:p.highlightCurrent&&current.value===k},style:{paddingLeft:px((node.level-1)*18),height:px(p.itemSize)},
                draggable:p.draggable,onDragstart:()=>dragged=data,onDragover:e=>p.draggable&&e.preventDefault(),onDrop:()=>{if(p.draggable&&dragged!==data)emit('node-drop',dragged,data)}},[
                isLeaf?h('i'):btn(glyph(open?'chevron-down':'chevron-right',14),expand,{'aria-label':node.label}),
                p.showCheckbox&&h('input',{type:'checkbox',indeterminate:half(node),checked:checked.value.includes(k),disabled:node.disabled,onChange:e=>setChecked(k,e.target.checked)}),
                btn((s.item||s.default)?.({node,data})||node.label,()=>{setCurrentKey(k);emit('node-click',data,node);if(!isLeaf)expand()})])
            }))])
        }}
    })
}
export const MuTree=tree('Tree',false),MuTreeV2=tree('TreeV2',true)
export const MuPagination=mu('Pagination','currentPage:n=1 pageSize:n=10 pageSizes:a total:n=0 pageCount:n pagerCount:n=7 layout=total,sizes,prev,pager,next showJumper:b=true background:b disabled:b hideOnSinglePage:b',
  'default','update:currentPage update:pageSize size-change current-change change prev-click next-click','',({p,s,root,emit,t})=>{
    const page=state(p,emit,1,'currentPage'),size=state(p,emit,10,'pageSize')
    const total=()=>Math.max(1,p.pageCount||Math.ceil(p.total/Math.max(1,size.value)))
    function go(n){
      if(!Number.isFinite(n))return
      n=Math.trunc(n)
      const next=Math.min(total(),Math.max(1,n))
      if(page.value!==next){page.value=next;emit('current-change',next);emit('change',next,size.value)}
    }
    watch([total,()=>page.value],()=>go(page.value),{immediate:true})
    return ()=>{
      const max=total(),i=page.value,count=Math.max(5,p.pagerCount)
      if(max===1&&p.hideOnSinglePage)return null
      const first=Math.max(2,Math.min(i-Math.floor((count-3)/2),max-count+2))
      const number=n=>btn(n,()=>go(n),{'aria-current':n===i?'page':undefined,disabled:p.disabled})
      const controls={
        total:()=>h('small',t('total')+' '+max+' 页'),slot:()=>s.default?.(),
        prev:()=>btn(glyph('chevron-left'),()=>{go(i-1);emit('prev-click',page.value)},{disabled:p.disabled||i<=1,'aria-label':'上一页'}),
        next:()=>btn(glyph('chevron-right'),()=>{go(i+1);emit('next-click',page.value)},{disabled:p.disabled||i>=max,'aria-label':'下一页'}),
        pager:()=>[number(1),first>2&&btn('…',()=>go(i-count+2),{disabled:p.disabled}),...Array.from({length:Math.min(count-2,Math.max(0,max-first))},(_,j)=>number(j+first)),first+count-2<max&&btn('…',()=>go(i+count-2),{disabled:p.disabled}),max>1&&number(max)],
        sizes:()=>h(MuSelect,{size:'small',modelValue:size.value,disabled:p.disabled,
          options:[...new Set([...(p.pageSizes||[10,20,50,100]),size.value])].sort((a,b)=>a-b).map(n=>({value:n,label:n+' 条/页'})),
          onChange:n=>{if(n===size.value)return;size.value=n;emit('size-change',n)
            if(page.value!==1)go(1);else emit('change',1,n)}}),
        jumper:()=>p.showJumper&&h('label',{class:'muui-jump'},['前往',h('input',{type:'number',min:1,max,value:i,disabled:p.disabled,
          onKeydown:e=>{if(e.key==='Enter')e.target.blur()},onChange:e=>{go(e.target.valueAsNumber);e.target.value=page.value}}),'页'])}
      const layout=p.layout.split(',').map(k=>k.trim())
      if(p.showJumper&&!layout.includes('jumper'))layout.push('jumper')
      const parts=[]
      for(let n=0;n<layout.length;){
        const key=layout[n]
        if(!['prev','pager','next','slot'].includes(key)){
          parts.push(controls[key]?.());n++;continue
        }
        const group=[]
        while(['prev','pager','next','slot'].includes(layout[n]))group.push(controls[layout[n++]]())
        parts.push(h('div',{class:'muui-pages'},group))
      }
      return root('pagination',{class:{background:p.background}},parts,'nav')
    }
  })
