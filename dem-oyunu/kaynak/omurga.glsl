// Güverte ve omurgadan ayrılan su aynı yalpa eğrisini örnekler.
// Bileşenler yalpa, baş-kıç vurma, sapma, su üstü yüksekliği.
vec4 omurga(float t,float tut,float boy){
  float yuklen=tut*tut;
  float devir=smoothstep(.0,.345,t);
  float surt=smoothstep(.024,.417,t);
  float b=sin(3.14159*smoothstep(.0,.63,t));
  float sarkma=boy*(.18+.166*abs(boy))*surt;
  float egil=.084*yuklen+.373*devir-sarkma;
  float yat=-.129*yuklen-.211*b;
  float don=.062*yuklen+.618*smoothstep(.0,.54,t);
  float kat=yuklen*1.16+.37*sin(3.141593*tut)+b*8.41;
  return vec4(yat,egil,don,kat);
}
