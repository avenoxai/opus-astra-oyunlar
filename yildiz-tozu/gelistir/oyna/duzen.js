import { kis, kar } from './matematik.js'
import {geceKur} from './gece.js'
// Koordinatların birimi görünür alan yüksekliğinin binde biri.
// Ekran daralırken gök cisimlerinin boyu, uzun vuruşlar ve hız da daralır.
export const isim=['Yıldız tozu','İki yaka','Kara bulut','Bir nefes','Öteki uç','Tersine','Son ışık']
export function duzen(W,i=0,gece=false) {
  const H=1000, olcek=kis(W/1030,.48,1.1), dik=W<1080
  const yer=(u,y,r=0)=>({x:W*u,y,r:r*olcek})
  const kaynak=yer(dik?.229:.216,dik?302:317,54)
  const ay=yer(dik?.753:.758,dik?699:667,90)
  const uc={x:kaynak.x-.047*W, y:kaynak.y+(dik?82:118)}
  const son={x:ay.x-ay.r*.81, y:ay.y-ay.r*.51}
  const kilavuz=t=>({x:kar(uc.x,son.x,t),y:kar(uc.y,son.y,t)+Math.sin(t*Math.PI)*23*olcek})
  const kalin=(i===0?9.1:7.2)*olcek
  const d={i,ad:isim[i],W,H,olcek,dik,kaynak,ay,uc,son,kilavuz,kalin,yon:1,yildizlar:[],engeller:[],hedef:1890}
  const ata=(a,b,ys,hedef=1910)=>{
    d.kaynak=yer(...a,43)
    d.ay=yer(...b,dik?80:74)
    d.yildizlar=ys.map(([x,y])=>yer(x,y,31))
    d.hedef=hedef
  }
  if(i===1) {
    ata([.795,188],[.225,562],[[.699,333],[.515,417],[.343,489]])
    d.soz='Yıldızları yak'
    d.kilavuz=t=>({x:W*(.852-.585*t),y:275+257*t+sinpi(t)*17})
  }
  if(i===2) {
    ata([.18,172],[.79,580],[[.244,324],[.503,499],[.69,550]],1910)
    d.engeller.push({...yer(.475,306,Math.min(126,W*.104/olcek)),tur:'bulut',oran:1.53})
    d.kilavuz=t=>({x:W*(.134+.616*t),y:239+337*t+76*sinpi(t)})
  }
  if(i===3) {
    ata([.158,327],[.819,306],[[.306,538],[.508,540],[.70,211]],1510)
    d.akis={...yer(.515,628,54),tur:'nefes'}
    d.yildizlar[2].tur='nefes'
    d.kilavuz=t=>({x:W*(.122+.392*t),y:442+155*t+22*sinpi(t)})
  }
  if(i===4) {
    ata([.135,298],[.872,467],[[.228,590],[.705,339],[.803,384]],1390)
    // Dar ekranda bir parmak genişliği, iki kapı arasındaki mesafenin
    // daha büyük bir kısmını kaplar. Görünen halka ile çekim alanı aynı.
    const dar=gece?0:kis((816-W)/285)
    d.kapi=[yer(.302,710,dik?77*(1+.24*dar):62),yer(.628,181,dik?73:62)]
    d.ay.r*=1+.19*dar
    d.yildizlar[1].tur='kapi'
    d.devi=yer(.469,514,164)
    d.kilavuz=t=>({x:W*(.09+.206*t),y:425+263*t+8*sinpi(t)})
    d.ikinci=t=>({x:W*(.59+.256*t),y:284+160*t+13*sinpi(t)})
  }
  if(i===5) {
    ata([.825,822],[.167,254],[[.727,621],[.502,491],[.29,363]],1590)
    d.yon=-1
    d.kara=yer(.341,763,104)
    d.kilavuz=t=>({x:W*(.878-.67*t),y:722-431*t-8*sinpi(t)})
  }
  if(i===6) {
    ata([.5,117],[.124,684],[[.264,480],[.5,218],[.739,472]],1710)
    d.es=yer(.876,684,dik?80:74)
    d.kara=yer(.5,513,123)
    d.kilavuz=t=>({x:W*(.156+.688*t),y:221+Math.abs(t*2-1)*416-31*sinpi(Math.abs(t*2-1))})
  }
  if(gece)geceKur(d)
  d.aylar=d.es?[d.ay,d.es]:[d.ay]
  return d
}
function sinpi(t){return Math.sin(Math.PI*t)}
