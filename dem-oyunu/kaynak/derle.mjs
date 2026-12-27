// node kaynak/derle.mjs [çıktı.html] [--ek deneme.js]  -> her şeyi içine gömülü tek sayfa
// --ek yalnız denemelerde: sayfadan önce çalışan betik (istenen ölçeği açmak, kendi kendine oynatmak için)
import {bolge} from './veri.mjs'
import {build} from 'esbuild'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
import path from 'node:path'
const ekI=process.argv.indexOf('--ek'),ek=ekI>0?process.argv[ekI+1]:''
const cikti=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'deneme/aday.html'
let on=''
if(ek){const e=await build({entryPoints:[ek],bundle:true,write:false,format:'iife',target:'es2021'});on='<script>'+e.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'}
const sonuc=await build({entryPoints:['kaynak/ana.js'],bundle:true,write:false,define:{__BOLGE__:JSON.stringify(await bolge()),...(ek?{}:{DENE:'undefined'})},minify:!process.argv.includes('--okunur'),format:'iife',target:'es2021',legalComments:'none',loader:{'.glsl':'text','.webp':'dataurl'},logLevel:'warning'})
const ham=await readFile('kaynak/sayfa.html','utf8')
const telif=await readFile('node_modules/three/LICENSE','utf8')
const kod=sonuc.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const belge=ham.replace('<!--kaynak-->',()=>on+'<script>/*!\n'+telif+'*/\n'+kod+'</script>')
await mkdir(path.dirname(cikti),{recursive:true})
await writeFile(cikti+'.gecici',belge);await rename(cikti+'.gecici',cikti)
console.log(cikti,(Buffer.byteLength(belge)/1048576).toFixed(2)+' MB')
