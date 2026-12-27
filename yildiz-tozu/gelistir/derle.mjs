import { build } from 'esbuild'
import path from 'node:path'
import fs from 'node:fs'
const girdi=process.argv[2] || 'gelistir/ana.js'
const ad=process.argv[3] || 'deneme/index.html'
const son=process.argv.includes('--son')
const der=await build({entryPoints:[girdi],format:'iife',target:['es2021'],bundle:true,logLevel:'warning',
  minify:true, write:false, legalComments:'none',
  loader:{'.bin':'binary','.m4a':'binary','.wav':'binary','.mp3':'binary','.svg':'dataurl','.webp':'dataurl','.png':'dataurl','.jpg':'dataurl'},
  define:{'process.env.TEB_DIL':'"tr"','process.env.NODE_ENV':'"production"'}})
const js=der.outputFiles[0].text.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--')
const bildirim=['referans/tebesir/LICENSE','node_modules/three/LICENSE'].map(x=>fs.readFileSync(x,'utf8')).join('\n')
const html=`<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,height=device-height,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<link rel="icon" href="data:,"><title>Yıldız tozu</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
html,body{padding:0;margin:0;width:100%;height:100%;overflow:hidden;background:#091112;color:#f4e7c9;touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none}
canvas#tahta{display:block;position:fixed;inset:0;margin:auto;width:100%;height:100%;max-width:250vh;max-height:270vw;touch-action:none;outline:none;cursor:none}
#bekle{position:fixed;inset:0;display:grid;place-content:center;background:radial-gradient(ellipse at 41% 47%,#28332b,#0b1617);transition:opacity .42s;pointer-events:none}
#bekle svg{width:8vmin;height:8vmin;opacity:.7;animation:soluk 1s infinite alternate ease-in-out}
@keyframes soluk{to{transform:scale(.79);opacity:.25}}
</style></head>
<body>
<canvas id="tahta" aria-label="Yıldız tozu"></canvas>
${girdi==='gelistir/ana.js'||girdi==='deneme/sahne.js'||girdi==='gelistir/olc.js'?'<div id="bekle"><svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 4Q53 47 86 50Q53 53 50 96Q47 53 14 50Q47 47 50 4Z"/></svg></div>':''}
<script>${js}</script>
<!--\n${bildirim}\n-->
</body></html>`
if(Buffer.byteLength(html)>60000000) throw Error('Dosya 60 MB sınırını aştı.')
fs.mkdirSync(path.dirname(ad),{recursive:true})
fs.writeFileSync(ad+'.hazirlaniyor',html)
fs.renameSync(ad+'.hazirlaniyor',ad)
console.log(ad,(Buffer.byteLength(html)/1e6).toFixed(3),'MB')
