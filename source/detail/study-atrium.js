function cafeSetting(ctx,x,z,radius,color,seat,number=5,place=false){
  const {k,block,random:r,f}=ctx,{at,cyl,box,shadow,rounded}=k;
  at(x,0,z,r()*.43,()=>{
    shadow(0,0,radius*4.48,radius*4.32,.017,.53);
    cyl(0,.743,0,radius,radius,.058,color,'paleOak',28);
    cyl(0,.709,0,radius*.987,radius*.992,.022,0x393838,'metal',28);
    cyl(0,.383,0,.079,.081,.67,0x616368,'metal');
    cyl(0,.037,0,radius*.554,radius*.603,.065,0x373638,'metal',20);
    for(let j=0;j<number;j++){
      at(0,0,0,j*TAU/number,()=>{
        const push=radius+.284+r()*.146;
        if(place){
          cyl(0,.782,-radius+.237,.143,.123,.022,0xf8f6e9,'roof',18);
          box(.191,.788,-radius+.225,.018,.016,.211,0xc1c2c7,'metal');
        }
        at(0,0,-push,(r()-.5)*.386,()=>{
          for(const s of sides)for(const t of sides)
            cyl(.185*s,.218,.187*t,.014,.015,.446,0x414448,'metal',6,0,-.11*t,.098*s);
          rounded(0,.468,0,.466,.054,.442,seat,'solid',.17);
          rounded(0,.696,-.203,.461,.417,.058,seat,'solid',.17,0,-.138);
          for(const s of sides)box(s*.164,.589,-.193,.021,.305,.023,0x36383a,'metal',0,-.121);
        });
      });
    }
    if(!place&&r()>.58){f.book(.11,.779,.07,.324);f.mug(-.19,.775,-.144);}
  });
  block(x,z,(radius+.656)*2,(radius+.656)*2);
}
function atriumStair(ctx,x,z,y,height,stepCount,length,yaw,white=0xb2b9bb){
  const {k}=ctx,{box,beam,cyl}=k;
  k.at(x,y,z,yaw,()=>{
    const step=length/stepCount;
    for(let j=0;j<stepCount;j++){
      const px=-length/2+step*(j+.5),yy=height*(j+1)/stepCount;
      box(px,yy,0,step+.027,.092,1.414,white,'metal');
      box(px-.45*step,yy+.054,0,.014,.01,1.414,0x354149,'metal');
      if(j%3===0)for(const s of sides)cyl(px,yy+.536,s*.666,.021,.022,1.083,white,'metal',8);
    }
    for(const s of sides){
      for(const u of [-.067,.368,.592,.83,1.104]){
        beam([-length/2,u,s*.664],[length/2,u+height,s*.664],u<0?.091:u>1?.032:.009,white,'metal');
      }
    }
    box(length*.5+.66,height-.053,0,1.36,.171,1.581,white,'metal');
  });
}
// White diffuser clusters with a fine cage, suspended from the glazed roof.
// The geometry suggests the cloud-like silhouettes rather than modelling an exhibit verbatim.
function suspendedCluster(ctx,x,y,z,scale){
  const {k,info}=ctx,{orb,cyl,at}=k;
  at(x,y,z,.271,()=>{
    const white=0xf8ffff;
    for(const [a,b,c,r] of [[0,.271,0,1.14],[1.189,.089,.451,.684],[-1.202,.181,-.178,.816],
      [.524,-.153,-.922,.817],[-.635,-.139,1.021,.663],[.33,-.026,1.221,.411]]){
      const px=a*scale,py=b*scale,pz=c*scale,R=r*scale;
      orb(px,py,pz,R,R*.697,R*.951,white,'diffuser');
      const drop=info.h-py-y;
      cyl(px,py+drop/2,pz,.008,.008,drop,0x7f8888,'metal',5);
      for(let i=0;i<6;i++){
        const angle=i*PI/6;
        const path=[];
        for(let j=0;j<=18;j++){
          const t=j*PI/18;
          path.push([px+Math.cos(t)*Math.cos(angle)*R*1.005,py+Math.sin(t)*.699*R,
            pz+Math.cos(t)*Math.sin(angle)*R*.957]);
        }
        k.curve(path,.009,0xc8d3d4,'metal');
      }
    }
  });
}
STUDY_BUILDERS.frick=function frick(ctx){
  const {k,info,block,a,f}=ctx,{h,d,w,aw,ad}=info,{W,Z,B}=a;
  const {at,box,beam,cyl,plane,rounded,shadow}=k;
  const steel=0x404c52,black=0x273135,silver=0xa8b0b2,blue=0x78a6b6;
  const lane=2.259,bay=W-lane;
  a.slab(0xc7cbca,'terrazzo',false,false,0x6b7b81);
  const stairZ=2*B,well=2*B;
  box(0,h/2,-Z-.121,w+.297,h,.243,steel,'wall');
  box(W+.111,h/2,0,.222,h,d,0x52616a,'wall');
  for(const s of sides){
    const len=Z-s*stairZ-well/2;
    box(-W-.112,h/2,stairZ+s*(len/2+well/2),.224,h,len,0x52616a,'wall');
    box(-W-1.72,h/2,stairZ+s*well/2,3.45,h,.118,0x828782,'wall');
  }
  box(-W-3.41,h/2,stairZ,.22,h,well,0x835b3a,'wood');
  box(-W-1.69,-.114,stairZ,3.51,.227,well,0xabbabe,'floor');
  box(-W-1.69,h,stairZ,3.51,.215,well,0xeeeadd,'roof');
  for(let j=0;j<58;j++)box(-W-3.274,(j+.5)*h/58,stairZ,.035,.043,well,0xcbac89,'paleOak');
  ctx.lightRig=[1.091,1.241,.89,.315];ctx.fov=66;
  ctx.onLight=({ambient,sun,daylight})=>{
    ambient.color.setHex(0x8297ae).lerp(atlasColor(0xe1f3ff),daylight);
    ambient.groundColor.setHex(0xbac8ce);sun.position.set(-17,55,-22);
  };
  k.define('diffuser',new THREE.MeshStandardMaterial({roughness:.85,emissive:0xb9cacd,emissiveIntensity:.59}));
  // Garden at the far end, paired entry doors, and a finned canopy.
  at(0,0,-Z,0,()=>{
    a.windowGrid(0,0,.066,w,h,13,9,black,1,.062);
    for(const s of sides){
      a.frames(s*.973,1.387,.229,1.962,2.766,steel,.089,'metal');
      box(s*.161,1.28,.302,.052,.831,.042,silver,'metal');
    }
    box(0,2.813,.876,4.884,.177,1.751,black,'metal');
    a.lightCard(0,6.233,.42,16.944,16.225,0xd8fbff,0,0,.152);
  });
  at(0,0,Z-.315,PI,()=>{
    a.windowGrid(0,3.699,.048,w,h-3.82,14,6,steel,2,.056);
    for(const s of sides)box(s*5.52,1.61,.025,5.861,3.226,.093,0x886e51,'paleOak');
  });
  box(0,h+.116,0,w+.191,.189,d+.127,0xc9e8f6,'sky');
  for(let j=0;j<=58;j++){
    const z=j*d/58-Z;
    box(0,h-.062,z,w,.169,.072,steel,'metal');
    if(j%3===0){
      box(0,h-.241,z,w,.188,.146,silver,'metal');
      box(0,h-.382,z,w,.076,.208,steel,'metal');
    }
  }
  for(let j=-8;j<=8;j++)box(j*w/16,h-.135,0,.056,.114,d,steel,'metal');
  a.sidesAt(s=>{
    a.baysAt(10,d,(u,b,j)=>{
      if(s<0&&Math.abs(s*u-stairZ)<well/2)return;
      for(let floor=0;floor<3;floor++){
        const y=floor*h/3,t=h/3;
        box(u,y+t*.497,.049,b-.056,t-.11,.082,(j+floor)%4===0?0x37424a:0x66828a,'shell');
        if((j+floor)%3!==0&&floor>0){
          box(u,y+t*.34,.111,b-.058,t*.628,.033,0xa7bbba,'lining');
          for(let v=0;v<21;v++)box(u,y+.258+v*.144,.14,b-.054,.019,.023,0x878f88,'metal');
        }
        if((j+floor)%3===0){
          for(let v=-1;v<=1;v++)box(u+v*1.258,y+t-.851,.117,.864,.038,.041,0xffeed8,'lit');
        }
        box(u,y+t-.14,.161,b,.121,.191,steel,'metal');
        box(u,y+.737,.164,b,.106,.169,black,'metal');
      }
      for(const v of [-.5,0])box(u+b*v,h/2,.159,.096,h,.177,black,'metal');
      if(j%2===0){
        box(u-.5*b,h/2,lane-.131,.302,h,.362,black,'metal');
        block(s*(bay+.131),s*(u-b/2),.411,.357);
      }
      if(s>0&&j!==0&&j<9){
        rounded(u,.425,1.089,b-.367,.197,.572,0xe45c31,'fabric',.118);
        box(u,.657,.849,b-.437,.411,.127,0xd7542a,'fabric',0,-.118);
        for(const t of sides)box(u+t*b*.347,.219,1.059,.096,.412,.482,black,'metal');
        shadow(u,1.098,b*1.224,1.641);
        block(s*(W-1.084),s*u,.696,b-.362);
      }
    });
  });
  ctx.reflect(0,.006,0,w,d,[0,1,0],.289,2.151);
  for(const s of sides)ctx.reflect(s*(W-.197),h/2,0,d-.028,h,[-s,0,0],.589,.713);
  // Crossings connect the elevated walkable galleries.
  for(let i=0;i<2;i++){
    const y=h*(i?.675:.345)+.172,z=d*(i?.339:-.27);
    for(const s of sides){
      box(s*(W-lane*.5),y-.157,0,lane,.314,d,0x637177,'metal');
      box(s*bay,y-.324,0,.126,.411,d,0x4b5255,'metal');
      for(const t of sides){
        const len=Z-t*z-1.06,cz=z+t*(1.06+len*.5);
        at(s*bay,0,cz,HALF,()=>a.railing(len,y,0,black,true));
      }
    }
    box(0,y-.183,z,2*bay+.03,.366,2.143,steel,'metal');
    box(0,y-.035,z,2*bay,.069,2.091,blue,'solid');
    for(const t of sides){
      a.railing(2*bay,y,z+1.037*t,black,true);
      box(0,y-.119,z+t*1.094,2*bay,.091,.051,0x9fbed3,'metal');
      for(let j=-4;j<=4;j++)cyl(j*1.266,y-.373,z+t*.922,.075,.075,.019,0xf8f8ea,'lit');
    }
  }
  // A switchback stair visible through the side of the open gallery.
  for(let i=0;i<4;i++){
    const from=[0,2.768,5.554,8.096][i],to=[2.768,5.554,8.096,10.702][i];
    atriumStair(ctx,-W-(i%2?2.504:.865),stairZ,from,to-from,15,4.944,i%2?HALF:-HALF,0xb7c5cf);
  }
  for(const [j,y]of [2.768,5.554,8.096,10.702].entries())
    box(-W-1.692,y-.06,stairZ+(j%2?-3.21:3.21),3.439,.132,1.419,silver,'metal');
  at(-W+.024,0,stairZ,HALF,()=>a.railing(well,0,0,silver,true));
  // The central gap doubles as the way through the café.
  for(const x of [-3.671,0,3.671])for(let j=0;j<7;j++){
    if(x===0&&j>=4)continue;
    const z=-13.207+j*3.606;
    cafeSetting(ctx,x,z,.827,[0xb16b40,0xdca264,0x984437,0xc98450][(j+(x>0?2:0))%4],0x252829,6);
  }
  for(const s of sides)for(let j=0;j<2;j++){
    const x=s*3.37,z=10.196+j*3.984;
    rounded(x,.403,z,2.328,.254,.68,0xd7522b);
    for(const t of sides)box(x+t*.886,.161,z,.076,.321,.594,steel,'metal');
    block(x,z,2.412,.739);
  }
  suspendedCluster(ctx,-.198,11.645,-3.667,1.363);
  suspendedCluster(ctx,1.057,8.323,5.461,1.147);
  suspendedCluster(ctx,-2.957,13.235,9.53,.84);
  suspendedCluster(ctx,.443,7.414,-14.31,.947);
  // The teaching display is intentionally kept outside the photographed atrium.
  ctx.customAnnex=true;
  const az=Z+ad*.526,ax=-aw*.257;
  fullerene(k,ax,2.467,az,1.441);
  cyl(ax,.314,az,1.085,1.112,.628,0x42515a,'metal',36);
  cyl(ax,.659,az,1.037,1.066,.069,0xb5dee6,'lit',36);
  cyl(ax,4.633,az,.014,.014,1.429,0x636b6f,'metal');
  f.plaque(ax+1.135,.423,az,.889,'C 60','60 / 90',HALF);
  block(ax,az,3.118,3.118);
  exhibitBench(ctx,aw/2-1.09,az,-HALF);
  a.views(['中庭',.36,18.537,0,5.394,-7.783],['分子',.833,az+1.372,ax,2.131,az],
    ['咖啡区',1.848,3.289,-1.205,1.123,-1.161],null,['悬灯',-1.282,7.718,.954,8.567,4.873]);
};
