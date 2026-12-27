// The axial aisle follows the same rise as the seating tiers. Its rear
// landing returns to vestibule height at the shared passage.
function rakedAisles(ctx,first,count,pitch,rise,aisle,limit,timber){
  const {k,info}=ctx,W=info.w/2,Z=info.d/2,last=first+pitch*(count-1),peak=(count-1)*rise;
  const landing=Math.min(last+.813,Z-.94);
  ctx.terrain=(x,z)=>{
    if(z<first||z>Z)return 0;
    if(z>landing)return peak*clamp((Z-z)/(Z-landing),0,1);
    return Math.min(peak,(z-first)/pitch*rise);
  };
  const deck=[];
  function strip(left,right,u,v){
    const a=ctx.terrain(left,u)+.008,b=ctx.terrain(left,v)+.008;
    deck.push(left,a,u,left,b,v,right,b,v,left,a,u,right,b,v,right,a,u);
    for(const x of [left,right]){
      deck.push(x,0,u,x,b,v,x,a,u,x,0,u,x,0,v,x,b,v);
    }
  }
  const spans=[[-aisle,aisle],[limit-.062,W],[-W,.062-limit]];
  for(const [left,right]of spans)strip(left,right,first,last);
  strip(-W,W,last,landing);strip(-W,W,landing,Z);
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(deck,3));geom.computeVertexNormals();
  const mat=k.finish('raked aisle');
  mat.side=THREE.DoubleSide;mat.color.setHex(timber?0xc69c68:info.study.room==='maeder'?0xa89d91:0x733934);
  mat.userData.scan=interiorScan(info,timber?'boards':'rug');
  localShader(mat,'aisle material','diffuseColor.rgb*=.93+.12*atlasNoise(surf*16.);');
  k.raw(geom,mat);
}
// Raked seating, fan-shaped rows and curved gallery fronts. Keep the
// passage at the centre and both transverse aisles clear for navigation.
function houseSeats(ctx,kind,first,count,separation,rise,bend,seatColor,bank=0){
  const {a,k,block}=ctx,{W}=a,{at,box,cyl,rounded}=k;
  const mcc=kind==='mccosh',rect=kind==='maeder',wood=mcc?0xd59856:0x65372b;
  const iron=0x272425,step=rect?.638:.672;
  const aisle=rect?.754:1.054;
  const limit=W-(rect?1.523:mcc?1.959:2.106);
  function chair(){
    if(mcc){
      cyl(0,.213,0,.063,.064,.358,iron,'metal',8);
      cyl(0,.063,0,.072,.195,.107,iron,'metal',10);
      box(0,.441,0,.511,.055,.483,wood,'paleOak');
      box(0,.493,.019,.477,.071,.417,0x332f32,'fabric');
      box(0,.776,-.232,.527,.439,.054,wood,'paleOak',0,-.143);
      for(const s of sides){
        box(s*.26,.556,-.079,.031,.467,.043,iron,'metal',0,-.621);
        box(s*.26,.663,.052,.061,.042,.344,wood,'paleOak');
      }
      box(.198,.716,.211,.194,.036,.323,0xe2ae70,'paleOak',-.11);
    }else{
      box(0,.426,0,.498,.162,.419,seatColor,'fabric',0,-.071);
      if(rect)box(0,.634,-.232,.622,.749,.111,seatColor,'fabric',0,-.066);
      else rounded(0,.652,-.208,.514,.683,.136,seatColor,'fabric',.093,0,-.124);
      for(const s of sides){
        box(s*.252,.307,.011,.043,.544,.165,iron,'metal');
        box(s*.281,.477,.011,.061,.356,.446,seatColor,'fabric');
        box(s*.281,.668,.016,.075,.059,.491,rect?seatColor:wood,rect?'fabric':'wood');
      }
    }
  }
  const seats=Math.floor((limit-aisle)/step);
  if(!bank)rakedAisles(ctx,first,count,separation,rise,aisle,limit,mcc);
  for(let j=0;j<count;j++){
    const height=j*rise,zz=first+j*separation;
    for(const s of sides){
      for(let v=0;v<seats;v++){
        const x=s*(aisle+(v+.5)*step),z=zz-bend*x*x,angle=Math.atan(2*bend*x);
        const width=step/Math.cos(angle);
        at(x,0,z,angle,()=>{
          box(0,bank+(height-.018)*.5,0,width+.011,height+.023,separation+.011,mcc?0xcba16f:0x4d3931,mcc?'boards':'rug');
          if(j>0)box(0,bank+height-.044,-separation/2,width+.016,.076,.039,mcc?0xb9875e:0x504d4a,'wood');
          at(0,bank+height,0,PI,chair);
        });
      }
      if(!bank){
        for(let q=0;q<3;q++){
          const dx=seats*step/3,x=s*(aisle+(q+.5)*dx),z=zz-bend*x*x;
          block(x,z,dx+.045,separation+.153+2*bend*Math.abs(x)*dx*.895);
        }
      }
    }
  }
}
// Walkable gallery between the balustrade and the first tier of seats.
function curvedCircle(ctx,name,level,front,curve,kind,c){
  const {a,k,info}=ctx,{Z,W}=a,{box,at,cyl}=k;
  const rad=W-1.041,wood=kind==='mccosh'?0x553323:0x683d2c;
  const nodes=[],count=34;
  for(let j=0;j<count;j++){
    const x=rad*(2*(j+.5)/count-1),z=front-curve*x*x,angle=Math.atan(2*curve*x),width=2*rad/count;
    box(x,level-.192,(z+Z)/2,width+.002,.384,Z-z,0xad8865,'lining');
    at(x,level,z,angle,()=>{
      const len=width/Math.cos(angle)+.041;
      box(0,-.105,0,len,.388,.174,wood,'wood');
      box(0,-.283,-.019,len,.091,.218,brass,'metal');
      box(0,.996,0,len,.068,.102,wood,'wood');
      if(kind==='mccosh'){
        for(const s of [-1,0,1]){
          box(s*len*.301,.519,0,.044,.951,.039,0x333337,'metal');
          k.ring(s*len*.301,.584,-.023,.083,.018,0x787068,'metal',0,0,0,10);
        }
      }else{
        box(0,.396,0,len,.973,.15,wood,'wood');
        box(0,.783,-.077,len,.096,.179,0xa07847,'metal');
        box(0,.211,-.099,len,.098,.136,0x865530,'wood');
      }
    });
    if(j>=1&&j<count-1)nodes.push([x,z+.874,1.549,1.328]);
    if(j===1||j===count-2){
      cyl(x,(level-.23)/2,z+.394,.153,.152,level-.23,wood,'wood');
      ctx.block(x,z+.394,.432,.434);
    }
  }
  houseSeats(ctx,kind,front+2.254,Math.max(1,Math.floor(Z-front-1.853)),.906,.214,curve,c,level);
  const z=front+.561,x=rad*.645,edge=z-curve*x*x;
  a.simpleDeck(name,level,nodes,[
    ['俯瞰',0,z,0,2.716,-5.193],['左侧',-x,edge,.744,2.091,-Z+1.282],['右侧',x,edge,-1.084,2.673,-Z+.871],
    ['屋顶',0,z,0,info.h-.72,.312],['台口',2.246,z-curve*5.04,0,1.454,-Z+.955]
  ]);
  // Avoid narrow diagonal gaps between adjacent map rectangles at the
  // curved ends. The usable band follows the analytic front of the balcony.
  ctx.upper.at(-1).free=(x,z,pad=.288)=>{
    const delta=z-front+curve*x*x;
    return Math.abs(x)<=rad-.195-pad&&delta>=.11+pad&&delta<=1.688-pad;
  };
}
function auditoriumLight(ctx,x,z,y,top,rad,tiers=2){
  const {k}=ctx,{cyl,orb,ring,beam}=k;
  const brass=0xb99054;
  cyl(x,(top+y)/2,z,.021,.021,top-y,0x604639,'metal');
  for(let i=0;i<tiers;i++){
    const r=rad*(1-.27*i),yy=y-.273*i;
    ring(x,yy,z,r,.041,brass,'metal',0,HALF,0,48);
    ring(x,yy-.087,z,r,.026,0xffd890,'lit',0,HALF,0,48);
    const n=24-4*i;
    for(let j=0;j<n;j++){
      const alpha=j*TAU/n,px=x+r*Math.sin(alpha),pz=z+r*Math.cos(alpha);
      orb(px,yy-.047,pz,.055,.108,.055,0xffdea6,'lit');
      if(j%4===0)beam([px,yy,pz],[x,top-.073,z],.011,0x5d4b3b,'metal');
    }
  }
  ctx.a.lightCard(x,y,z,rad*3.61,rad*1.74,0xe49a37,0,0,.25);
}
function hammerRoof(ctx,timber,trim,ceiling,drop=2.411){
  const {k,info,a}=ctx,{w,h,d,bays}=info,{W,Z,B}=a,{box,curve,beam,at}=k;
  const top=h-.043,base=top-drop,pitch=Math.atan2(drop,W),len=Math.hypot(drop,W);
  for(const s of sides){
    box(s*W/2,top-drop/2,0,len+.354,.235,d+.202,ceiling,'lining',0,0,-s*pitch);
    for(let j=1;j<=10;j++){
      const t=j/10;
      box(s*W*t,top-drop*t-.128,0,.103,.162,d+.013,j%3?timber:trim,'wood');
    }
  }
  for(let i=0;i<=bays;i++){
    const z=-Z+i*B;
    for(const s of sides){
      const y=base-2.494;
      beam([0,top-.212,z],[s*W,base-.212,z],.163,timber,'wood',.261);
      box(s*(W-.158),base-1.441,z,.377,2.964,.467,timber,'wood');
      box(s*W*.819,base-.701,z,W*.366,.196,.357,timber,'wood');
      box(s*W*.819,base-.831,z,W*.367,.058,.243,trim,'wood');
      for(const t of [.664,.741,.813,.889,.957]){
        const len=drop*(1-t)+.393;
        box(s*W*t,base-.622+len*.5,z,.126,len,.216,timber,'wood');
      }
      const path=[];
      for(let j=0;j<=19;j++){
        const t=j*HALF/19;
        path.push([s*(.638+.351*Math.cos(t))*W,y+1.735*Math.sin(t),z]);
      }
      curve(path,.109,timber,'wood',.261);
      cylCap(s*W*.638,base-.791,z);
    }
    curve(archPoints(0,base-.731,z,W*.67,drop+.355,false,32),.162,timber,'wood',.279);
    box(0,top-.498,z,.277,.667,.277,timber,'wood');
  }
  function cylCap(x,y,z){
    at(x,y,z,0,()=>{
      k.cyl(0,-.121,0,.181,.097,.296,trim,'wood',8);
      k.orb(0,-.286,0,.091,.143,.091,timber,'wood');
    });
  }
}
function lectureDisplay(ctx,x,y,z,w){
  const {k}=ctx,h=w*9/16;
  k.box(x,y,z,w+.187,h+.187,.14,0x181e23,'metal');
  const bg=k.textured('morning ridges',()=>canvasMap(1280,720,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#283c72');grad.addColorStop(.42,'#8e86bc');grad.addColorStop(.6,'#ffab78');grad.addColorStop(1,'#663953');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    const r=randomFor(508);
    for(let j=0;j<6;j++){
      g.fillStyle=['#886086','#705477','#494674','#313968','#282f53','#171e37'][j];
      g.beginPath();g.moveTo(0,h);
      for(let q=0;q<w;q+=2)g.lineTo(q,371+61*j+59*Math.sin(q*.006+j*4)+19*Math.cos(q*.018+j)+r()*5);
      g.lineTo(w,h);g.fill();
    }
  }),{unlit:true});
  k.plane(x,y,z+.073,w,h,0xffffff,bg);
}
STUDY_BUILDERS.mccosh=function mccosh(ctx){
  const {k,a,info,block}=ctx,{w,d,h,bays}=info,{W,Z,B}=a;
  const {box,at}=k,oak=0x734227,deep=0x4a2619;
  ctx.fov=68;ctx.lightRig=[1.052,1.016,.72,.748];
  a.slab(0xcf9e67,'boards',false,0xe7e3d8);
  hammerRoof(ctx,deep,0x976244,oak,2.622);
  a.sidesAt(s=>{
    a.panels(d,0,1.586,20,oak,deep);
    a.baysAt(bays,d,(x,b,j)=>{
      if(j===1||j===3){
        a.greatWindow(x,1.907,.033,b*.812,5.131,3,'clear',0xbcae91);
        for(const t of sides)box(x+t*b*.412,4.212,.183,.298,4.854,.174,0xd6d3c3,'fabric');
      }else{
        a.greatWindow(x,3.653,.024,b*.664,3.276,3,'clear',0xbcae91);
        if(j===0||j===4){
          box(x,1.304,.202,1.723,2.608,.121,deep,'wood');
          for(const t of sides)a.frames(x+t*.426,1.343,.27,.76,2.257,oak,.074);
          box(x,2.772,.169,.557,.166,.113,0x9d4033,'lit');
        }
      }
    });
  });
  at(0,0,-Z,0,()=>{
    a.panels(w,0,1.572,18,oak,deep);
    for(const s of sides)for(let j=0;j<3;j++)a.greatWindow(s*(1.107+j*2.395),5.417,.142,2.135,2.342,3,'clear',0xb9b4ab);
    lectureDisplay(ctx,0,3.316,.193,6.441);
    for(const s of sides)lectureDisplay(ctx,s*6.481,2.81,.182,2.373);
    box(0,.19,1.34,w-.62,.38,2.594,0xc59462,'boards');
    box(0,.867,1.835,5.643,.871,.924,oak,'wood');
    box(0,1.344,1.851,5.866,.116,1.072,deep,'wood');
    for(let i=-3;i<=3;i++)a.frames(.786*i,.91,2.318,.719,.664,deep,.053);
    for(const s of sides)box(1.931*s,1.598,1.681,.651,.399,.062,0x241c1e,'metal',0,.339);
  });
  block(0,-Z+1.413,w,2.868);
  houseSeats(ctx,'mccosh',-4.501,11,.987,.073,.027,0x222222);
  curvedCircle(ctx,'弧形楼座',3.98,4.491,.034,'mccosh',0x201e1c);
  for(const x of [-4.625,4.625])auditoriumLight(ctx,x,0,5.921,9.256,1.126,3);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.132,2.18);
  a.views(['讲堂',-.121,5.197,.342,4.291,-7.264],['讲台',-6.7,-6.113,1.67,2.139,-8.161],
    ['座椅',.451,-1.243,3.198,1.161,-.29],null,['吊灯',-4.442,-6.276,.246,5.264,4.725]);
};
STUDY_BUILDERS.maeder=function maeder(ctx){
  const {k,a,info,block}=ctx,{w,d,h}=info,{W,Z}=a;
  const {box,cyl,at}=k;
  ctx.lightRig=[1.037,.352,.735,.919];ctx.upper=[];ctx.fov=61;
  a.slab(0x9d968c,'rug',0xbebbb5,0xe2e2e0);
  for(let i=-4;i<=4;i++){
    box(i*1.812,h-.018,0,.023,.043,d,0x918f89,'roof');
    for(let j=0;j<6;j++){
      const z=j*2.875-Z+1.771;
      cyl(i*1.812,h-.06,z,.087,.087,.112,0xfff3da,'lit',10);
      a.lightCard(i*1.812,h-.121,z,1.041,.899,0xffefd9,HALF,0,.186);
    }
  }
  at(0,0,-Z,0,()=>{
    box(0,2.733,.096,10.419,4.603,.177,0x17171c);
    for(const s of sides)for(let j=0;j<3;j++){
      box(s*2.544,1.225+1.498*j,.226,5.003,1.392,.136,0x29272a,'solid');
      box(s*2.544,.541+1.498*j,.367,5.011,.041,.176,0x555255,'metal');
    }
    for(const s of sides)box(s*6.52,1.252,.074,1.127,2.504,.173,0x53453b,'wood');
    box(0,.154,1.279,w,.308,2.663,0x928977,'boards');
    box(4.521,.881,1.584,.817,1.157,.633,0x333136,'metal');
    box(4.521,1.461,1.612,1.045,.094,.737,0x231f21,'wood',0,.148);
    k.beam([4.25,1.439,1.641],[4.374,1.751,1.494],.017,0x161515,'metal');
  });
  block(0,-Z+1.361,w,2.724);
  for(const s of sides){
    box(s*(W-.065),.155,0,.131,.311,d,0x908e86);
    k.beam([s*(W-.142),.951,-Z+2.126],[s*(W-.142),1.78,Z-2.354],.041,0x564f4b,'metal');
  }
  houseSeats(ctx,'maeder',-4.431,11,1.042,.091,0,0x973d2e);
  a.views(['讲堂',-6.722,6.994,.365,1.712,-6.632],['讲台',4.111,-5.847,4.548,1.303,-7.925],
    ['阶梯席',-6.655,5.282,.21,1.163,-1.52],null,['回望',0,-5.676,0,1.94,5.613]);
};
