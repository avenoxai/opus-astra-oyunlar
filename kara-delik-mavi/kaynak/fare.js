import {uyduKonumu} from './uzay.js'
import {yumusak,kaydir} from './bicim.js'

// Ekranın üst ortasına basılı tutulduğunda kullanıcı ileri bakmakta.
// Kıyıdaki geniş kamera kavislerini birer yön komutu gibi uygulama.
// Kenarlara gidince ve pusulayı tutturunca bakış yönünü yeniden kullan.
export function fareYonu(s,u,v,oran){
  const x=(u-s.hx)*oran,z=v-s.hy
  const a=s.kamera.don-s.rota,c=Math.cos(a),b=Math.sin(a)
  let ix=x*c+b*z,iz=z*c-b*x
  if(s.cap>6){
    const p=(u-.5)*oran,q=.58-v
    const mes=Math.hypot(x,z)
    const yon=Math.atan2(p,q)
    const aralik=yumusak(6,18,s.cap)
    const w=aralik*yumusak(1.12,.62,Math.abs(yon))*yumusak(.034,.153,mes)
    if(w>0){
      ix=kaydir(ix,.81*p,w)
      iz=kaydir(iz,-q,w)
    }
    if(s.sapma>.059&&s.hedef){
      const fark=s.hedef.aci-Math.atan2(p,.5-v)
      const etki=yumusak(.69,.148,Math.abs(Math.atan2(Math.sin(fark),Math.cos(fark))))*yumusak(.059,.6,s.sapma)
      ix=kaydir(ix,Math.sin(s.hedef.aci-a)*.214,etki)
      iz=kaydir(iz,-Math.cos(s.hedef.aci-a)*.214,etki)
    }
  }
  return [ix/.18,iz/.18]
}

// Dokunulan pikselin iki mercekte de bükülmeden önceki yerini bul.
// Diskin kendisine basmak ile arkasındaki bir nesneyi seçmek ayrıdır.
export function mercekAlti(s,u,v,oran){
  const etki=1-.48*yumusak(.12,.96,s.cap)-.52*yumusak(4820,132000,s.cap)
  let a=u,b=v
  for(let i=0;i<2;i++){
    const R=i?s.er:s.hr
    if(!(R>0))continue
    const x=(u-(i?s.ex:s.hx))*oran,y=v-(i?1-s.ey:s.hy)
    const r=Math.hypot(x,y)/R
    if(r<1.17)return null
    const l=(1.39+2.64*etki)/r*Math.exp(-.128*(r-1)-.46*etki*yumusak(3.22,6.54,r))
    const k=(.081+.153*etki)*Math.exp(1-r)*(i?-.87:1)
    a+=(-x*l+y*k)/(oran*r)
    b+=(-y*l-x*k)/r
  }
  return [a,b]
}

// Suya, tabliyeye ve kulenin ucuna aynı yükseklikteymiş gibi basılmaz.
// Yalnız sıradaki görünür hedefe değen dokunuşu tabanına yönelt.
export function dokunulan(s,o,motor,u,v,oran){
  if(!o||o.bas!==Infinity||!motor.yansit||s.tutus>=0&&s.dalga<0)return null
  if(s.cap<.46*o.esik||Math.hypot(s.x-o.x,s.z-o.z)>17*s.cap)return null
  const ekran=mercekAlti(s,u,v,oran)
  if(!ekran)return null
  const [a,b]=ekran
  const {sin,cos,hypot}=Math
  function yakin(x,y,z,r){
    const [p,q,d]=motor.yansit(x,y,z)
    return d>=-1&&d<=1&&hypot((p-a)*oran,q-b)<r
  }
  const {x,y,z}=o
  const yer={x,z}
  switch(o.ad){
    case 'bardak':
      for(const h of [.016,.047,.078])if(yakin(s.cx,s.cy+h,s.cz,.064))return yer
      break
    case 'tezgah':
      if(yakin(x,y+1.05,z,.069))return yer
      break
    case 'tramvay':
      for(const l of [-2.84,0,2.84])if(yakin(x,y+1.48,z+l,.076))return yer
      break
    case 'vapur':
      for(let l=-22;l<=22;l+=5.5)if(yakin(x+sin(o.a)*l,y+6,z+cos(o.a)*l,.067))return yer
      break
    case 'galata':
      for(let h=5;h<=65;h+=6)if(yakin(x,y+h,z,.052))return yer
      break
    case 'kopru':
      for(let l=-720;l<=720;l+=60){
        if(yakin(x+cos(o.a)*l,y+65,z-sin(o.a)*l,.043))return yer
      }
      for(const l of [-537,537])if(yakin(x+cos(o.a)*l,y+131,z-sin(o.a)*l,.047))return yer
      break
    case 'kusak':{
      const p=uyduKonumu(s,o)
      if(yakin(p.x,p.y,p.z,.067)||yakin(p.sx,p.sy,p.sz,.059)||yakin(x,y,z,.086))return yer
      break
    }
    case 'ay':
      if(yakin(x,y,z,Math.min(.32,.043+s.hr*o.boy/s.cap)))return yer
      break
  }
  return null
}
