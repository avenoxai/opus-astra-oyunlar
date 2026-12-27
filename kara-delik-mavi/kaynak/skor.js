// Kimlikler ve zamanlar da fizik geçmişinde. Bir nesne geri dönünce
// hem puan hem de o an gösterilen kazanç eski değerini alır.
export const ilkSkor={
  skor:0,odul:0,odulAni:-9,seri:0,seriAni:-9,sonNesne:-9
}
const ozel=[
  null,['Çay bardağı',25],['Masa',50],['Tramvay',100],['Vapur',200],
  ['Galata Kulesi',350],['Boğaz Köprüsü',500],['Birleşme',750],
  ['İstanbul',1000],['Bulutlar',1250],['Yörünge',1500],['Ay',2500]
]
const sira={bardak:1,masa:2,tramvay:3,vapur:4,galata:5,kopru:6,birlesme:7,istanbul:8,bulut:9,kusak:10,ay:11}
export const ayPuani=ozel[sira.ay][1]
function kazan(s,no){
  s.skor+=ozel[no][1]
  s.odul=no
  s.odulAni=s.t
}
export function sonuclariPuanla(s,ay){
  if(s.dalga===s.t&&!s.kayip)kazan(s,sira.birlesme)
  if(s.t-ay.bas>=ay.sure&&s.odul!==sira.ay)kazan(s,sira.ay)
}
export function puanla(s,o){
  // Ay'ın son parçasını bekle. Çekim sürerken henüz zafer yok.
  if(o.ad==='ay')return
  const no=o.ana&&sira[o.ad]
  if(no){kazan(s,no);return}
  s.skor++
  if(s.t-s.seriAni>.82){
    s.seri=0
    s.seriAni=s.t
  }
  s.seri++
  s.sonNesne=s.t
}
export function kazanc(s){
  if(s.t-s.odulAni<1.52)return ozel[s.odul]
  return null
}
