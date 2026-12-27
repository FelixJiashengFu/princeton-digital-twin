function lounge(ctx) {
  const {k,f,info,arch,block,wood,dark,accent}=ctx,{w,d,h,type}=info;
  const house=type==='house',lobby=type==='lobby',cafe=['cafe','shop'].includes(type);
  const {box,orb,at,cyl,shadow}=k;
  const end=-d*.5;
  if(cafe){
    f.chalk(0,Math.min(2.34,h*.55),end+.281,Math.min(w*.457,4.473));
    const size=w*.627,zz=end+2.086;
    box(0,.531,zz,size,1.06,.734,wood,'wood');
    for(let i=0;i<Math.floor(size/.14);i++)box(i*.14-size/2+.106,.53,zz+.385,.054,.961,.056,dark,'wood');
    box(0,1.075,zz,size+.219,.102,.967,linen,'marble');
    box(0,.169,zz+.421,size-.098,.043,.062,brass,'metal');
    for(const s of sides)cyl(s*size*.413,.194,zz+.436,.032,.032,.383,brass,'metal');
    block(0,zz,size+.22,1.077);
    box(-.808,1.417,zz,.622,.547,.483,slate,'metal');
    box(-.808,1.435,zz+.227,.532,.288,.096,ink);
    for(let j=0;j<3;j++){
      cyl(-1.018+j*.202,1.749,zz,.072,.079,.086,linen);
      f.mug(.27+.241*j,1.128,zz+.079);
      const a=j*.398-1.29;
      cyl(a,1.484,end+.651,.106,.105,.522,0xba9771);
    }
    f.plant(1.433,zz,.652,true,1.132,false);
    for(const s of sides){
      if(type==='shop'){
        f.shelf((w*.5-.497)*s,.681,d*.51,2.311,-s*HALF);
        f.table(s*w*.237,1.453,1.178,d*.361,'study',0,false);
      }else for(let j=0;j<3;j++)f.table(s*w*.26,d*(j*.222-.148),.948,1.111,'coffee');
    }
  }else{
    if(!lobby)f.fireplace(0,end+.357,Math.min(3.081,w*.326));
    else f.picture(0,2.114,end+.212,2.441,1.948,2,'art');
    const double=d>12;
    for(const s of sides){
      f.shelf(s*w*.327,end+.511,Math.max(1.42,w*.211),Math.min(2.689,h-.655));
      f.couch(s*w*.29,-d*.11,Math.min(2.911,d*.281),-s*HALF,s>0?accent:0x5a7067);
      f.plant(s*(w/2-.743),-d*.257,1.644);
      const tx=s*w*.313,tz=d*.104;
      box(tx,.319,tz,.721,.637,.651,wood,'wood');
      box(tx,.673,tz,.79,.076,.718,dark,'wood');
      f.lamp(tx,.708,tz,false);block(tx,tz,.79,.72);
      if(double&&s<0)dormStudy(ctx,s*w*.336,d*.303,HALF);
      else if(double)f.table(s*w*.247,d*.298,1.253,2.315,'study');
      else f.picture(s*(w*.5-.254),2.155,d*.237,1.132,1.417,s+1,'landscape',-s*HALF);
    }
    f.carpet(0,-d*.113,w*.451,Math.min(5.883,d*.527),sides[info.seed%2]<0?'#793e2c':'#304f47');
    if(info.id==='141233380'){
      const zz=d*.297,x=-w*.261;
      f.table(x,zz,1.046,1.61,'blank',HALF,false);
      for(let j=0;j<16;j++)k.ring(x-.36+.047*j,1.103,zz,.211,.021,0xc0753d,'metal',HALF);
      box(x,.846,zz,.906,.103,.448,dark,'wood');
      cyl(x,1.102,zz,.123,.123,1.03,slate,'metal',16,0,0,HALF);
    }else if(house){
      const x=w*.316,zz=d*.304;
      f.table(x,zz,1.122,1.147,'blank',0,false);
      globe(k,x,.795,zz,.365);
    }
  }
  for(const s of sides)arch.chandelier(0,d*.218*s,Math.min(3.416,h-.778),Math.min(.698,w*.061),h,6);
}
function dining(ctx) {
  const {info,f,arch,k}=ctx,{w,d,h,bays}=info;
  for(const s of sides){
    for(const j of sides)f.table(s*w*.227,d*.183*j,1.376,d*.313,'dining');
    for(let i=0;i<3;i++)arch.chandelier(s*w*.218,(i-1)*d*.287,h*.603,1.027,h,10);
    f.picture(s*w*.302,3.962,-d*.5+.211,2.315,3.253,s+1);
    f.plant(s*w*.382,-d/2+1.172,2.183);
    for(let i=1;i<bays;i++){
      const z=d*(i/bays-.5);
      k.beam([s*(w*.5-.145),h-2.933,z],[s*w*.292,h-.171,z],.098,ctx.wood,'wood',.175);
      k.box(s*w*.396,h-1.134,z,w*.192,.177,.208,ctx.dark,'wood');
    }
  }
  f.fireplace(0,-d/2+.413,3.654);f.carpet(0,0,2.215,d*.817);
}
function lecture(ctx){
  const {k,f,info,arch,wood,dark,accent,block}=ctx,{w,d,h}=info;
  const end=-d/2;
  f.chalk(0,2.263,end+.311,Math.min(5.745,w*.52));
  for(const s of sides){
    f.plant(s*w*.397,end+1.194,1.783);
    f.plaque(s*w*.342,2.841,end+.263,1.472,'PRINCETON','SEMINAR');
  }
  k.box(-w*.127,.537,end+2.311,1.22,1.074,.763,wood,'wood');
  k.box(-w*.127,1.107,end+2.311,1.39,.093,.879,dark,'wood');
  f.book(-w*.127,1.151,end+2.311,0,true);
  block(-w*.127,end+2.311,1.41,.897);
  const rows=Math.max(3,Math.floor((d-6.81)/1.408)),span=w*.303;
  for(let i=0;i<rows;i++){
    const z=end+4.724+i*1.408,y=i*.064;
    for(const s of sides){
      const x=s*w*.24;
      k.box(x,(y+.042)/2,z+.222,span+.301,y+.042,1.406,0x886744,'wood');
      k.box(x,y+.741,z,span,.09,.466,wood,'wood');
      k.box(x,y+.442,z-.163,span-.157,.57,.073,dark,'wood');
      for(const a of sides)k.box(x+(span*.5-.135)*a,y+.371,z,.078,.741,.077,slate,'metal');
      for(let j=-1;j<=1;j++){
        f.chair(x+span*j*.317,z+.558,PI,accent,y+.042);
        if((j+i)%2===0)f.book(x+span*j*.317,y+.789,z,0,i===0||j===0);
      }
      block(x,z+.209,span+.329,1.419);
    }
  }
  for(const s of sides)for(let i=-1;i<=1;i++)arch.chandelier(s*w*.25,d*.249*i,h-.969,.851,h,6);
}
function gallery(ctx){
  const {k,f,arch,block,info}=ctx,{w,d,h,bays}=info;
  const {box,ring,orb,cyl,shadow}=k;
  for(const s of sides){
    for(let i=0;i<bays;i++){
      const z=d*((i+.5)/bays-.5);
      f.picture(s*(w/2-.238),2.481,z,2.226,2.784,i*2+s+3,'art',-s*HALF);
      k.beam([s*(w/2-1.537),h-.517,z],[s*(w/2-1.274),h-.826,z],.107,ink,'metal');
    }
    box(s*(w/2-1.537),h-.509,0,.119,.113,d,ink);
    for(const j of sides){
      const z=j*d*.163,x=s*w*.257;
      box(x,.424,z,.71,.128,3.041,ctx.wood,'wood');
      for(const a of sides)box(x,.231,z+a*1.033,.413,.457,.177,ink);
      shadow(x,z,1.717,4.418);block(x,z,.758,3.091);
    }
    f.picture(s*w*.275,2.678,-d/2+.243,2.654,3.319,s+1,'art');
  }
  for(const [i,x,z]of [[0,0,-d*.256],[1,-w*.103,d*.156],[2,w*.165,d*.274]]){
    const a=i?.7:1.521;
    box(x,.515,z,a*1.65,1.03,a*1.65,0xdccfbb,'marble');shadow(x,z,a*3.53,a*3.53);
    block(x,z,a*1.9,a*1.9);
    cyl(x,1.037+a*.426,z,a*.098,a*.146,a*.86,ink,'metal');
    cyl(x,1.064,z,a*.539,a*.539,.064,brass,'metal',32);
    for(let j=0;j<4;j++){
      if(info.id==='1086611652')cyl(x+Math.cos(j)*a*.34,1.01+a*.635,z+Math.sin(j)*a*.34,.038,a*.375,a*(1.644+.57*Math.cos(j)),[0x75a5b5,0x5d7589,0x8d6191,0x259592][j],'metal',6,0,.14*j,.21*Math.cos(j));
      else ring(x,1.089+a*1.156,z,a,.136*a,[0xc49041,0x305157,0x9b4d32,0x978643][j],'metal',j*.761,i*.421+j*.18,j*.65,60);
    }
    orb(x,1.089+a*1.156,z,a*.284,a*.284,a*.284,brass,'metal');
  }
  for(const s of sides)for(let i=-1;i<=1;i++)arch.chandelier(s*w*.239,d*.295*i,h-.847,.947);
}
function sideRoom(ctx){
  const {k,f,info,block,arch,accent,wood,dark}=ctx,{w,d,h,ah,aw,ad,door,type}=info;
  const z=(d+ad)/2,wx=aw*.5,az=d/2;
  if(['gallery','theater','concert','gym','rink','astronomy'].includes(type)){
    for(const s of sides){
      for(const j of sides)f.picture(s*(wx-.333),2.139,z+j*ad*.237,1.133,1.586,j+s+3,'art',-s*HALF);
      const x=s*(wx-1.157);
      k.box(x,.591,z,.951,1.181,.956,linen,'marble');
      if(type==='gym'||type==='rink')trophy(k,x,1.181,z,.338);
      else if(type==='astronomy')globe(k,x,1.181,z,.393);
      else{
        k.cyl(x,1.428,z,.043,.098,.57,ink,'metal');
        k.ring(x,1.77,z,.449,.079,brass,'metal',.67);
        k.ring(x,1.77,z,.449,.079,0x39565a,'metal',-.67);
        k.orb(x,1.77,z,.142,.142,.142,brass,'metal');
      }
      block(x,z,1.018,1.114);
    }
  }else if(['lecture','modernLibrary','chemistry','science'].includes(type)){
    for(const s of sides){
      const x=s*aw*.269;
      if(type==='chemistry'||type==='science')exhibitBench(ctx,s*(wx-.992),z,-s*HALF);
      else f.table(x,z,1.111,Math.min(ad*.484,3.682),'seminar');
    }
  }else if(type==='council'||type==='chapel'){
    for(const s of sides){
      f.plant(s*(wx-1.116),az+ad-.832,1.597);
      const x=s*(wx-.748);
      k.box(x,.484,z,.736,.158,ad*.515,wood,'wood');
      for(const v of sides)k.box(x,.231,z+v*ad*.183,.614,.459,.222,dark,'wood');
      block(x,z,.762,ad*.553);
    }
    f.carpet(0,z,door*.691,ad*.919,type==='chapel'?'#7d3b30':'#30443e');
  }else{
    for(const s of sides){
      if(s<0||type==='library')f.shelf((wx-.452)*s,z,Math.min(ad*.741,3.854),Math.min(ah-.547,2.884),-s*HALF);
      else f.couch((wx-.894)*s,z,ad*.49,-s*HALF,accent);
      if(aw>8.3)f.plant(s*(wx-.879),az+ad-.616,1.45);
    }
    f.carpet(0,z,Math.min(door*.813,2.9),ad*.862);
  }
}
