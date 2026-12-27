// Two distinct historic interiors. No claim about the present office occupants.
function stoneHearth(ctx,x,z,width,angle,high=false){
  const {k,a,block}=ctx,{box,at,cyl}=k;
  at(x,0,z,angle,()=>{
    const color=0xe2ca9f,h=high?2.517:1.956;
    box(0,h*.5,0,width,h,.496,color,'chalk');
    for(const s of sides){
      box(s*width*.428,h*.458,.291,width*.126,h*.916,.227,0xe5cfad,'marble');
      a.frames(s*width*.429,h*.527,.467,width*.093,h*.793,0xbaa486,.044,'stone');
      for(let i=0;i<3;i++)k.ring(width*.429*s,h*(.253+.251*i),.501,.063,.023,0xac8851,'metal',0,0,0,13);
    }
    a.cornice(0,h+.015,0,width+.273,.631,0xf8e1b8,'marble',1.012);
    a.archPane(0,.141,.266,width*.69,h*.702,.312,'lining',0x241918,false);
    a.archFrame(0,.156,.319,width*.691,h*.702,.312,.092,color,'stone',false);
    box(0,.071,.251,width+.24,.142,.926,0x8e7762,'stone');
    for(let i=-6;i<=6;i++)cyl(i*width*.041,.442,.508,.013,.014,.559,bronze,'metal',7);
    for(const y of [.277,.683])box(0,y,.491,width*.534,.036,.03,bronze,'metal');
    for(const v of sides){
      cyl(.82*v,h+.159,.338,.062,.09,.356,brass,'metal');
      k.orb(.82*v,h+.325,.339,.083,.093,.083,0x7c5a33,'metal');
    }
  });
  block(x,z,width+.274,1.58,angle);
}
function paneledRoom(ctx,office=false){
  const {k,f,a,arch,info}=ctx,{h,d,w}=info,{Z,W}=a;
  const {at,box,ring,cyl}=k;
  const walnut=0x5d3322,oak=0x85492e,ivory=0xece4d1;
  ctx.upper=[];ctx.lightRig=[1.09,.843,.681,.778];ctx.fov=58;
  a.slab(office?0x82533a:0x425553,office?'boards':'rug',ivory,0xbca890);
  function wall(len,side){
    const cap=office?3.514:h-.396;
    if(side!==1){
      const n=Math.ceil(len/.763);
      for(const [y,t]of [[0,1.065],[1.072,cap-1.826],[cap-.755,.759]])a.panels(len,y,t,n,walnut,oak);
    }else{
      for(const s of sides)at(s*(W+info.door/2+.129)/2,0,0,0,()=>{
        const n=W-info.door/2-.142;
        a.panels(n,0,1.087,4,walnut,oak);
        a.panels(n,1.116,cap-1.127,4,walnut,oak);
      });
    }
    a.cornice(0,cap,.064,len,.281,walnut,'wood',.618);
    a.cornice(0,h,.014,len,.367,ivory,'roof',1.101);
    for(let v=-1;v<=1;v+=2)arch.sconce(len*.327*v,2.677,.231);
  }
  a.sidesAt(s=>{
    wall(d,0);
    if(!office&&s<0){
      for(const u of [-3.953,.014,3.928]){
        a.windowGrid(u,.518,.211,2.721,3.179,4,3,0xd3c8ae,1,.04);
        a.frames(u,2.121,.328,2.884,3.388,walnut,.104,'wood');
        for(const t of sides){
          k.ring(u+t*.684,2.749,.33,.156,.014,0x696663,'metal');
          box(u+t*1.434,2.119,.283,.138,3.686,.226,oak,'wood');
        }
      }
    }
    if(office&&s<0)box(0,h/2,.155,4.076,h,.32,0xd2bf9a,'chalk');
    if(office&&s>0){
      for(const t of sides){
        f.shelf(t*3.618,.433,2.931,3.103,0,0,false);
        for(let j=-1;j<=1;j++)a.frames(t*3.618+j*.964,1.574,.674,.959,2.968,oak,.043);
        box(t*3.618,3.345,.353,3.106,.197,.681,walnut,'wood');
      }
      box(0,1.39,.266,1.732,2.782,.188,walnut,'wood');
      for(let v=0;v<3;v++)a.frames(0,.517+.884*v,.391,1.427,.741,oak,.071);
      box(-.615,1.191,.478,.126,.354,.052,brass,'metal');
    }
  });
  a.ends(s=>{
    wall(w,s);
    if(office&&s<0){
      a.windowGrid(0,.762,.231,5.744,3.568,8,3,walnut,1,.073);
      for(let j=-2;j<=2;j++)box(j*1.443,2.462,.331,.142,3.904,.189,walnut,'wood');
      box(0,3.337,.383,6.122,.171,.21,oak,'wood');
      box(0,.633,.412,6.122,.143,.506,oak,'wood');
    }
  });
  if(office)for(let j=-4;j<=4;j++)box(0,h-.123,j*1.28,w,.248,.184,walnut,'wood');
  else{
    for(const s of sides)box(s*3.162,h-.056,0,.067,.077,d,0xdfd4bd,'metal');
    for(let i=0;i<6;i++)for(const s of sides)cyl(s*3.162,h-.164,(i-2.5)*2.166,.047,.074,.169,ivory,'roof',10,0,0,.53*s);
  }
  for(const z of [-2.814,2.317]){
    const ht=office?3.312:2.899;
    cyl(0,(h+ht)/2,z,.018,.022,h-ht,bronze,'metal');
    ring(0,ht,z,.532,.043,brass,'metal',0,HALF);
    for(let i=0;i<6;i++){
      const x=.523*Math.cos(TAU*i/6),v=z+.523*Math.sin(TAU*i/6);
      k.beam([0,ht+.336,z],[x,ht,v],.014,bronze,'metal');
      cyl(x,ht-.096,v,.075,.093,.217,0xffe2a3,'lit');
      a.lightCard(x,ht-.159,v,.728,.724,0xffcf77);
    }
  }
}
STUDY_BUILDERS.study1879=function earlyOffice(ctx){
  const {a,k,f,block}=ctx,{W,Z}=a;
  const {box,at,cyl}=k;
  paneledRoom(ctx,true);
  stoneHearth(ctx,-W+.672,.436,3.768,HALF,true);
  for(const t of sides){
    block(W-.387,t*3.618,.673,3.213);
    f.chair(-3.693,t*3.592,HALF,0x4a2723);
    block(-3.693,t*3.592,.617,.635);
    f.chair(t*2.461,-Z+1.339,0,0x613b29);
    block(t*2.461,-Z+1.339,.631,.662);
  }
  f.carpet(.124,.231,5.831,9.728,'#784134');
  at(.217,0,.196,0,()=>{
    k.shadow(0,0,3.326,6.831,.021,.518);
    box(0,.816,0,1.612,.109,4.655,0x845437,'wood');
    box(0,.702,0,1.523,.154,4.543,0x4a2d21,'wood');
    for(const t of sides){
      box(0,.358,1.839*t,1.348,.705,.153,0x6b4026,'wood');
      box(0,.081,1.839*t,1.511,.159,.369,0x583724,'wood');
      for(const s of sides){
        cyl(.529*s,.377,1.838*t,.113,.126,.586,0x8e6347,'wood');
        k.ring(.477*s,.452,1.959*t,.126,.034,0xb17f48,'wood');
      }
      f.book(.211*t,.873,.819*t,t*.418,t>0);
    }
    for(let i=0;i<5;i++)f.book(-.254,.876+.067*i,-1.646,i*.055);
    box(.124,.875,-.214,.938,.011,.628,0x485044,'fabric');
    for(let j=0;j<5;j++)box(.164,.884+j*.002,-.256,.396,.002,.252,0xcdbb9e,'roof',-.07+j*.059);
    f.lamp(.344,.874,1.712,false);
  });
  block(.217,.196,1.657,4.699);
  for(const t of sides)for(const z of [-1.485,1.721]){
    f.chair(.217+t*1.282,z,-t*HALF,0x743e25);
    block(.217+t*1.282,z,.646,.636);
  }
  a.views(['书房',1.07,4.948,-.738,1.943,-4.768],['书桌',1.749,-.316,.214,.951,.028],
    ['壁炉',-.827,-3.252,-W,1.557,.429]);
};
STUDY_BUILDERS.jones=function facultyLounge(ctx){
  const {a,k,f,block}=ctx,{Z,W}=a;
  paneledRoom(ctx);
  stoneHearth(ctx,0,-Z+.433,3.426,0);
  for(const s of sides){
    modernSofa(ctx,s*1.827,-2.118,2.688,0,0x8f7948);
    f.table(s*1.994,2.976,1.547,2.639,'blank',0,false);
    for(let j=0;j<2;j++){
      const x=s*3.135,z=2.364+j*1.128;
      f.chair(x,z,-s*HALF,0xbd8740);
      block(x,z,.628,.654);
    }
    for(let j=0;j<3;j++){
      const x=2.312*s+j*.728*s;
      f.chair(x,-5.786,0,0x7e5532);block(x,-5.786,.626,.657);
    }
    a.wing(s*4.249,.284,-s*HALF,0x75553b,.932);
  }
  k.box(0,.368,-.391,1.812,.111,.829,0x95603d,'wood');
  for(const s of sides)for(const t of sides)k.box(.743*s,.156,-.396+.28*t,.084,.312,.084,0x693a26,'wood');
  f.book(-.335,.427,-.413,.129,true);f.mug(.411,.43,-.311);
  block(0,-.391,1.827,.839);
  a.views(['公共厅',2.327,5.668,-.224,1.934,-5.769],['壁炉',0,-3.886,0,1.348,-Z],
    ['皮沙发',-1.413,1.061,-2.352,.717,-2.212],null,['书桌',-.353,1.374,-2.611,1.059,3.739]);
};
