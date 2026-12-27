// Architectural profiles traced in proportion to reference photos. Panels
// are attached to OSM edges, not used as surveyed outlines or real entrances.
function pediment(k,x,y,z,width,rise,depth,c,key='limestone'){
  k.gableFront(x,y,z,width,rise,depth,c,key);
  for(const s of sides){
    const angle=-s*Math.atan2(rise,width/2);
    k.box(x+s*width*.25,y+rise*.5,z-.032,Math.hypot(width/2,rise)+.363,.198,depth+.319,0xddd2be,key,0,0,angle);
  }
  k.box(x,y-.025,z-.032,width+.488,.219,depth+.415,0xddcfb8,key);
}
function porch(k,spec){
  const {entry:e,b,h}=spec,{at,box,cyl,beam,ring}=k;
  const old=b.id==='141233381',nassau=b.id==='27341267';
  const bright=0xefe5d1,shale=0x574438,stone=0xbfad95;
  if(!e)return;
  at(e.x,0,e.z,e.angle,()=>{
    if(old||b.id==='141233380'){
      const width=Math.min(e.len-.15,old?9.843:3.812);
      box(0,.229,1.109,width,.431,2.682,stone,'granite');
      for(let j=0;j<3;j++)box(0,.236-j*.064,2.449+j*.346,width*.419,.421-.124*j,.411,0xb4a383,'granite');
      for(let j=0;j<4;j++){
        if(!old&&j!==0&&j!==3)continue;
        const x=width*(j/3-.5)*.917;
        cyl(x,2.678,2.132,.139,.168,4.581,bright,'render',14);
        for(const y of [.539,.729,4.713,4.874])cyl(x,y,2.132,.229,.224,.164,bright,'render',14);
        for(const y of [.52,4.973])box(x,y,2.132,.526,.185,.548,bright,'render');
      }
      box(0,5.064,1.323,width+.322,.251,2.985,bright,'render');
      box(0,5.293,1.311,width+.341,.249,3.062,0x716c5d,'metal');
      for(const t of sides)box(0,5.19+t*.171,1.41,width+.449,.104,3.041,0xe2dbce,'render');
      box(0,1.768,.448,1.496,2.622,.146,old?0x24312a:0x39352f,'wood');
      for(const s of sides)box(s*.831,1.779,.533,.143,2.727,.264,bright,'render');
      cyl(0,3.143,.378,.887,.896,.166,0x695839,'solid',22,0,HALF);
      k.curve(archPoints(0,3.151,.543,.923,.911,false,16),.088,bright,'render');
      for(let j=1;j<=7;j++)beam([0,3.127,.545],[.891*Math.cos(j*PI/8),3.127+.867*Math.sin(j*PI/8),.545],.019,bright);
      box(0,3.128,.556,1.972,.115,.211,bright,'render');
      k.orb(.543,1.579,.571,.061,.058,.062,brass,'metal');
      if(!old){
        for(let j=-19;j<=19;j++)box(j*.312,h-.364,.251,.128,.313,.293,bright,'render');
        for(const s of sides)box(5.356*s,h-.008,-2.098,.768,2.796,.829,stone,'granite');
      }
      if(old)for(const s of sides)box(s*width*.387,h+.532,-2.586,.856,2.435,.998,0x985e3f,'granite');
    }else if(b.id==='141233382'){
      // Paired round sash heads and a raised central portal.
      const wd=e.len;
      box(0,h/2,.261,wd,h-.12,.547,0x856252,'rubble');
      pediment(k,0,h,.434,wd*.502,2.446,.517,0x755749,'rubble');
      for(const s of sides){
        const u=s*wd*.309;
        facadeLight(k,u,4.139,.604,2.522,5.659,bright,3,false);
        k.curve(archPoints(u,9.867,.731,1.397,1.38,false),.126,bright,'limestone');
        for(let j=-4;j<=4;j++){
          const x=j*.251,t=Math.sqrt(1-(x/1.327)**2)*1.318;
          box(u+x,9.834+t/2,.628,.221,t,.088,0x46565c);
        }
        facadeLight(k,u,.857,.606,2.142,1.352,stone,3,false);
        box(s*2.876,h*.583,.676,.415,h*.816,.399,0xa3846c,'limestone');
        for(let q=0;q<3;q++)box(s*(1.74+q*.19),5.716,.774,.111,5.81,.221,bright,'limestone');
      }
      box(0,4.744,.791,3.092,5.338,.164,0x302822,'wood');
      for(let j=0;j<10;j++){
        const y=2.226-.211*j;
        box(0,y*.5,.924+j*.317,3.693,y,.393,0xae9d8c,'granite');
      }
      for(const s of sides){
        beam([s*1.704,3.265,.883],[s*1.704,1.147,4.071],.049,ink,'metal');
        for(let i=0;i<6;i++)cyl(s*1.704,2.686-i*.374,1.081+i*.558,.026,.026,1.041,ink,'metal');
      }
      k.curve(archPoints(0,7.181,.825,1.733,1.711,false),.179,bright,'limestone');
      for(let j=1;j<9;j++)beam([0,7.196,.804],[1.553*Math.cos(j*PI/9),7.196+1.553*Math.sin(j*PI/9),.804],.034,bright,'limestone');
      box(0,9.529,.702,4.919,.331,.742,bright,'limestone');
    }else if(nassau){
      // A clocked central pavilion with a limestone doorcase.
      for(const s of sides){
        box(1.762*s,2.427,.438,.34,3.189,.42,stone,'limestone');
        box(1.817*s,.927,.524,.569,.289,.684,bright,'limestone');
        box(1.812*s,4.136,.498,.593,.243,.596,bright,'limestone');
        for(let j=0;j<3;j++)box(.65*s,1.367+j*.871,.432,1.013,.719,.08,0x5b3522,'wood');
        for(const y of [1.696,2.68])box(.653*s,y,.481,1.104,.054,.086,0x34251b,'wood');
        for(let j=0;j<3;j++){
          const y=.67-.172*j;
          box(2.431*s,y/2,.94+.561*j,.612,y,1.121,0x968976,'granite');
        }
        k.orb(.139*s,2.167,.523,.047,.077,.054,brass,'metal');
      }
      box(0,4.347,.396,4.212,.263,.846,bright,'limestone');
      box(0,4.616,.381,4.623,.199,.976,stone,'limestone');
      for(let j=-10;j<=10;j++)box(.191*j,4.467,.849,.11,.097,.121,bright,'limestone');
      for(let j=-12;j<=12;j++)box(.495*j,15.765,.416,.181,.369,.402,stone,'limestone');
      // Ionic window crowns above the doorway.
      for(const y of [7.616,13.257]){
        box(0,y+.837,.171,2.568,.214,.39,stone,'limestone');
        for(const t of sides)box(t*1.094,y-.302,.101,.186,2.264,.239,stone,'limestone');
      }
    }else if(['27364709','27364736'].includes(b.id)){
      const width=Math.min(e.len,11.8);
      pediment(k,0,h+.087,1.952,width+.522,2.244,2.071,0xdcd4c5,'limestone');
      for(let j=0;j<5;j++){
        const th=.711-.124*j;
        box(0,th/2,1.806+j*.187,width+.131+j*.229,th,.479,0xc5bbaa,'limestone');
      }
      for(let j=0;j<6;j++){
        const x=(j/5-.5)*width*.913;
        for(let t=0;t<14;t++){
          const ang=t*TAU/14,dx=.45*Math.sin(ang),dz=.45*Math.cos(ang);
          beam([x+dx*1.014,.86,1.073+dz*1.014],[x+dx*.842,h-1.165,1.073+dz*.842],.031,0xc9bfae,'limestone');
        }
        for(const yy of [.974,h-1.498,h-1.354])cyl(x,yy,1.072,.541,.545,.139,bright,'limestone',16);
        for(const s of sides)ring(x+.432*s,h-1.247,1.541,.164,.078,bright,'limestone',0,0,0,14);
      }
      for(let j=-16;j<=16;j++)box(j*.337,h-.291,2.066,.161,.251,.187,stone,'limestone');
    }
  });
}
function collegeGables(k,roofKit,spec){
  const {b,h,entry,allSides}=spec,id=b.id;
  const east=id==='r34660',nassau=id==='27341267';
  const red=east||id==='40719692'||id==='27341386';
  const city=['141447465','40719652','40718042','40718784','40719672','141297741','27341305','r34377','302942852','1086611652'];
  const stone=red?0x91604a:0x918577,cap=red?0xb08368:0xd1c2aa;
  const slate=0x465361;
  const old=city.includes(id)||east;
  for(const e of allSides){
    if(e.len<7.8||!e.outer&&!east)continue;
    if(nassau&&e.i===18)k.at(e.x,0,e.z,e.angle,()=>{
      pediment(k,0,h+.103,.285,e.len,3.096,.981,0xb19775,'rubble');
      k.box(0,8.77,.204,6.446,12.232,.442,0xd4ba95,'limestone');
      facadeLight(k,0,3.626,.528,4.637,7.006,0xe2d1b2,4,false);
      k.curve(archPoints(0,10.899,.693,2.873,2.824,false),.163,0xe0cdb2,'limestone');
      for(let i=-7;i<=7;i++){
        const x=i*.328,l=Math.sqrt(1-(x/2.735)**2)*2.676;
        k.box(x,10.886+l/2,.575,.304,l,.083,0x6a7876);
      }
      for(const s of sides)k.box(s*2.861,7.034,.595,.351,7.467,.237,0xe6d5b2,'limestone');
    });
    if(!old)continue;
    const n=Math.max(1,Math.floor(e.len/(east?4.414:7.271)));
    const small=east||id==='40719652',scale=small?.776:1;
    roofKit.at(e.x,h-.238,e.z,e.angle,()=>{
      for(let j=0;j<n;j++){
        const x=e.len*((j+.5)/n-.5);
        if(byArcade.get(id)?.some(p=>Math.abs(p.across(e.x+e.nz*x,e.z-e.nx*x))<6&&Math.abs(p.along(e.x+e.nz*x,e.z-e.nx*x))<p.len/2+2))continue;
        const z=small?-.573:-.261,width=scale*3.29,rise=scale*2.271;
        roofKit.box(x,.982,z-1.062,width,2.112,2.236,stone,'rubble');
        facadeLight(roofKit,x,.166,z+.141,width*.689,1.584,cap,2,false);
        pediment(roofKit,x,2.012,z+.197,width,rise,.546,stone,red?'brownstone':'rubble');
        for(const s of sides){
          const angle=-s*Math.atan2(rise,width/2);
          roofKit.box(x+s*width/4,2.073+rise/2,z-1.271,Math.hypot(width/2,rise)+.18,.195,3.127,slate,'roofSlate',0,0,angle);
        }
        if(!small&&j%3===1){
          const u=x+2.126;
          roofKit.box(u,1.679,-2.446,1.068,4.148,.994,stone,'rubble');
          for(const y of [3.187,3.627])roofKit.box(u,y,-2.447,1.243,.207,1.189,cap,'limestone');
          for(const t of sides)roofKit.cyl(u+t*.268,4.019,-2.445,.154,.189,.741,0x70534b,'granite',8);
        }
      }
    });
    if(east||id==='40718042'||id==='141447465'){
      k.at(e.x,0,e.z,e.angle,()=>{
        for(const q of [-1,1]){
          const t=q*(e.len/2-.351);
          k.box(t,h*.495,.292,.577,h,.634,stone,'rubble');
          for(const y of [1.314,h*.411,h*.746,h-.511])k.box(t,y,.334,.874,.279,.934,cap,'limestone');
        }
      });
    }
  }
}
