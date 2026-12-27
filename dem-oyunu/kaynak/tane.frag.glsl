in vec2 uv;
in vec4 renk;
flat in int mal;
in float tohum;
out vec4 cikti;
void main(){
  float a=renk.a;
  vec3 c=renk.rgb;
  float r=dot(uv,uv);
  if(mal==27){
    // Sıcak çekirdeğin gerisindeki iz, uca doğru incelip kızarır.
    float u=.5+.5*uv.x;
    float y=abs(uv.y-.84*tohum*u*(1.-u));
    float oz=1.-smoothstep(.046+.17*u,.46+.427*u,y);
    float fil=1.-smoothstep(.19,1.,y);
    float sol=smoothstep(.0,.641,u)*(1.-smoothstep(.744,1.,u));
    a*=sol*(.844*oz+.156*fil);
    float mavi=smoothstep(.37,.62,c.b/(c.b+c.r+.0001));
    vec3 uc=mix(vec3(1.,.36,.064),vec3(.21,.51,1.),mavi);
    c*=mix(uc,vec3(1.14,1.21,1.53),u*u);
  }else if(mal==29){
    // Yaprak: iki ucu sivri, ortasında açık damar.
    float yar=.66*(1.-uv.x*uv.x)+.001;
    a*=1.-smoothstep(.78,1.,abs(uv.y)/yar);
    c*=.62+.62*smoothstep(-.7,.7,uv.y+.35*uv.x)+.34*exp(-70.*uv.y*uv.y);
  }else if(mal==30){
    a*=smoothstep(1.,.15,r);
    c*=.8+.5*exp(-6.*r);
  }else if(mal==31){
    a*=max(0.,1.-r)*max(0.,1.-r);
    c*=1.+3.2*exp(-9.*r);
  }else if(mal==24){
    a*=exp(-4.86*r)*(1.-smoothstep(.58,1.,r));
  }else if(mal==17){
    a*=1.-smoothstep(.81,1.,r);
    vec2 spec=uv+vec2(.26,.37);
    float kenar=pow(max(.0,1.-r),2.);
    float yansima=exp(-36.*dot(spec,spec));
    c*=.188+.95*(1.-kenar);
    c+=vec3(5.6,4.84,3.41)*yansima;
    c+=vec3(1.6,.94,.44)*exp(-121.*(r-.71)*(r-.71))*max(.0,.49-uv.y*.4);
    c+=vec3(1.47,.47,.112)*smoothstep(.25,.92,r)*max(.0,uv.x+.28);
  }else if(mal==18){
    vec2 st=uv*2.3+vec2(tohum*89.-zaman*1.86,tohum*317.);
    float g=gur(st)*.46+gur(st*2.75)*.36+gur(st*6.57)*.28;
    a*=max(0.,1.-r)*smoothstep(.31,.92,g);
    c*=.31+g*1.28;
  }else if(mal==16){
    vec2 st=uv*2.72+vec2(tohum*739.,tohum*237.+zaman*.18);
    float p=gur(st)+.61*gur(st*2.04)+.32*gur(st*4.52)+.143*gur(st*9.86);
    float alan=1.-r+.45*(p-1.);
    a*=smoothstep(.04,1.13,alan);
    c*=.44+.59*p;
  }else if(mal==15||mal==23){
    a*=max(.0,1.-r);
  }else if(mal==28){
    vec2 st=uv*1.46+vec2(tohum*53.,.44*zaman);
    float f=gur(st)+.51*gur(st*2.12)+.26*gur(st*5.33)+.13*gur(st*11.82);
    a*=smoothstep(.0,1.26,1.-r+.79*(f-.91))*(1.-smoothstep(.61,1.,r));
    c*=.79+.41*f;
    c+=vec3(.49,.32,.18)*smoothstep(.21,1.,r);
  }else if(mal==10||mal==13){
    float sis=gur(uv*1.5+vec2(tohum*73.+zaman*.39,-zaman*1.9));
    a*=max(0.,1.-r)*smoothstep(.14,.82,sis);
  }else if(mal==14||mal==11||mal==12||mal==4){
    a*=max(.0,1.-r);
  }else if(mal==5){
    a*=1.-smoothstep(.72,1.,r);
    c+=vec3(2.,1.23,.83)*exp(-31.*dot(uv+vec2(.3,.45),uv+vec2(.3,.45)));
    c*=.72+r*1.27;
  }else{
    float z=abs(uv.y)*.74+abs(uv.x*.47+uv.y*.14);
    a*=1.-smoothstep(.64,.86,z);
    c*=.49+smoothstep(.0,.04,uv.y+uv.x*tohum)*.85;
  }
  cikti=vec4(c,a);
}
