import {bolge} from './veri.mjs'
import {build} from 'esbuild'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
const dir='deneme'
const ad=process.argv[2]||'index'
if(!/^[a-z0-9-]+$/.test(ad))throw Error('Geçersiz deneme adı')
const sonuc=await build({entryPoints:['kaynak/ana.js'],bundle:true,write:false,define:{__BOLGE__:JSON.stringify(await bolge())},minify:true,format:'iife',target:'es2021',legalComments:'none',loader:{'.glsl':'text'}})
// Görseller yalnız ilgili perdede tanımlı. Çizim veya oyun başlangıcı
// herhangi bir resmin çözümlenmesini beklemez.
const resimler=await Promise.all([
  ['#giris','uzak-gorsel','ikindi'],
  ['#giris,#sonuc','karakter-gorseli','tekir'],
  ['#sonuc','yakin-gorsel','gece']
].map(async ([secici,degisken,ad])=>{
  const veri=await readFile('kaynak/perde/'+ad+'.webp','base64').catch(hata=>{
    if(hata.code!=='ENOENT')throw hata
    console.warn('Eksik perde resmi:',ad)
  })
  if(!veri)return ''
  return secici+'{--'+degisken+':url("data:image/webp;base64,'+veri+'")}'
}))
const perde=(await readFile('kaynak/perde.css','utf8'))+'\n'+resimler.join('\n')
const ham=(await readFile('kaynak/sayfa.html','utf8')).replace('/* perde */',()=>perde)
const telif=await readFile('node_modules/three/LICENSE','utf8')
const kod=sonuc.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const belge=ham.replace('<!--kaynak-->',()=>'<script>/*!\n'+telif+'*/\n'+kod+'</script>')
if(ad==='--denetle'){
  const yayin=await readFile('oyun/index.html')
  if(!yayin.equals(Buffer.from(belge)))throw Error('Oyun ile kaynaklar farklı.')
  console.log('Yayımdaki oyun kaynaklardan birebir üretiliyor.')
}else{
  await mkdir(dir,{recursive:true})
  await writeFile(dir+'/.'+ad+'.html',belge)
  await rename(dir+'/.'+ad+'.html',dir+'/'+ad+'.html')
  console.log('Hazır · '+(Buffer.byteLength(belge)/1024).toFixed(1)+' KiB')
}
