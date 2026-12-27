// The University Chapel has a tall traceried east window, a choir flanked
// by pipes, and suspended polygonal lanterns along the nave arcades.
STUDY_BUILDERS.chapelStudy=function universityChapel(ctx){
  const {info,k,a,block,arch,f}=ctx,{w,h,d,bays}=info,{W,Z,B}=a;
  const {box,cyl,orb,curve,at,beam,shadow}=k;
  const pale=0xc9beae,stone=0xaa9f91,rib=0xcebfaa,joint=0x887e73;
  const oak=0x623622,black=0x38201b,trim=0x844528;
  const r=6.171,base=14.19,rise=h-base-.167,choir=-Z+3*B;
  a.slab(0xa79985,'terrazzo',0x978776,stone);
  ctx.fov=63;ctx.lightRig=[.856,.542,.604,.482];
  ctx.onLight=({ambient,fill,daylight,practical})=>{
    ambient.color.setHex(0x9aa3d5).lerp(atlasColor(0xe0e1ff),daylight);
    ambient.groundColor.setHex(0xb3a1a6);
    for(const m of ctx.glazing)if(m.name.startsWith('leaded'))m.color.multiply(atlasColor(0xb1cffa));
    fill.color.setHex(0xf3eaff);
    practical[0].position.set(0,4.13,-Z+5.63);
    practical[0].intensity=37*(1.7-daylight*.36);
    practical[1].position.set(0,6.16,.255);practical[1].color.setHex(0xffe2b2);
  };
  const profile=t=>Math.sqrt(Math.max(0,1-((1+Math.abs(t))*.5)**2))*1.15470054;
  const vault=[],n=12;
  const p=(u,v,z)=>[u*r,base+rise*profile(Math.min(Math.abs(u),Math.abs(v))),z+v*B*.5];
  for(let i=0;i<bays;i++){
    const start=-Z+i*B,z=start+B/2;
    for(let j=-n;j<n;j++)for(let q=-n;q<n;q++){
      const A=p(j/n,q/n,z),B1=p((j+1)/n,q/n,z),C=p((j+1)/n,(q+1)/n,z),D=p(j/n,(q+1)/n,z);
      vault.push(...A,...B1,...C,...A,...C,...D);
    }
    for(const s of sides){
      const path=[];
      for(let u=-n;u<=n;u++)path.push(p(u/n,s*u/n,z));
      curve(path,.139,rib,'stone');
      curve(path.map(([x,y,t])=>[x,y-.086,t]),.066,joint,'stone');
      const x=s*r;
      // The triforium, open aisle, clerestory and high vault read as four
      // different depths, including when walking underneath an arch.
      at(x,0,z,-s*HALF,()=>{
        box(0,(h+base)/2,-.168,B+.015,h-base+.12,.361,stone,'chalk');
        curve(archPoints(0,base,.074,B*.5,rise),.127,rib,'stone');
        if(i<3){
          box(0,base/2,-.182,B+.019,base,.364,stone,'chalk');
          a.greatWindow(0,7.054,.031,B*.714,10.611,3,'blue',pale);
          a.panels(B,0,5.964,6,black,oak,.07);
          for(let j=0;j<=6;j++){
            const u=B*(j/6-.5);
            box(u,3.644,.297,.092,5.324,.207,oak,'wood');
            cyl(u,6.491,.31,.022,.112,.718,trim,'wood',6);
            if(j<6)a.archFrame(u+B/12,2.849,.329,B/6-.089,2.966,.719,.035,trim,'wood');
          }
          if(i===2)pipeCase(ctx,B);
        }else{
          const spring=6.747,cap=4.049;
          spandrel(k,0,spring,0,B/2,cap,base+.155,stone,true,.484);
          for(const q of sides)for(let l=0;l<3;l++){
            curve(archPoints(0,spring,q*(.248+l*.067),B/2-.132*l,cap-l*.137),
              l===1?.079:.125,l===1?joint:rib,'stone');
          }
          box(0,base-2.838,.041,B,.217,.495,rib,'stone');
          for(let j=-2;j<=2;j++){
            const dx=j*.803;
            a.archPane(dx,11.682,.247,.691,1.82,.608,'wall',0x675b5a);
            a.archFrame(dx,11.689,.271,.735,1.882,.639,.057,pale);
            cyl(dx-.371,12.237,.354,.058,.058,1.096,rib,'stone',8);
          }
          box(0,base-.225,.189,B,.221,.52,rib,'stone');
          a.greatWindow(0,base+.082,.035,B*.645,4.317,3,i%4?'clear':'blue',pale);
          a.lightCard(0,base+1.873,.263,B*1.044,5.76,0x93baf3,0,0,.139);
          const side=W-r;
          box(0,10.339,-side/2,B+.023,.312,side+.03,stone,'roof');
          a.greatWindow(0,1.781,-side+.041,B*.713,7.236,3,'blue',pale);
          box(0,1.347,-side+.044,B+.028,.192,.242,pale,'stone');
          if(i>3)curve(archPoints(0,6.42,-side+.12,B/2,3.523),.117,pale,'stone');
        }
      });
      if(i>0){
        arch.column(x,start,base,.598);
        for(const v of [-1,0,1]){
          const px=x-s*(.52+.143*(1-Math.abs(v)));
          cyl(px,base/2,start+v*.234,.116,.139,base,rib,'stone',10);
          for(const y of [.329,.566,6.604,6.728,11.33,13.81,13.947])
            cyl(px,y,start+v*.234,.161,.175,.116,pale,'stone',10);
        }
        if(i>=3){
          a.lantern(s*4.539,start,6.13,15.551,.387,1.308,0x503d26,.19);
          for(const v of sides)beam([s*4.549,7.53,start],[s*4.706,9.127,start+v*.352],.014,brass,'metal');
          at(x-s*.581,0,start,-s*HALF,()=>a.lightCard(0,6.766,.238,2.659,4.37,0xffa450,0,0,.149));
        }else{
          const lx=s*3.297;
          cyl(lx,9.631,start,.02,.02,10.49,black,'metal');
          k.ring(lx,4.643,start,.714,.056,brass,'metal',0,HALF);
          for(let j=0;j<8;j++){
            const t=TAU*j/8,xx=lx+.709*Math.sin(t),zz=start+.709*Math.cos(t);
            beam([xx,4.67,zz],[lx,5.653,start],.011,brass,'metal');
            f.candle(xx,4.641,zz);
          }
        }
      }
    }
    curve(archPoints(0,base,start+.071,r,rise),.158,rib,'stone');
    curve(archPoints(0,base,start+.092,r-.186,rise-.191),.059,joint,'stone');
    orb(0,h-.281,z,.236,.163,.297,pale,'stone');
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vault,3));geo.computeVertexNormals();
  const grout=k.finish('chapelVault');
  grout.side=THREE.DoubleSide;grout.color.setHex(0xb9a899);
  localShader(grout,'chapelVault',`diffuseColor.rgb*=.82+.19*atlasNoise(wp.xz*.6)+.12*atlasNoise(wp.xz*19.); `);
  k.raw(geo,grout);
  // A seven-light east window with three clustered tracery heads. The west
  // end is above the doors of the virtual vestibule.
  a.ends(s=>{
    box(0,12.373,.018,2*r,14.632,.112,stone,'chalk');
    a.greatWindow(0,s<0?5.98:7.47,.138,s<0?7.79:7.137,s<0?12.602:11.071,7,'blue',0x776e66);
    a.lightCard(0,12.034,.536,12.03,17.22,0x91b5fe,0,0,.139);
    if(s<0){
      a.panels(r*2,0,5.15,15,black,oak,.074);
      for(let j=-7;j<=7;j++){
        const u=j*.802;
        a.archFrame(u,1.477,.341,.764,3.354,.902,.046,trim,'wood');
        box(u+.374,3.969,.316,.107,3.875,.192,oak,'wood');
        cyl(u+.374,5.94,.319,.017,.116,.71,trim,'wood',5);
      }
      for(const ht of [1.841,4.96,5.19])box(0,ht,.311,2*r,.109,.25,trim,'wood');
      box(0,3.01,.534,.083,2.063,.111,brass,'metal');
      box(0,3.346,.531,1.132,.094,.119,brass,'metal');
    }
  });
  // Leave both lateral aisles and the central passage open.
  for(const s of sides){
    for(let j=0;j<26;j++){
      const z=choir+3.621+j*1.142+(j>12?2.344:0);
      at(s*3.009,0,z,PI,()=>carvedPew(k,3.52,0x754826,0x532e19));
      block(s*3.009,z,3.672,.635);
    }
    for(let j=0;j<2;j++)for(let t=0;t<2;t++){
      const px=s*(3.154+1.183*j),z=-Z+5.32+6.359*t;
      at(px,.571+j*.156,z,-s*HALF,()=>carvedPew(k,5.955,oak,black));
      box(px,.348,z,1.051,.645+.155*j,6.021,black,'wood');
    }
    box(s*2.466,.821,-Z+8.481,.195,1.041,12.513,oak,'wood');
    box(s*2.466,1.392,-Z+8.481,.321,.119,12.596,trim,'wood');
    for(let j=0;j<21;j++)box(s*2.336,.909,-Z+2.488+j*.592,.069,.788,.071,trim,'wood');
    const center=(r+W)/2;
    box(s*center,5.111,choir, W-r,10.22,.295,stone,'chalk');
    block(s*center,choir,W-r,.331);
    for(const x of [1.049,2.075,4.808,5.281]){
      box(s*x,.006,7.588,.066,.012,36.818,0x74614e,'stone');
    }
  }
  for(let j=0;j<4;j++){
    const depth=3*B-j*.384;
    box(0,.069+j*.138,-Z+depth/2,r*2,.138,depth,pale,'stone');
    box(0,.138+j*.138,choir-.382*j-.055,r*2,.031,.128,0x877561,'stone');
  }
  block(0,-Z+1.5*B,2*r+.35,3*B);
  const altar=-Z+2.132;
  box(0,1.047,altar,3.212,1.038,1.181,0xa88c60,'marble');
  box(0,1.619,altar,3.311,.126,1.301,0xfff6cf,'roof');
  for(let j=-3;j<=3;j++)box(j*.431,1.047,altar+.592,.322,.739,.048,0x513722,'wood');
  for(const t of sides)for(let j=0;j<3;j++){
    cyl(t*(1.929+.402*j),1.362,altar-.268,.021,.058,1.778,brass,'metal');
    f.candle(t*(1.929+.402*j),2.247,altar-.268);
  }
  const sx=-4.428,sz=choir+1.293;
  cyl(sx,1.228,sz,.809,.532,2.456,oak,'wood',8);
  for(const y of [.217,1.36,2.447])cyl(sx,y,sz,.925,.91,.127,trim,'wood',8);
  cyl(sx,4.981,sz,1.083,1.193,.226,black,'wood',8);
  for(const s of sides)beam([sx,5.031,sz],[sx+s*.37,7.056,sz-.885],.02,brass,'metal');
  for(let j=0;j<7;j++){
    const x=sx+.417+.263*j,ht=1.682-j*.227;
    box(x,ht/2,sz,.274,ht,.981,oak,'wood');
    box(x,ht+.324,sz+.447,.065,.686,.053,trim,'wood');
  }
  beam([sx+.42,2.375,sz+.449],[sx+2.071,.967,sz+.449],.066,trim,'wood');
  block(sx+.592,sz,3.114,1.842);
  shadow(0,choir,13.3,3.05);
  a.views(['中殿',0,15.973,0,6.889,-12.872],['彩窗',0,choir+3.084,0,9.563,-Z],
    ['侧廊',-8.029,12.167,-5.428,4.543,-7.009],null,['管风琴',.541,choir+.797,-5.382,7.998,-13.916]);
};
function pipeCase(ctx,width){
  const {k}=ctx,{box,cyl}=k;
  const oak=0x64331f,light=0x915637;
  box(0,8.551,.509,width-.071,9.43,.858,0x38221a,'wood');
  for(let j=-2;j<=2;j++){
    const x=j*.972,y=4.427+(.34*Math.abs(j)),shift=j%2?.892:1.13;
    box(x,y-.304,shift,.951,.64,.623,oak,'wood');
    box(x,y+.187,shift,.947,.15,.732,light,'wood');
    for(let i=-2;i<=2;i++){
      const u=x+i*.161,l=6.111+(.51*Math.abs(j))+.14*Math.abs(i)+.34*Math.cos(j*PI);
      cyl(u,y+.486,shift+.209,.077,.019,.481,0xbcbfc5,'metal',12);
      cyl(u,y+.681+l/2,shift+.209,.076,.076,l,0xd9dce5,'metal',14);
      box(u,y+.885,shift+.29,.106,.099,.023,0x594a3e,'metal');
    }
    for(const s of sides){
      box(x+s*.473,y+4.276,shift+.241,.087,8.689,.258,oak,'wood');
      cyl(x+s*.473,y+8.932,shift+.247,.014,.079,.858,light,'wood',6);
    }
    box(x,y+8.246,shift+.253,1.005,.224,.263,light,'wood');
  }
}
