function architecture(ctx) {
  const {k,info,season,block,wood,dark,accent,lamps,glazing,signName}=ctx;
  const {w,d,h,bays,aw,ad,ah,door,type,modern}=info;
  const {box,cyl,orb,ring,at,beam,plane,curve,shadow,textured}=k;
  const chapel=type==='chapel',sport=type==='gym'||type==='rink',classic=!modern&&!sport;
  const wall=chapel?0xbcae95:modern?0xe7e5dd:sport?0xbcb5a3:0xe9d8b9;
  const trim=chapel?0xd8c7aa:modern?0x617780:0xcda776;
  const base=chapel?0x887867:modern?0x787c79:dark;
  const lining=modern?'solid':'wood',casing=modern?ink:chapel?0xbba68a:dark;
  function windowPanel(x,y,z,b,wh,stained,index,arch){
    const paneKey=stained?'stained'+index%2:'courtyard'+index%2;
    textured(paneKey,()=>stained?glassMap(index%2+info.seed):treeline(info.seed,season,index%2),{unlit:true});
    glazing.add(k.finish(paneKey));
    at(x,y,z,0,()=>{
      const cap=arch?Math.min(b*.56,wh*.41):0,rect=wh-cap;
      box(0,rect*.5,.019,b+.108,rect+.067,.058,casing,lining);
      plane(0,wh*.5,.057,b,wh,0xffffff,paneKey);
      if(arch){
        spandrel(k,0,rect,.083,b*.5,cap,wh+.016,wall,true,.042);
        curve(archPoints(0,rect,.139,b*.5,cap),.085,trim,'stone');
        curve(archPoints(0,rect,.146,b*.457,cap*.93),.034,casing);
        for(const s of sides)curve(archPoints(b*.231*s,rect-.065,.148,b*.225,cap*.57),.034,casing);
        ring(0,rect+cap*.52,.153,b*.085,.033,casing);
      }else box(0,wh+.041,.108,b+.26,.116,.25,casing,lining);
      for(const s of sides){
        box(s*(b*.5+.04),rect/2,.101,.135,rect+.123,.245,trim,chapel?'stone':lining);
        box(s*b*.467,rect/2,.114,.051,rect,.094,casing,lining);
      }
      const cols=stained?3:b>2.5?4:2;
      for(let i=1;i<cols;i++){
        const a=i/cols,hh=rect+(arch?cap*.49:0);
        box(b*(a-.5),hh*.5,.121,modern?.049:.061,hh,.082,casing,lining);
      }
      const rows=Math.max(2,Math.ceil(rect/(modern?1.92:1.16)));
      for(let i=1;i<=rows;i++)box(0,rect*i/rows,.119,b,.041,.067,casing,lining);
      box(0,-.063,.096,b+.36,.132,.395,trim,'stone');
      box(0,-.154,.046,b+.21,.065,.28,base,lining);
    });
  }
  function wallPanel(x,z,yaw,len,hh,n,windows,annex=false) {
    at(x,0,z,yaw,()=>{
      const step=len/n,tall=hh>6.4;
      const isHall=annex&&type==='council';
      const panelH=chapel?1.62:modern?.58:Math.min(1.38,hh*.227);
      const masonry=isHall||chapel;
      box(0,hh/2,-.15,len+.066,hh,.30,isHall?0xd9cfc0:wall,isHall?'marble':'wall');
      box(0,panelH*.5,.019,len,panelH,.054,masonry?0xb3a38e:modern?0xb6bcb8:wood,masonry?'marble':lining);
      for(const [y,height,depth,c]of [[.103,.205,.154,base],[panelH,.102,.121,base],[panelH+.071,.047,.156,trim],[hh-.22,.394,.203,casing],[hh-.421,.072,.306,trim]]){
        box(0,y,.044,len,height,depth,c,masonry?'stone':lining);
      }
      const np=Math.max(2,Math.round(len/1.03)),pw=len/np;
      if(!modern&&!sport)for(let i=0;i<np;i++){
        const xx=pw*(i+.5)-len/2;
        box(xx,panelH*.535,.058,pw-.096,panelH-.32,.033,masonry?0xab9983:dark,masonry?'stone':lining);
        box(xx,panelH*.535,.083,pw-.179,panelH-.392,.036,masonry?0xc9bca6:wood,masonry?'marble':lining);
      }
      for(let i=0;i<n;i++){
        const xx=step*(i+.5)-len*.5;
        if(i>0){
          const px=xx-step*.5;
          box(px,hh*.5,.104,chapel?.46:modern?.18:.231,hh,.263,masonry?trim:casing,masonry?'stone':lining);
          if(classic){
            box(px,hh*.5,.212,.118,hh-.32,.096,trim,'stone');
            for(const yy of [panelH+.14,hh-.53])box(px,yy,.124,.427,.151,.341,trim,'stone');
          }
        }
        if(isHall){
          box(xx,2.38,.12,step*.77,1.71,.096,0xf1e6d5,'marble');
          // Thin stone inlay panels, without inventing any memorial names.
          for(const s of sides)box(xx+s*step*.315,2.38,.178,.016,1.46,.02,bronze,'metal');
          for(let j=0;j<4;j++)box(xx,2.84-j*.14,.181,step*[.36,.45,.41,.27][j],.021,.024,0x92794c,'metal');
        }else if(windows&&(type==='council'||type==='debate')&&!annex&&i%2===1){
          box(xx,hh*.501,.051,step*.721,hh-.726,.091,wood,'wood');
          box(xx,hh*.501,.117,step*.674,hh-.967,.083,dark,'wood');
          if(hh>7.7)windowPanel(xx,hh*.564,.171,step*.571,hh*.301,false,i,true);
        }else if(windows){
          const y=sport?hh*.56:chapel&&!annex?1.93:Math.max(1.04,panelH+.26);
          const winH=hh-y-(sport?.97:chapel&&!annex?2.1:Math.min(.99,hh*.16));
          const high=winH>5.35&&!annex&&!chapel&&!sport&&!modern;
          const bw=step*(modern?.86:chapel?.67:.59);
          windowPanel(xx,y,.008,bw,high?winH*.45:winH,chapel||type==='rotunda',i,classic&&!sport);
          if(high)windowPanel(xx,y+winH*.536,.008,bw,winH*.464,false,i+1,true);
        }
        if(!annex&&windows&&tall&&classic&&!chapel&&i%2===0) {
          for(const s of sides) sconce(xx+s*step*.397,Math.min(3.09,hh*.48),.105);
        }
      }
    });
  }
  function sconce(x,y,z){
    box(x,y,z,.124,.43,.089,bronze,'metal');
    beam([x,y-.15,z],[x,y-.15,z+.237],.026,brass,'metal');
    cyl(x,y+.043,z+.23,.1,.082,.299,0xffdf9a,'lit');
    for(const s of sides)cyl(x,y+.045+.16*s,z+.23,.115,.108,.046,brass,'metal');
  }
  function column(x,z,hh,r,styled=true){
    shadow(x,z,r*6.4,r*5.7);
    const color=modern?slate:0xbfae97;
    cyl(x,hh*.5,z,r*.9,r,hh,color,'stone',styled?12:8);
    if(styled)for(let a=0;a<8;a++){
      cyl(x+r*.843*Math.sin(a*PI/4),hh*.5,z+r*.843*Math.cos(a*PI/4),r*.223,r*.267,hh-.6,trim,'stone',8);
    }
    for(const [yy,t,rad]of [[.14,.28,1.49],[.34,.115,1.34],[.45,.12,1.2],[hh-.28,.15,1.19],[hh-.165,.085,1.34],[hh-.052,.132,1.51]]){
      cyl(x,yy,z,r*rad,r*rad,t,modern?slate:trim,'stone',12);
    }
    block(x,z,r*2.86,r*2.86);
  }
  function chandelier(x,z,y,r,top=h,n=8){
    cyl(x,(top+y)*.5,z,.023,.023,top-y,bronze,'metal',7);
    if(modern||sport){
      box(x,y,z,r*1.99,.114,.28,slate,'metal');
      box(x,y-.078,z,r*1.96,.048,.237,0xfff3d9,'lit');
      for(const s of sides)beam([x+s*r*.85,y,z],[x+s*r*.85,top,z],.009,slate,'metal');
    }else {
      for(const dy of [0,.151])ring(x,y+dy,z,r,.029,brass,'metal',0,HALF);
      orb(x,y+.075,z,.148,.21,.148,brass,'metal');
      for(let i=0;i<n;i++) {
        const a=i*TAU/n,xx=x+r*Math.cos(a),zz=z+r*Math.sin(a);
        beam([xx,y-.023,zz],[xx,y+.232,zz],.026,bronze,'metal');
        cyl(xx,y+.313,zz,.062,.063,.271,0xffe0a0,'lit',8);
        cyl(xx,y+.193,zz,.109,.056,.091,brass,'metal',9);
        if(i%2===0){
          beam([xx,y+.073,zz],[x,y+r*1.35,z],.018,brass,'metal');
          beam([xx,y+.036,zz],[x,y+.036,z],.023,brass,'metal');
          orb(xx,y-.087,zz,.049,.099,.049,brass,'metal');
        }
      }
    }
    const glow=textured('downlight',()=>softMap(),{unlit:true,transparent:true,depthWrite:false,opacity:.14,blending:THREE.AdditiveBlending});
    plane(x,.023,z,r*6,r*6,0xffc066,glow,0,-HALF);
    lamps.add(k.finish(glow));
  }
  function ceiling(wd,len,yy,zz,n,lite=false){
    const truss=!lite&&(sport||type==='dining'||type==='theater'||type==='concert');
    const glass=!lite&&['chemistry','science','gallery','modernLibrary'].includes(type);
    const tc=modern||sport?0x59666b:dark,finish=modern||sport?'metal':'wood';
    const step=len/n,high=truss?Math.min(1.98,yy*.19):0;
    box(0,yy+.145+high,zz,wd+.5,.29,len+.32,classic?0xdecaad:0xe0ded5,'roof');
    for(const s of sides)box(s*wd/2,yy+high*.5,zz,.38,.25+high,len+.2,tc,finish);
    for(const s of sides)box(0,yy+high*.5,zz+len/2*s,wd,.28+high,.36,tc,finish);
    for(let i=0;i<=n;i++){
      const z=zz-len*.5+i*step;
      box(0,yy-.222,z,wd,.241,.22,tc,finish);
      if(truss){
        const depth=yy+high-.29;
        for(let a=-4;a<4;a++){
          const x=a*wd/8;
          beam([x,a%2?yy-.154:depth,z],[x+wd/8,a%2?depth:yy-.154,z],.078,tc,finish,.128);
          beam([x,yy-.191,z],[x,depth,z],.047,tc,finish);
        }
      }
      if(i===n)continue;
      if(glass){
        const span=wd*.58,cols=5;
        for(let j=0;j<cols;j++){
          const xx=span*((j+.5)/cols-.5);
          box(xx,yy-.051,z+step/2,span/cols-.123,.088,step-.25,0xcdeafb,'sky');
          box(xx,yy-.161,z+step/2,span/cols,.09,.079,tc,'metal');
        }
      }else if(!truss&&!modern){
        const ncols=Math.ceil(wd/2.95),cw=wd/ncols;
        for(let j=0;j<ncols;j++){
          const xx=cw*(j+.5)-wd/2;
          box(xx,yy-.035,z+step*.5,cw-.208,.082,step-.298,wood,'lining');
          box(xx,yy-.097,z+step*.5,cw-.314,.06,step-.417,0xb99458,'lining');
          box(xx,yy-.157,z+step*.5,cw-.418,.078,step-.541,0x976a44,'lining');
        }
      }
    }
    const across=glass?10:Math.ceil(wd/2.95);
    for(let j=1;j<across;j++)box(wd*(j/across-.5),yy+high-.18,zz,.136,.242,len,tc,finish);
  }
  function suite(custom=false){
    const rear=d*.5;
    const floor=chapel?0xb3a78e:modern?type==='gym'?0xcba475:0xc0bcb2:type==='rink'?0xadc7d6:0xae825c;
    if(!custom)box(0,-.103,0,w+.12,.206,d,floor,'floor');
    box(0,-.103,rear+ad*.5,aw,.206,ad,type==='council'?0xd9cdb6:floor,'floor');
    for(const s of sides){
      if(!custom)wallPanel(s*w/2,0,-s*HALF,d,h,bays,!['theater','concert','gallery','astronomy'].includes(type));
      wallPanel(s*aw/2,rear+ad*.5,-s*HALF,ad,ah,2,type!=='council',true);
    }
    if(!custom)wallPanel(0,-rear,0,w,h,Math.max(2,Math.round(w/4)),false);
    wallPanel(0,rear+ad,PI,aw,ah,2,false,true);
    // Shared opening: both rooms occupy one coordinate system and can be walked through.
    const spring=Math.min(2.53,ah-.89),rise=Math.min(ah-spring-.19,door*.39),head=spring+rise;
    for(const s of sides){
      const span=(w-door)/2,xx=(w+door)*s*.25;
      box(xx,h/2,rear,span,h,.285,wall,'wall');
      for(const y of [.168,1.094,h-.32])box(xx,y,rear,span,.18,.41,casing,lining);
      if(aw-door>3.3) {
        const cx=s*(door*.5+(aw-door)*.25);
        if(type==='council'){
          box(cx,2.17,rear+.16,1.721,1.783,.127,0xc5b7a2,'marble');
          box(cx,2.17,rear+.222,1.562,1.645,.063,0xe0d5c1,'marble');
          ctx.f.plaque(cx,2.61,rear+.274,1.24,s<0?'NASSAU HALL':'MEMORIAL ATRIUM',s<0?'1756':'1920');
          for(let i=0;i<7;i++)box(cx,2.284-i*.083,rear+.262,.782+.174*Math.cos(i*3.2),.019,.031,brass,'metal');
        }else if(ah>3) ctx.f.picture(cx,2.139,rear+.207,.987,1.274,s+4,modern?'art':'landscape');
      }
      for(const v of sides){
        box(s*(door*.5+.074),spring/2,rear+.142*v,.203,spring,.247,trim,'stone');
        box(s*(door*.5+.082),spring-.094,rear+.168*v,.324,.24,.29,base,'stone');
        sconce(s*(door*.5+.518),2.29,rear+.167*v);
      }
    }
    if(modern||sport){
      box(0,(spring+h)/2,rear,door,h-spring,.285,wall,'wall');
      box(0,spring,rear,door+.31,.17,.42,casing,lining);
    }else{
      spandrel(k,0,spring,rear,door*.5,rise,h,wall,chapel,.29);
      for(const v of sides)curve(archPoints(0,spring,rear+v*.185,door/2,rise,chapel),.115,trim,'stone');
    }
    if(!custom&&h-head>.99)ctx.f.plaque(0,head+.508,rear-.219,2.19,'PRINCETON','CAMPUS ATLAS',PI);
    if(!custom&&type!=='chapel'&&type!=='astronomy'&&type!=='rotunda')ceiling(w,d,h,0,bays);
    if(!['peyton','whig','holder','blair','prospect'].includes(info.study?.room)){
      ceiling(aw,ad,ah,rear+ad/2,2,true);
      chandelier(0,rear+ad*.55,Math.min(ah-.87,3.44),.56,ah,6);
    }else if(info.study.room!=='peyton'){
      box(0,ah+.118,rear+ad/2,aw+.077,.237,ad+.129,0xf3eee1,'roof');
      if(info.study.room==='prospect')crystalLamp(ctx,0,rear+ad*.5,ah-1.78,ah,.764);
      else for(const u of [-1,1])ribbonLight(ctx,0,ah-.084,rear+ad/2+u*ad*.239,aw*.54,0,.109);
    }
    // The only exterior door. Its position is also the return target on the plan.
    at(0,0,rear+ad-.04,PI,()=>{
      for(const s of sides){
        box(s*.543,1.26,.121,1.06,2.52,.164,dark,'wood');
        for(const y of [.539,1.711]){
          box(s*.543,y,.214,.86,y<1?.814:1.182,.041,wood,'wood');
          box(s*.543,y,.245,.747,y<1?.711:1.071,.022,dark,'wood');
        }
        box(s*.123,1.08,.286,.044,.385,.06,brass,'metal');
      }
      box(0,2.55,.148,2.43,.157,.28,base,'wood');
      ctx.f.plaque(0,2.83,.196,1.07,'EXIT','CAMPUS');
    });
    if(ah>=3.68)ctx.f.plaque(0,Math.min(ah-.48,3.47),rear+ad-.221,2.16,signName,'PRINCETON ATLAS',PI);
  }
  return {suite,chandelier,column,windowPanel,sconce};
}
