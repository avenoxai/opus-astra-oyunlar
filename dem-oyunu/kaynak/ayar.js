// Oyunun bütün denge sayıları burada. Sahte oyuncularla ayarlandı.
export const AYAR={
  // Zaman
  pencere:18,enAzDongu:5,sarmaSure:1.35,
  yankiKoruma:1.3,yankiIstah:[.55,.85,1,1,1,1,1],yankiErime:.6,yankiVerim:1,olgunluk:1.2,calintiPay:.5,yankiSis:.06,kovalaHiz:.97,kovalaSure:2,denk:.035,gecSure:1.5,yankiKopar:.34,
  // Zincir
  zincirSure:1.15,zincirEn:3,zincirKazanc:.16,zincirTok:22,
  // Büyüğe asılmak: bu kadar sürede bir bu kadar çatlar
  asilSure:.8,asilGuc:.15,
  kirinti:.3,kirintiPay:.5,evPay:[2,2.4,1],
  // Asıl hedefi yutunca sonraki yere geçmek için alanın en çok kaç katı eklenir
  zaferPayi:[0,1.2,1.2,1.2,2.4,9,0],
  // Çekim ve fırlama
  kol:1.35,cekPay:.3,cekimAc:.2,dolumSure:.85,cekimYakar:2.3,cekimAgir:.42,
  tikSure:.38,yardim:.6,nisan:.8,firlat:13,atilmaSure:.42,firlatBedel:.05,enBuyukKat:3.2,
  // Rakipler: boy (sana göre), hız, ürkme uzaklığı, iştah, yutunca değeri
  rakip:{gel:11,ilkEk:5,atilHiz:2.6,kopar:.3,
    avci:{boy:1.28,hiz:.86,urk:3,istah:.5,deger:.8},
    obur:{boy:1.75,hiz:.42,urk:1.6,istah:.7,deger:.7},
    hirsiz:{boy:.62,hiz:.98,urk:3.4,istah:1.2,deger:1.6}},
  tramTur:13,ezik:.2,
  // Ay: çekim kolu (d0 katı), tek elin dayandığı sınır, çift elin hızı
  ayKol:1.5,ayTek:.45,ayCift:.5,ucusSure:3.6,buyukSarSure:7.5,geriBoy:.012,
  // Hareket
  hiz:4.1,hizUs:.25,agirlik:.21,
  // Açlık: alan her saniye bu oranda erir, küçükken ikinci terim büyür
  erime:.04,erimeKucuk:.0075,olum:.5,odaSure:36,nefesSure:2.6,dersSure:3,
  // Büyüme
  buyumeDur:.29,supurme:3.6,dalgaAgiz:1.2,dalgaPay:.12,
  gucUzak:3.6,gucSure:9,gucGec:1.1,
  // Bir eşyanın kütlesi, ait olduğu ölçeğin alanına göre
  besin:o=>{
    const O=[.075,.26,1.32,5.9,26,112,7e5];let i=O.length-1
    while(i&&o.esik<O[i]*.97)i--
    return .1*O[i]**2*Math.pow(o.esik/O[i],1.25)*(o.ana?3:1)
  }
}
// d0: ölçeğe girerkenki çap, d1: bir sonrakine geçiş. oda: gezilebilen alan.
// uzak: kameranın d0 cinsinden uzaklığı. Ölçek içinde sabit kalır, delik büyür.
export const OLCEK=[
  {ad:'Masa',dayan:27,d0:.075,d1:.215,uzak:11.4,egim:.66,orta:.22,ortaZ:.22,oda:[-.38,.38,-.38,.38],erime:1,bereket:0.58},
  {ad:'Bahçe',hedef:'tezgah',d0:.26,d1:1.08,rakip:['hirsiz'],uzak:12.5,egim:.60,oda:[-4.7,4.7,-7.3,3.2],erime:0.7,bereket:1.8},
  {ad:'Sokak',hedef:'tramvay',d0:1.32,d1:5.9,rakip:['avci','hirsiz'],uzak:12,egim:.62,orta:.4,oda:[-5.7,5.7,-108,3],erime:0.8,bereket:0.55},
  {ad:'Kıyı',hedef:'vapur',dayan:50,d0:5.9,d1:26,rakip:['avci','obur','hirsiz'],uzak:12,egim:.52,oda:[-150,150,-330,24],erime:0.85,bereket:0.68},
  {ad:'Haliç',hedef:'galata',dayan:50,d0:26,d1:112,rakip:['avci','obur','hirsiz'],uzak:12,egim:.50,oda:[-900,1000,-1800,900],erime:1.05,bereket:1.2},
  {ad:'Boğaz',hedef:'kopru',dayan:50,d0:112,d1:480,rakip:['avci','obur','hirsiz'],uzak:12,egim:.46,oda:[-1200,7600,-5200,1400],erime:.95,bereket:1.8},
  {ad:'Ay',hedef:'ay',d0:7e5,d1:2.9e6,ucus:true,bas:[4.1e6,3.37e6,1.4e6],uzak:11,egim:.42,oda:[1.2e6,1.2e7,-5.6e6,3.6e6],erime:0.9,bereket:1}
]
// Yutulunca adı söylenen yerler
export const YERLER={tezgah:'Simitçi',tramvay:'Tramvay',vapur:'Vapur',galata:'Galata Kulesi',galataKoprusu:'Galata Köprüsü',kiz:'Kız Kulesi',
  ayasofya:'Ayasofya',sultanahmet:'Sultanahmet',ortakoy:'Ortaköy',verici:'Çamlıca Kulesi',kopru:'Boğaz Köprüsü',ay:'Ay'}
export const GUCLER={
  // İlk altısı baştan açık, kalanlar her turdan sonra birer birer açılır.
  miknatis:{ad:'Mıknatıs',ne:'Ufaklar kendiliğinden gelir'},
  agiz:{ad:'Geniş ağız',ne:'Daha büyüğünü yutarsın'},
  firlak:{ad:'Fişek',ne:'Uzağa, ucuza fırlarsın'},
  kol:{ad:'Uzun kol',ne:'Uzaktan çekersin'},
  kirici:{ad:'Kırıcı',ne:'Çarptığın çabuk kırılır'},
  hizli:{ad:'Tez ayak',ne:'Hızlanırsın'},
  artci:{ad:'Artçı',ne:'Büyük lokma ufakları da getirir'},
  besle:{ad:'Obur geçmiş',ne:'Yankın daha çok semirir'},
  sabirli:{ad:'Sabırlı',ne:'Yavaş erirsin'},
  kaya:{ad:'Kaya gibi',ne:'Çekmek seni yormaz'},
  zincirci:{ad:'Zincirci',ne:'Zincirin uzun sürer'},
  kurma:{ad:'Uzun kurma',ne:'Daha geriye sararsın'}
}
