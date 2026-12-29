// Render the README cover with the same components and styles shipped in the package.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'

const bundle = await build({
  stdin: {
    contents: `
      import { createApp } from 'vue'
      import MuUI from './dist/index.js'
      createApp({}).use(MuUI).mount('#kit')
    `,
    resolveDir: process.cwd()
  },
  alias: { vue: 'vue/dist/vue.esm-bundler.js' },
  bundle: true,
  write: false,
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
  }
})
const browser = await chromium.launch({ channel: process.env.MU_BROWSER || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1040, height: 344 }, deviceScaleFactor: 1.5 })
  const logo = readFileSync('muui-kit.png').toString('base64')
  await page.setContent(`
    <style>
      body { margin:0; font:16px "Segoe UI",sans-serif; color:#16243a }
      #kit { height:100vh; display:flex; align-items:center; justify-content:space-between; padding:0 64px;
        background:radial-gradient(ellipse at 90% 98%,#c5d7ff,transparent 56%),
          radial-gradient(ellipse at 6% 8%,#fff4de,transparent 50%),#f0f6ff }
      header,.line,footer { display:flex; align-items:center; gap:14px }
      header { font-weight:750; letter-spacing:-3px; font-size:58px }
      header img { width:70px; height:70px; object-fit:contain }
      p { font-size:23px; color:#40526d; letter-spacing:-.4px; margin:14px 0 27px }
      footer { font-weight:600; font-size:16px; color:#355478; gap:9px }
      footer span { margin-right:12px }
      article { width:328px; background:#fff; padding:26px; border-radius:24px;
        box-shadow:0 18px 45px -18px #264e9255,0 1px 3px #4052700d }
      .line { justify-content:space-between; gap:10px; margin-bottom:17px; font-weight:500 }
      .line:last-child { margin:22px 0 0; justify-content:flex-end }
      strong { font-size:20px; letter-spacing:-.5px }
      .track { margin:0 0 22px; padding-bottom:22px; border-bottom:1px solid #edf0f6 }
    </style>
    <main id="kit">
      <section>
        <header><img src="data:image/png;base64,${logo}">MuUI Kit</header>
        <p>Desktop UI components for Vue 3</p>
        <footer>
          <mu-icon name="layers" :size="19"></mu-icon><span>TypeScript</span>
          <mu-icon name="sliders" :size="19"></mu-icon><span>Themes</span>
          <mu-icon name="box" :size="19"></mu-icon><span>Icons</span>
        </footer>
      </section>
      <article>
        <div class="line"><strong>Workspace</strong><mu-tag type="success" round>Connected</mu-tag></div>
        <div class="track"><mu-progress :percentage="72" :shimmer="false"></mu-progress></div>
        <div class="line"><span>Sync automatically</span><mu-switch :model-value="true"></mu-switch></div>
        <div class="line"><mu-button>Cancel</mu-button><mu-button type="primary" icon="check">Save changes</mu-button></div>
      </article>
    </main>`)
  await page.addStyleTag({ path: 'dist/style.css' })
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  await page.waitForSelector('.muui-button', { timeout: 3000 })
  await page.evaluate(() => document.fonts.ready)
  mkdirSync('docs', { recursive: true })
  await page.screenshot({ path: 'docs/cover.png', animations: 'disabled' })
} finally {
  await browser.close()
}
