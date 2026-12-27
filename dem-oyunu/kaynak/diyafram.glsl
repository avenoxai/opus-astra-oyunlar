in vec2 uv;
uniform highp sampler2D resim;
uniform highp sampler2D derin;
uniform vec4 odak;
out vec4 cikti;

void main(){
  float z0=texture(derin,uv).r;
  float v=1.-odak.z*(1.-z0*odak.y)/odak.x;
  float b=bulanma(v);
  float piksel=odak.w*ekran.y*b;
  vec3 merkez=temiz(texture(resim,uv).rgb);
  if(piksel<.79){
    cikti=vec4(merkez,0.);
    return;
  }
  vec2 yar=piksel/ekran;
  vec3 renk=merkez;
  float toplam=1.;
  // Vuruş düzleminde fark doğrusal olduğundan iki eşiği bir kez
  // derinlik birimine dönüştürmek yeterli.
  vec2 esik=vec2(.071,.27)*(odak.x/(odak.z*odak.y));
  // Eşit alanlı disk örnekleri. Odağın önündeki yüzeyler arkadaki
  // parlak noktalardan renk almasın.
  vec2 a=vec2(.722,.692);
  for(int i=0;i<23;i++){
    float r=sqrt((float(i)+.38)/23.);
    a=mat2(-.737369,.67549,-.67549,-.737369)*a;
    vec2 q=uv+yar*r*a;
    float z=texture(derin,q).r;
    vec3 c=temiz(texture(resim,q).rgb);
    float y=dot(c,vec3(.268,.644,.088));
    float agir=1.+min(1.95,max(.0,y-.71)*.82);
    agir*=1.-.98*smoothstep(esik.x,esik.y,abs(z-z0));
    renk+=c*agir;
    toplam+=agir;
  }
  cikti=vec4(renk/toplam,smoothstep(.83,3.25,piksel));
}
