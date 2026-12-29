import {chromium} from 'playwright-core'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {source} from '../site/source.mjs'
import {examples} from '../site/examples.mjs'

export async function minimum(consumer){
  const read=file=>new TextDecoder('utf8',{fatal:true}).decode(readFileSync(join(consumer,'node_modules',file)))
  const browser=await chromium.launch({channel:process.env.MU_BROWSER||'chrome',headless:true})
  try{
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,200))})
    page.setDefaultTimeout(2200)
    await page.setContent('<div id="app"></div>')
    await page.addScriptTag({content:read('vue/dist/vue.global.js')})
    await page.addStyleTag({content:read('muui-kit/dist/style.css')})
    await page.addScriptTag({content:'window.lib = (function(module,require){'+read('muui-kit/dist/index.cjs')+'\nreturn module.exports})({exports:{}},()=>Vue)'})
    assert.equal(await page.evaluate(()=>Vue.version),'3.0.0')
    const readme=read('muui-kit/README.md')
    const snippets=Array.from(readme.matchAll(/```vue\n([\s\S]*?)\n```/g),([,raw])=>({
      raw,template:raw.split('<template>')[1].split('</template>')[0],title:'README example'
    }))
    assert.ok(snippets.length>=2,'Missing README examples')
    const variants=examples.flatMap(demo=>[true,'options'].map(mode=>({...demo,mode})))
    for(const demo of [...snippets,...variants]){
      const raw=demo.raw??source(demo,{},false,demo.mode)
      if(demo.mode==='options')demo.template=raw.slice(raw.indexOf('<template>')+10,raw.lastIndexOf('</template>'))
      const js=raw.split('<script>')[1].split('</script>')[0]
        .replace(/import (.+) from ['"]vue['"]/g,'const $1 = Vue')
        .replace(/import (.+) from ['"]muui-kit['"]/g,'const $1 = lib')
        .replace("import 'muui-kit/style.css'",'')
        .replace('export default','const view =')
      await page.addScriptTag({content:'{ window.demoApp?.unmount();'+js+'\nview.template = '+JSON.stringify(demo.template)+';window.demoApp=Vue.createApp(view);demoApp.mount("#app") }'})
      assert.deepEqual(errors.slice(0,3),[],demo.title+': '+errors.slice(0,3))
      assert.ok(await page.locator('#app > *').count(),demo.title+': '+errors.slice(-2))
      if(demo.raw && demo.template.includes('Save')){
        const save=page.getByRole('button',{name:'Save'})
        assert.ok(await save.isDisabled())
        await page.locator('#app input').fill('MuUI')
        await save.click()
        await page.getByText('Saved MuUI',{exact:true}).waitFor()
        await page.evaluate(()=>window.lib.toast.closeAll())
        await page.click('#app .muui-clear')
        assert.ok(await save.isDisabled())
      }
      if(demo.title==='输入与清空'){
        await page.locator('#app input').fill('3.0.0')
        await page.click('#app .muui-clear')
        assert.equal(await page.locator('#app input').inputValue(),'')
      }
      if(demo.title==='分组与多选'){
        await page.click('.muui-select')
        await page.getByRole('option',{name:'交互设计'}).click()
        assert.equal(await page.locator('.muui-tag').count(),3)
      }
      if(demo.title==='可点击步骤'){
        await page.getByRole('button').nth(1).click()
        assert.match(await page.locator('[aria-current="step"]').innerText(),/设置\s*检查选项/)
      }
      if(demo.title==='列筛选与自定义排序'){
        await page.locator('.muui-column-filter .muui-select').click()
        await page.getByRole('option').nth(2).click()
        assert.equal(await page.locator('tbody tr').count(),1)
        await page.getByText('清除筛选').click()
        assert.equal(await page.locator('tbody tr').count(),3)
      }
      if(demo.title==='调整抽屉宽度'){
        await page.locator('#app button').click()
        await page.locator('.muui-handle').focus()
        await page.keyboard.press('ArrowLeft')
        await page.locator('.muui-drawer').filter({hasText:'390 px'}).waitFor()
        await page.keyboard.press('Escape')
        await page.locator('.muui-drawer').waitFor({state:'hidden'})
      }
      if(demo.title==='动态增删表单项'){
        await page.getByText('添加',{exact:true}).click()
        await page.getByText('校验',{exact:true}).click()
        await page.locator('.muui-error').nth(1).waitFor()
        await page.getByText('清除提示').click()
        assert.equal(await page.locator('.muui-error').count(),0)
      }
      if(demo.title==='标题模板与切换'){
        await page.getByRole('tab').nth(1).click()
        assert.match(await page.getByRole('tabpanel').innerText(),/资源/)
      }
    }
    assert.deepEqual(errors.slice(0,5),[])
    console.log('Vue 3.0.0 browser: '+variants.length+' rendered, input / select / tabs / steps / table / drawer / form passed')
  }finally{await browser.close()}
}
