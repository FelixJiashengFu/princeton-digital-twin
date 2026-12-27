// Interior finishes. Texture and light samples stay in metres across differently
// scaled instances, e.g. the grain on a bookcase and on a narrow shelf edge.
const DETAIL_NOISE = `
float atlasRand(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float atlasNoise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(atlasRand(i),atlasRand(i+vec2(1,0)),f.x),
     mix(atlasRand(i+vec2(0,1)),atlasRand(i+vec2(1)),f.x),f.y);
}
float atlasSeam(vec2 p,float thickness){
  vec2 fw=max(fwidth(p),vec2(.0001));
  vec2 f=abs(fract(p+.5)-.5);
  vec2 d=(1.-smoothstep(vec2(thickness*.32),vec2(thickness)+fw*.6,f))*(1.-smoothstep(vec2(.08),vec2(.5),fw));
  return max(d.x,d.y);
}`;
function localShader(mat,key,code,uniforms={},header='') {
  mat.customProgramCacheKey=()=>key;
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uniforms);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 detailPosition,detailNormal;')
      .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
        vec4 detailP=vec4(transformed,1.);
        vec3 detailN=normal;
        #ifdef USE_INSTANCING
          detailP=instanceMatrix*detailP;
          mat3 basis=mat3(instanceMatrix);
          detailN=basis*(normal/max(vec3(.000001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
        #endif
        detailNormal=mat3(modelMatrix)*detailN;
        detailPosition=(modelMatrix*detailP).xyz;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 detailPosition,detailNormal;\n'+DETAIL_NOISE+'\n'+header)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 wp=detailPosition;
        vec3 face=normalize(detailNormal+vec3(1e-9));
        vec2 surf=abs(face.y)>.68?wp.xz:vec2(dot(wp.xz,normalize(vec2(face.z,-face.x)+vec2(1e-6))),wp.y);
        `+code);
  };
}
function roomFinishes(info,light) {
  const {w,d,h,bays,type}=info;
  const stoneFloor=['chapel','council','gallery','chemistry','science','lobby','astronomy'].includes(type);
  const oak=`
    vec2 wood=surf*vec2(1.7,26.);
    wood.y+=.52*sin(wood.x*.9+wood.y*.24)+.36*atlasNoise(wood*.65);
    float grain=.62*atlasNoise(wood)+.38*atlasNoise(wood*vec2(1.9,4.6));
    diffuseColor.rgb*=.79+.42*grain;`;
  const limestone=`
    vec2 p=surf*vec2(1.25,2.3);p.x+=.5*mod(floor(p.y),2.);
    diffuseColor.rgb*=.82+.15*atlasRand(floor(p))+.14*atlasNoise(surf*14.);
    diffuseColor.rgb*=1.-.24*atlasSeam(p,.022);`;
  const marble=`
    vec2 m=surf*vec2(1.13,.73);
    float n=atlasNoise(m*4.)+.35*atlasNoise(m*15.)+.12*atlasNoise(m*48.);
    float v=abs(sin(m.x*3.+m.y*4.+n*2.));
    diffuseColor.rgb*=.92+.096*n-.17*(1.-smoothstep(.02,.14,v));`;
  const stone=`
    vec2 p=surf*.96;
    diffuseColor.rgb*=.90+.15*atlasRand(floor(p))-.28*atlasSeam(p,.012);`+marble;
  const plank=`
    vec2 p=wp.zx*vec2(.42,5.6);p.x+=atlasRand(vec2(floor(p.y),32.));
    diffuseColor.rgb*=.86+.24*atlasRand(floor(p))-.45*atlasSeam(p,.018);`+oak;
  const plaster=`diffuseColor.rgb*=.92+.05*atlasNoise(surf*2.8)+.05*atlasNoise(surf*32.);`;
  const floor=type==='rink'?`diffuseColor.rgb*=.94+.06*atlasNoise(surf*vec2(26.,3.));`:stoneFloor?stone:plank;
  const patterns={floor,wood:oak,oak,stone:limestone,marble,wall:type==='chapel'?limestone:plaster,shell:plaster,
    fabric:'diffuseColor.rgb*=.88+.20*atlasNoise(surf*122.);',lining:oak,roof:plaster};
  const lightFalloff=`
    float dx=abs(wp.x);
    float edge=min(uSize.x-dx,uSize.y+wp.z);
    if(wp.z>uSize.y)edge=min(uAnnex.x-dx,uAnnex.y-wp.z);
    float occ=mix(.60,1.,smoothstep(0.,.95,wp.y))*mix(.79,1.,smoothstep(0.,.84,edge));
    float distToLamp=length(vec2(wp.x,mod(wp.z+uBay*.5,uBay)-uBay*.5));
    float pools=exp(-distToLamp*distToLamp*.101);
    vec3 warm=vec3(1.,.66,.32)*(.22+.57*(1.-uDay))*(.21+pools);
    diffuseColor.rgb*=(occ*(vec3(.94,.96,.99)+warm));
  `;
  const shaft=`
    float castDir=sign(uSlope+.0001);
    float reach=uSize.x+wp.x*castDir;
    float windowZ=(wp.z+uSize.y+reach*uSlope)/uBay;
    float win=abs(fract(windowZ)-.5)*2.;
    float bar=min(abs(fract(windowZ*5.+.5)-.5),abs(fract(reach*.71)-.5));
    float pane=smoothstep(.009,.057,bar);
    float border=1.-smoothstep(.54,.62,win);
    float lightPatch=border*smoothstep(.48,.94,reach)*(1.-smoothstep(uSize.x*1.05,uSize.x*1.47,reach))*(.33+.67*pane);
    vec3 tint=`+(type==='chapel'||type==='rotunda'?`mix(vec3(.20,.47,1.),vec3(1.,.20,.08),atlasRand(floor(vec2(windowZ*6.,reach*1.5))))`:`vec3(1.,.84,.60)`)+`;
    if(abs(wp.z)<uSize.y&&wp.y<.08)diffuseColor.rgb*=1.+uDay*lightPatch*tint*1.32;
  `;
  const uniforms={uSize:{value:vec(w/2,d/2,h)},uBay:{value:d/bays},uAnnex:{value:new THREE.Vector2(info.aw/2,d/2+info.ad)},uDay:light.day,uSlope:light.slope};
  return (mat,key)=>{
    if(!mat.isMeshStandardMaterial||(!patterns[key]&&!['solid','metal'].includes(key))) return;
    if(key==='floor')mat.roughness=type==='rink'?.28:.56;
    localShader(mat,'inner/'+type+'/'+key,(patterns[key]||'')+lightFalloff+(key==='floor'?shaft:''),uniforms,
      'uniform vec3 uSize; uniform vec2 uAnnex; uniform float uDay,uBay,uSlope;');
  };
}
function roundPath(g,x,y,r) {g.beginPath();g.arc(x,y,r,0,TAU);}
function rosette(g,x,y,r,petals,colors,seed) {
  const rand=randomFor(seed);
  g.save();g.translate(x,y);
  g.strokeStyle='#191e30';g.fillStyle='#171e31';g.lineWidth=r*.017;
  roundPath(g,0,0,r);g.fill();
  for(let row=0;row<4;row++) {
    const n=petals*(row===0?1:row<3?2:4);
    for(let i=0;i<n;i++) {
      g.rotate(TAU/n);
      const a=(.14+row*.202)*r,b=(.34+row*.202)*r,da=PI/n;
      g.fillStyle=colors[(i%2+row+Math.floor(rand()*2))%colors.length];
      g.beginPath();g.moveTo(0,a*.93);g.quadraticCurveTo(-b*Math.sin(da)*1.6,.5*(a+b),0,b*1.02);
      g.quadraticCurveTo(b*Math.sin(da)*1.6,.5*(a+b),0,a*.93);g.fill();g.stroke();
      g.fillStyle=colors[(row+3)%colors.length];roundPath(g,0,(a+b)*.51,r*.024);g.fill();
    }
    g.strokeStyle=row%2?'#efd098':'#8cbbe9';g.lineWidth=.009*r;roundPath(g,0,0,(.34+row*.202)*r);g.stroke();
    g.strokeStyle='#17192e';
  }
  g.fillStyle='#ffe9a4';roundPath(g,0,0,.12*r);g.fill();
  for(let i=0;i<petals;i++){g.rotate(TAU/petals);g.fillStyle='#faf0bb';roundPath(g,0,r*.955,r*.016);g.fill();}
  g.restore();
}
function glassMap(seed,rose=false) {
  const colors=['#3574cb','#7fbcff','#e45553','#fbb953','#214991','#5fd9bb','#9d98ea','#fad792'];
  return canvasMap(rose?1536:768,1536,(g,w,h)=>{
    g.scale(w/512,h/(rose?512:1024));w=512;h=rose?512:1024;
    const rand=randomFor(seed);
    g.fillStyle='#1d2739';g.fillRect(0,0,w,h);
    if(rose) rosette(g,w/2,h/2,w*.495,12,colors,seed);
    else {
      for(let i=0;i<17;i++)for(let j=0;j<41;j++){
        const xx=i*32+(j%2)*16,y=j*26;
        g.fillStyle=colors[Math.floor(rand()*colors.length)];g.globalAlpha=.55+.38*rand();
        g.beginPath();g.moveTo(xx,y-24);g.lineTo(xx+14,y);g.lineTo(xx,y+24);g.lineTo(xx-14,y);g.closePath();g.fill();
      }
      g.globalAlpha=1;
      for(let col=0;col<3;col++) {
        const x=96+160*col;
        g.fillStyle='#191d32';g.fillRect(x-85,0,11,h);
        for(let j=0;j<5;j++) {
          const y=125+j*185;
          rosette(g,x,y,75,6,colors,seed+j+col);
          g.strokeStyle='#e7cd8a';g.lineWidth=4;g.strokeRect(x-75,y-88,150,176);
        }
      }
      g.strokeStyle='#1f2236';g.lineWidth=16;g.strokeRect(5,5,w-10,h-10);
    }
    for(let i=0;i<16000;i++){g.fillStyle=rand()<.5?'#fefcbe32':'#251b481d';g.fillRect(rand()*w,rand()*h,rand()*6,rand()*6);}
  });
}
// Painted, backlit courtyard views, drawn at run time; no photography or network assets.
function gardenMap(seed,season) {
  const rand=randomFor(seed);
  return canvasMap(512,768,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#91c8ee');sky.addColorStop(.58,'#f5f8e9');sky.addColorStop(1,'#cbe0a6');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<24;i++){
      g.fillStyle='#fffff52d';g.beginPath();g.ellipse(rand()*w,rand()*420,35+rand()*95,rand()*20,0,0,TAU);g.fill();
    }
    for(let i=0;i<3;i++){
      const y=410+rand()*152;
      g.fillStyle='#d9c5ac';g.fillRect(i*210-40,y,230,330);
      g.fillStyle='#7d8991';g.beginPath();g.moveTo(i*210-67,y);g.lineTo(i*210+55,y-90);g.lineTo(i*210+205,y);g.fill();
      for(let j=0;j<4;j++)for(let r=0;r<4;r++){
        g.fillStyle='#8d9999';g.fillRect(i*210-14+j*51,y+20+51*r,19,30);
      }
    }
    const pal={winter:['#d7e0e4','#eef3f6','#b5cece'],spring:['#ffd5e1','#fff3f1','#b8d67b'],autumn:['#ae5637','#eb9c45','#e7ca67'],summer:['#609552','#88ad59','#c2d97f']}[season];
    for(let j=0;j<6;j++){
      const x=rand()*w,y=305+rand()*310;
      g.fillStyle='#817160';g.fillRect(x-7,y,16,h-y);
      for(let i=0;i<310;i++){
        const a=TAU*rand(),r=Math.sqrt(rand())*112;
        g.fillStyle=pal[Math.floor(rand()*3)];g.globalAlpha=.25+rand()*.7;
        roundPath(g,x+Math.cos(a)*r,y+Math.sin(a)*r*1.4,rand()*19+2);g.fill();
      }
      g.globalAlpha=1;
    }
    g.fillStyle='#fff5d328';g.fillRect(0,0,w,h);
  });
}
