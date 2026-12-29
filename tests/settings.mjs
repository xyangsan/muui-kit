import {strict as assert} from 'node:assert'
import {examples} from '../site/examples.mjs'
import {components} from '../src/catalog.mjs'
import {propInfo} from '../src/prop-info.mjs'
import * as library from '../dist/index.js'

export async function settings(page,go){
  for(const example of examples){
    assert.doesNotMatch(example.template,/<(?:input|button|textarea|option|select|a|summary)\b/i,example.title)
  }
  let enums=0,pages=0,controls=0
  for(const key of new Set(examples.map(e=>e.page))){
    await go(key)
    const checked=await page.evaluate(()=>{
      const issues=[],all=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
      const widgets=all('.v-example :is(input,select,textarea,button,a),.v-api :is(input,select,textarea,button)')
      for(const el of widgets)if(el.tagName==='SELECT'||!el.closest('.muui'))issues.push(el.outerHTML.slice(0,60))
      for(const el of all('.mu-setting,.mu-settings')){
        if(el.scrollWidth>el.clientWidth+2)issues.push('Overflow '+el.className)
      }
      const result={}
      const api=document.querySelector('.v-api')
      for(const component of all('[data-spec]',api)){
        component.click()
        const name=component.dataset.spec
        const values=result[name]={}
        for(const tab of all('[data-tab]',api)){
          tab.click()
          for(const row of all('tbody tr',api)){
            const prop=row.dataset.apiKey
            if(!row.querySelector('p')?.textContent.trim())issues.push(name+'.'+prop+' missing description')
            if(row.querySelector('.v-type .muui-tag')?.textContent==='enum'){
              values[prop]=Object.fromEntries(all('.v-values>div',row).map(pair=>[
                pair.querySelector('dt').textContent,pair.querySelector('dd').textContent
              ]))
              if(row.lastChild.textContent!=='—'&&!row.querySelector('.is-default'))issues.push(name+'.'+prop+' invalid default')
            }
          }
        }
      }
      return {issues,result,count:all('.mu-setting [data-prop]').length}
    })
    controls+=checked.count
    assert.deepEqual(checked.issues,[],key)
    for(const component of components.filter(c=>c.page===key||(key==='button'&&c.page==='config'))){
      const expected={}
      for(const [prop] of library[component.name].spec.props){
        const info=propInfo(component.name,prop)
        if(info?.mode==='enum'){expected[prop]=info.values;enums++}
      }
      assert.deepEqual(checked.result[component.name],expected,component.name)
      pages++
    }
  }
  assert.equal(pages,components.length)
  console.log(pages+' component references, '+enums+' enums, '+controls+' example controls checked')

  await go('tooltip')
  const api=page.locator('.v-api')
  await api.locator('input').fill('上方靠左')
  assert.deepEqual(await api.locator('tbody tr').evaluateAll(rows=>rows.map(r=>r.dataset.apiKey)),['placement'])
  await api.locator('input').fill('enum')
  assert.equal(await api.locator('tbody tr').count(),4)
  await api.locator('.muui-clear').click()
  assert.equal(await api.locator('[data-api-key=placement] dt').count(),12)
  await page.setViewportSize({width:360,height:620})
  const direction=page.locator('.mu-setting [data-prop=placement]').first()
  await direction.locator('.muui-select').click()
  const panel=direction.locator('.muui-panel')
  assert.ok(await panel.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
  }))
  await direction.getByRole('option',{name:/bottom-end/}).click()
  assert.match(await page.locator('.v-example:not(.is-basic) pre').first().textContent(),/bottom-end/)
  await page.setViewportSize({width:1200,height:620})
  await go('icon')
  const area=page.locator('.mu-settings').filter({has:page.locator('[data-prop=name]')}).first()
  await area.getByRole('combobox').fill('camera')
  await area.getByRole('option',{name:'camera',exact:true}).click()
  await area.locator('.muui-palette>button').click()
  assert.ok(await area.locator('.muui-palette footer').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
  await page.keyboard.press('Escape')
  await go('timepicker')
  const example=page.locator('.v-example').filter({hasText:'固定时间段'})
  const time=example.locator('.v-live [role=combobox]')
  await time.click()
  assert.ok(await example.getByRole('option',{name:'08:00'}).isDisabled())
  await time.press('ArrowDown')
  await time.press('Enter')
  assert.equal(await example.locator('.mu-readout code').textContent(),'"10:00"')
  await example.locator('.v-live .muui-clear').click()
  assert.equal(await example.locator('.mu-readout code').textContent(),'""')
  await example.locator('[data-prop=disabled]').click()
  assert.ok(await time.isDisabled())
  await go('select')
  const toggle=page.locator('.v-items .v-disclosure')
  await toggle.click()
  assert.equal(await toggle.getAttribute('aria-expanded'),'false')
  assert.ok(await page.locator('[data-add-item]').isHidden())
  await toggle.click()
  assert.ok(await page.locator('[data-add-item]').isVisible())
  await page.setViewportSize({width:1400,height:890})
}
