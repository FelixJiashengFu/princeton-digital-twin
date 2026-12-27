function sashRoom(ctx,bright=false){
  const {a,info,k}=ctx,{Z}=a,{w,d,h}=info;
  const paint=bright?0xeae4d6:0x6a4029,trim=bright?0xd1cbbf:0x8f603e;
  const {box,at}=k;
  ctx.fov=59;ctx.lightRig=[1.008,.723,.76,.572];
  a.slab(bright?0x6e675c:0x8f6448,bright?'rug':'boards',0xe3d9c2,bright?0xe3dbcc:0xc8b994);
  function molding(len,rear){
    if(!rear){
      a.panels(len,0,.867,Math.floor(len/.718),trim,paint,.028,bright?'roof':'wood');
      box(0,.934,.123,len,.067,.224,paint,bright?'roof':'wood');
    }
    a.cornice(0,h-.024,.017,len,.339,paint,bright?'roof':'wood',1.073);
  }
  a.sidesAt(s=>{
    molding(d,false);
    if(s<0||!bright){
      for(const t of sides){
        const u=t*d*.287;
        a.windowGrid(u,1.037,.063,1.692,h-1.684,4,5,paint,t+2,.043);
        a.frames(u,(1.028+h-.652)/2,.114,1.849,h-1.516,paint,.096,bright?'roof':'wood');
        box(u,h-.516,.113,2.08,.11,.191,paint,'roof');
        for(const v of sides)for(let j=0;j<5;j++)
          k.cyl(u+v*(.738+.082*j),2.067,.178,.049,.072,2.854,j%2?0xb9895c:0xcdad84,'fabric',9);
      }
    }
  });
  a.ends(s=>molding(w,s>0));
  for(const z of [-2.624,2.688])crystalLamp(ctx,0,z,2.677,h,.493);
  if(!bright){
    at(0,0,-Z,0,()=>{
      a.windowGrid(0,.895,.137,4.181,2.339,6,4,paint,1,.034);
      a.frames(0,2.064,.191,4.379,2.587,paint,.087);
      for(const v of sides)box(v*.696,2.071,.225,.095,2.521,.139,paint,'wood');
      box(0,.876,.204,4.459,.105,.327,paint,'paleOak');
    });
  }
  return {paint,trim};
}
function teaRoom(ctx,stone=false){
  const {info,a,k,block,f}=ctx,{aw,ad,ah}=info,{Z}=a;
  const {box,cyl,at}=k;
  const width=Math.min(ad-.885,4.644),b=width/6,midx=aw/2-.961,z=Z+ad/2;
  const cabinet=stone?0x48433f:0x875034,counter=stone?0xb8b5ab:0xb9734e;
  ctx.customAnnex=true;
  at(midx,0,z,-HALF,()=>{
    box(0,1.536,-.244,width,3.063,.112,0xd1c0a7,'wall');
    box(0,.438,.091,width,.876,.715,cabinet,'paleOak');
    box(0,.911,.146,width+.106,.077,.838,counter,'marble');
    for(let j=0;j<6;j++){
      const x=(j-2.5)*b;
      box(x,2.28,-.067,b-.023,.891,.383,cabinet,'wood');
      box(x,.433,.461,b-.021,.708,.031,cabinet,'paleOak');
      for(const y of [.678,1.936])box(x+.173,y,y>1?.167:.512,.17,.023,.041,0xb4aca0,'metal');
    }
    const u=-width*.271;
    box(u,.954,.158,.967,.031,.544,0x999a96,'metal');
    box(u,.975,.181,.857,.019,.452,0x515151,'metal');
    k.curve([[u,.968,-.102],[u,1.27,-.102],[u,1.335,.024],[u,1.337,.152],[u,1.269,.167]],.024,0xb9b8b4,'metal');
    box(width*.321,1.181,.146,.693,.462,.55,0x29282a,'metal');
    box(width*.321-.071,1.171,.426,.474,.326,.024,0x55565a,'metal');
    for(let i=0;i<6;i++)cyl(width*.321+.257,1.046+.052*i,.436,.013,.013,.034,linen,'lit',8,0,HALF);
    for(let j=-1;j<=1;j++)f.mug(.098+j*.209,.953,.333,j%2?0xf0eee7:0x36627a);
  });
  block(midx-.139,z,1.028,width+.155);
  at(-aw/2+.827,0,z,HALF,()=>{
    box(0,.773,0,width*.696,.072,.659,counter,'paleOak');
    for(const t of sides){
      box(t*width*.291,.363,0,.082,.726,.611,cabinet,'paleOak');
      f.chair(t*width*.19,.748,PI,0x555754);f.mug(t*width*.194,.811,.158);
    }
  });
  block(-aw/2+1.273,z,1.543,width*.715);
  if(!stone)for(let j=0;j<12;j++)for(let i=0;i<10;i++){
    box(aw*(j/12-.5)+aw/24,.003,Z+ad*(i+.5)/10,aw/12-.011,.006,ad/10-.012,0x9c5a41,'solid');
  }
}
STUDY_BUILDERS.maclean=function maclean(ctx){
  const {k,a,info,f,block}=ctx,{w,d,h}=info,{W,Z}=a;
  const {paint}=sashRoom(ctx,true);
  stoneHearth(ctx,0,-Z+.396,2.819,0);
  gildedFrame(ctx,0,2.734,-Z+.21,1.145,1.286,2);
  for(const s of sides){
    const x=s*2.783;
    k.box(x,1.429,-Z+.233,1.569,2.858,.136,paint,'roof');
    for(let i=0;i<3;i++)for(const t of sides)
      a.frames(x+t*.337,.471+i*.886,-Z+.325,.579,.739,0xd8d2c5,.044,'roof');
    a.frames(x,1.434,-Z+.327,1.637,2.912,0xe3d8bd,.082,'roof');
    k.orb(x-s*.498,1.06,-Z+.438,.054,.054,.054,brass,'metal');
    k.box(x,3.034,-Z+.14,1.912,.144,.338,paint,'roof');
    f.shelf(W-.361,s*2.266,3.919,3.216,-HALF);
    for(const yy of [.211,3.416])k.box(W-.364,yy,s*2.266,.58,.231,4.096,paint,'roof');
    modernSofa(ctx,s*2.792,-1.068,2.681,-s*HALF,0xb39776);
    a.wing(s*2.101,1.821,PI+s*.653,0x867453,1.054);
  }
  f.carpet(0,-.246,4.633,6.248,'#8f674a');
  k.box(0,.404,-.943,1.606,.102,.847,0x71402a,'wood');
  for(const u of sides)for(const t of sides)k.cyl(u*.706,.181,-.949+t*.306,.028,.029,.362,0x523621,'wood');
  block(0,-.943,1.61,.888);f.book(0,.46,-.86,.333,true);
  a.views(['藏书室',-.532,4.333,.407,1.864,-3.942],['壁炉',-.823,-2.672,0,1.641,-Z],
    ['书架',1.342,3.898,W,1.913,2.245]);
};
STUDY_BUILDERS.witherspoon=function witherspoon(ctx){
  const {k,a,info,f,block}=ctx,{W,Z}=a;
  sashRoom(ctx);teaRoom(ctx);
  stoneHearth(ctx,-W+.446,0,2.37,HALF);
  f.carpet(0,0,5.738,9.267,'#704636');
  modernSofa(ctx,1.901,-.851,3.186,-HALF,0x5c3e30);
  a.wing(-1.969,-2.435,.619,0x78452a,1.166);
  a.wing(-1.888,2.249,2.422,0x595039,1.166);
  for(const s of sides)k.at(s*W,0,0,-s*HALF,()=>{
    for(let j=-1;j<=1;j++)gildedFrame(ctx,j*1.112,2.597,.354,.852,1.029,4+j+s,'landscape');
  });
  for(const s of sides){
    f.shelf(s*3.251,-Z+.448,1.684,2.984);
    f.table(s*2.175,4.474,1.066,2.414,'study',HALF,false);
    f.chair(s*2.215,3.571,0,0x55665b);block(s*2.214,3.571,.642,.66);
    f.book(s*2.295,.803,4.628,.23);
  }
  a.views(['起居厅',-.562,5.291,-.597,1.826,-3.978],['壁炉',-.173,-1.621,-W,1.247,0],
    ['窗边',.15,-2.652,.127,1.99,-Z],['公共厨房',-.16,Z+info.ad-.863,3.284,1.54,Z+1.934]);
};
STUDY_BUILDERS.henry=function henry(ctx){
  const {a,k,f,block}=ctx,{W,Z}=a;
  // Only portions of the room appear in the Council and campus press
  // references. Interpret the recorded long table, cabinet and pull-down screen.
  const {box,at,cyl,ring,beam}=k,{h,w,d,ad,aw}=ctx.info;
  const cream=0xf0e5d0,paint=0xebe6d8,walnut=0x6d351f;
  ctx.customAnnex=true;ctx.fov=60;ctx.lightRig=[1.032,.67,.79,.431];
  a.slab(0x8a6242,'boards',paint,cream);
  a.sidesAt(s=>{
    a.cornice(0,h,.018,d,.262,paint,'roof',.777);
    box(0,.107,.057,d,.214,.166,paint,'roof');
    if(s<0){
      for(let i=-1;i<=1;i++){
        const u=i*3.379;
        a.windowGrid(u,.807,.077,1.88,2.231,4,4,0xe0d7c3,i+1,.041);
        a.frames(u,1.925,.186,2.017,2.397,paint,.089,'roof');
        for(const v of sides){
          box(u+v*1.28,1.921,.119,.481,2.356,.097,0x8a8581,'wood');
          for(const y of [1.399,2.439])a.frames(u+v*1.28,y,.17,.394,.924,0xb0a99c,.031,'roof');
        }
      }
    }else{
      box(0,.617,.339,3.294,1.234,.693,walnut,'wood');
      box(0,1.261,.387,3.405,.085,.827,0x955738,'wood');
      for(const u of [-1.242,-.411,.411,1.242]){
        a.frames(u,.657,.698,.738,.957,0xaa7758,.043);
        k.orb(u,.987,.763,.042,.041,.041,brass,'metal');
        for(let j=0;j<3+(u<0?2:0);j++)f.book(u,1.305+j*.065,.408,j*.109);
      }
      // Decorative topographic line work takes the place of the written exhibit.
      const art=k.textured('contours',()=>canvasMap(864,412,(g,w,h)=>{
        const r=randomFor(41);g.fillStyle='#dcd2b4';g.fillRect(0,0,w,h);
        g.strokeStyle='#8b896c';g.lineWidth=1.3;
        for(let i=0;i<31;i++){
          g.beginPath();
          for(let j=0;j<=280;j++){
            const u=TAU*j/280,t=(42+i*8.83)*(1+.184*Math.cos(5*u)+.112*Math.sin(3*u)+r()*.027);
            g.lineTo(w/2+Math.cos(u)*t*1.377,h/2+Math.sin(u)*t*.773);
          }
          g.stroke();
        }
        g.strokeStyle='#587984';g.lineWidth=2.2;g.beginPath();
        for(let j=0;j<w;j+=4)g.lineTo(j,207+72*Math.sin(j*.014)+28*Math.cos(j*.053));g.stroke();
      }));
      k.plane(0,2.307,.084,2.686,1.233,0xffffff,art);a.frames(0,2.307,.118,2.719,1.271,0x413226,.041);
    }
  });
  block(W-.437,0,.896,3.443);
  at(0,0,-Z,0,()=>{
    a.cornice(0,h,.066,w,.25,paint,'roof');
    box(0,1.924,.071,4.413,1.795,.124,0x38443f);
    a.frames(0,1.924,.144,4.511,1.912,0x79513a,.091);
    box(0,1.016,.236,4.618,.069,.235,0x855d42,'wood');
    for(let i=-3;i<4;i++)box(i*.178,1.055,.283,.106,.016,.018,0xe9e5d9);
    cyl(0,2.966,.269,.072,.071,4.247,0xd6cdb7,'metal',16,0,0,HALF);
    box(0,2.721,.257,4.11,.439,.034,0xe8e3d6,'roof');
    for(const t of sides)f.picture(3.138*t,1.962,.047,1.168,1.446,4+t,'landscape');
  });
  box(0,.757,0,1.713,.113,6.031,walnut,'wood');
  box(0,.691,0,1.623,.105,5.942,0x46251b,'wood');
  ctx.reflect(0,.818,0,1.7,6.018,[0,1,0],.204,1.317);
  k.shadow(0,0,3.118,8.541);
  for(const t of sides){
    for(const v of sides)box(.713*t,.344,2.739*v,.172,.689,.171,walnut,'wood');
    for(let j=-2;j<=2;j++){
      const z=j*1.171,x=1.219*t;
      f.chair(x,z,-t*HALF,0x393532);
      if(j%2===0)f.book(t*.551,.821,z,-t*HALF,j===0&&t>0);
      else if(j===1)f.mug(.551*t,.819,z-.214);
      else box(.473*t,.819,z,.29,.009,.442,linen,'roof',-.185);
    }
    cyl(0,h-.122,2.249*t,.444,.438,.223,0xd4cbb9,'metal',28);
    cyl(0,h-.245,2.249*t,.399,.399,.052,0xfff5dc,'lit',28);
    a.lightCard(0,h-.278,2.249*t,2.396,2.193,0xffe5b3,HALF);
  }
  block(0,0,3.124,6.115);
  f.plant(-3.458,-4.671,1.927);
  const ax=-aw*.289,az=Z+ad*.497;
  at(ax,0,az,HALF,()=>{
    box(0,.771,0,3.378,.133,1.571,0x965832,'paleOak');
    for(const s of sides)for(const t of sides)cyl(s*1.456,.365,t*.598,.081,.056,.73,0x784328,'wood');
    k.shadow(0,0,4.816,2.827,.018,.534);
    box(-.418,.886,.011,1.567,.103,.706,0x572f20,'wood');
    for(const s of sides)box(-.418+s*.579,1.087,.011,.125,.422,.508,0x6c4431,'wood');
    cyl(-.418,1.269,0,.127,.127,1.596,slate,'metal',20,0,0,HALF);
    for(let j=0;j<32;j++)ring(-.939+j*.033,1.267,0,.242,.017,j%4?0xc67942:0xb05e39,'metal',HALF);
    for(const s of sides){
      const x=-.426+s*.492;
      k.curve([[x,1.267,.229],[x,1.146,.329],[x,.969,.362],[x-.083,.962,.296]],.011,brass,'metal');
      cyl(x-.083,.949,.296,.025,.036,.106,brass,'metal');
    }
    box(1.039,.876,-.124,.695,.077,.617,0x633e2d,'wood');
    cyl(1.037,1.199,-.135,.193,.193,.574,0x759998,'glass',22);
    cyl(1.037,1.083,-.135,.182,.182,.342,0x418b9d,'solid',22);
    cyl(1.037,1.476,-.135,.213,.213,.059,brass,'metal',22);
    for(const s of sides)cyl(1.037+s*.1,1.54,-.135,.028,.029,.131,brass,'metal');
    beam([.937,1.607,-.135],[.463,1.323,.013],.012,0x342223,'metal');
    f.book(.634,.847,.487,.137,true);
  });
  block(ax,az,1.627,3.429);
  const gx=aw*.315;
  globe(k,gx,1.002,az,.438);
  cyl(gx,.492,az,.215,.258,.984,0x633720,'wood');
  block(gx,az,.907,.934);
  a.views(['研讨室',1.276,4.938,-.436,1.541,-4.128],['线圈',-.447,az+.592,ax,1.286,az+.371],
    ['木柜',2.321,1.889,W,1.639,-.211],['科学史展间',.162,Z+ad-.892,ax,1.159,az],
    ['长桌',-2.246,-4.005,.671,1.247,2.819]);
};
STUDY_BUILDERS.stanhope=function stanhope(ctx){
  const {k,a,info,f,block}=ctx,{W,Z}=a,{w,d,h}=info;
  const {box,at,cyl,beam}=k;
  const ivory=0xf2ede2,wood=0xb6885f,iron=0x584438;
  ctx.upper=[];ctx.lightRig=[1.087,.853,.648,.648];
  a.slab(0xc9a47a,'boards',ivory,ivory);
  ctx.reflect(0,.004,0,w,d,[0,1,0],.108,3.28);
  at(0,0,-Z,0,()=>{
    a.windowGrid(.826,.033,.093,2.662,3.076,4,3,0x574232,0,.048);
    a.archPane(.826,3.131,.097,2.684,1.374,1.342,'sky',0xfffaec,false);
    a.archFrame(.826,.015,.187,2.777,4.532,1.396,.102,ivory,'roof',false);
    for(let j=-3;j<=3;j++){
      const t=j*PI/8;
      beam([.826,3.166,.153],[.826+1.313*Math.sin(t),3.166+1.329*Math.cos(t),.153],.023,iron,'wood');
    }
    box(.826,.078,.448,2.846,.151,.708,0x806949,'stone');
  });
  at(-W,0,0,HALF,()=>{
    a.archPane(.119,2.116,.051,2.284,3.633,1.153,'roof',0x513d32,false);
    a.archFrame(.119,2.061,.102,2.383,3.781,1.194,.104,ivory,'roof',false);
    for(let i=0;i<11;i++){
      const height=(i+1)*.196,dist=3.031-.273*i;
      box(.119,height/2,dist,2.108,height,.282,0xe3ded1,'roof');
      box(.119,height,dist,2.117,.047,.311,wood,'paleOak');
    }
    for(const s of sides){
      const x=.119+s*1.007;
      for(let j=0;j<11;j++){
        const ht=(j+1)*.196+.733;
        box(x,ht*.5,3.031-.273*j,.113,ht,.275,ivory,'wall');
      }
      beam([x-.047*s,1.043,3.232],[x-.047*s,3.062,.277],.046,iron,'wood');
    }
    a.archPane(3.671,0,.073,1.514,2.953,.79,'wall',0x855b3b,false);
    a.archFrame(3.671,.08,.119,1.667,2.878,.823,.101,ivory,'roof',false);
  });
  block(-W+1.718,-.119,3.143,2.391);
  at(W,0,0,-HALF,()=>{
    for(const z of [-3.833,0,3.617]){
      a.windowGrid(z,1.059,.063,1.619,2.161,4,4,ivory,1);
      a.archPane(z,3.218,.073,1.6,.843,.812,a.yard(1),0xffffff,false);
      a.archFrame(z,1.06,.141,1.716,3.16,.829,.048,ivory,'roof',false);
    }
  });
  for(const z of [-3.648,2.627])a.lantern(.712,z,3.274,h,.242,.772,iron);
  box(0,5.106,Z-1.951,w,.168,3.611,ivory,'roof');
  f.plant(3,-Z+1.349,1.936);
  ctx.customAnnex=true;
  for(const t of sides)readingTable(ctx,t*2.233,Z+info.ad/2,1.721,.949,2,HALF,true,false);
  a.views(['门厅',1.326,4.894,-.902,1.863,-3.711],['拱梯',1.543,1.693,-W,2.704,-.282],
    ['扇窗',.742,-3.306,.822,3.389,-Z]);
};
