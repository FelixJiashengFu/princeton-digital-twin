// Original chip patterns stand in for the historical mosaic panels.
function goldPanel(seed){
  const rand=randomFor(493+seed);
  return canvasMap(784,576,(g,w,h)=>{
    g.fillStyle='#73502a';g.fillRect(0,0,w,h);
    const pal=['#235259','#834b36','#b44e26','#f5cc79','#814622','#f2dea9','#2c584c'];
    const medallions=[2,4,3];
    for(let j=0;j<91;j++)for(let i=0;i<124;i++){
      const u=i/124,v=j/91,x=u-.5,y=v-.581;
      const ring=Math.hypot(x,y*.694),q=Math.atan2(y*.694,x),b=Math.abs(Math.cos((q+seed)*7));
      const flowers=(ring<.31+.079*b&&ring>.13+b*.023);
      const arc=Math.abs(ring-.286-.07*b)<.013;
      const b1=Math.sin(i*.127+Math.cos(j*.22)+seed*3.23);
      let c=rand()>.5?'#e6af53':'#fdcf71';
      if(i<6||i>117||j<5||j>85)c=(i+j)%3===0?'#784e2d':'#c18b42';
      else if(v<.208){
        const r=Math.hypot(((u-.04)*5%1)-.5,(v-.12)*5);
        if(r<.317)c=r<.161?'#f2db9b':pal[(i+seed)%pal.length];
      }else if(flowers||arc)c=arc?'#e6c87a':pal[(Math.floor(8*Math.abs(q)+b1+ring*9)+medallions[seed])%7];
      else if(ring<.107)c=ring<.06?'#fff0b9':'#975633';
      g.globalAlpha=.54+rand()*.46;g.fillStyle=c;g.fillRect(i*w/124,j*h/91,5.99,5.989);
    }
  });
}
function concertRose(ctx,x,y,z,r){
  const {k}=ctx;
  const mat=k.textured('concert glass',()=>canvasMap(512,512,(g,w,h)=>{
    const pal=['#f7dd84','#a24b19','#f4b638','#673b2d','#c7d99e','#7c472a','#ecb344'];
    g.fillStyle='#624329';g.fillRect(0,0,w,h);rosette(g,256,256,254,7,pal,51);
  }),{unlit:true});
  ctx.glazing.add(k.finish(mat));
  k.cyl(x,y,z-.07,r*1.183,r*1.183,.124,0x493427,'wood',40,0,HALF);
  k.ring(x,y,z,r*1.07,r*.052,0x9e7946,'metal');
  k.raw(new THREE.CircleGeometry(r,48),k.finish(mat),x,y,z+.01);
}
STUDY_BUILDERS.richardson=function richardson(ctx){
  const {k,block,a,info}=ctx,{w,h,d}=info,{W,Z}=a;
  const stone=0xbc9276,trim=0xd2ab87,rich=0xc99a5c,shade=0x634531,velvet=0x285650;
  const {at,box,cyl,plane,beam}=k;
  ctx.lightRig=[.929,.633,.539,1.17];ctx.fov=63;
  ctx.onLight=({practical,daylight})=>{
    practical[0].position.set(0,4.398,-Z+3.27);practical[0].intensity=52-daylight*22;
    practical[1].position.set(-.33,5.01,-Z+6.27);practical[1].intensity=23;
  };
  a.slab(0x83563c,'boards',false,stone);
  const stage=-Z+6.613;
  for(const s of sides){
    const drop=4.316,angle=Math.atan2(drop,W);
    box(s*W/2,h-drop*.5,0,Math.hypot(W,drop)+.341,.29,d+.161,0xe4d5ae,'roof',0,0,-s*angle);
    for(const j of [-1,0,1]){
      const z=j*8.217;
      box(s*7.499,11.286,z,6.517,.074,1.382,0xffedcd,'lit',0,0,-s*angle);
      for(const v of sides)box(s*7.499,11.241,z+v*.756,6.719,.297,.142,0xe6d5bb,'roof',0,0,-s*angle);
    }
    for(let j=0;j<16;j++){
      const z=j*1.719-Z+.846;
      cyl(s*10.022,10.543,z,.211,.188,.111,0xb6a78a,'metal',16,0,0,-s*angle);
    }
  }
  // Round-headed side loggias, recessed green seats and high windows.
  a.sidesAt(s=>{
    box(0,4.04,1.037,d,.372,2.12,shade,'wood');
    box(0,4.447,2.016,d,.938,.237,0x764529,'wood');
    for(const y of [4.114,4.869,9.511,9.724])box(0,y,2.128,d,.092,.188,shade,'wood');
    a.baysAt(6,d,(x,b,j)=>{
      box(x,2.054,.083,b-.158,3.838,.199,stone,'ashlar');
      if(j%2){
        box(x,1.527,.318,1.755,3.056,.177,0x4d3024,'wood');
        for(const u of sides)a.frames(x+u*.411,1.502,.449,.732,2.701,shade,.074);
      }
      a.windowGrid(x,5.135,.037,1.128,2.412,2,4,shade,j);
      for(const v of [-1,0,1])a.frames(x+v*b/3,4.456,2.154,b*.297,.591,shade,.052);
      spandrel(k,x,7.057,1.833,b/2,2.232,9.829,stone,false,.373);
      a.archFrame(x,4.747,2.051,b-.237,4.479,2.126,.158,trim,'stone',false);
      const p=x-b/2;
      cyl(p,5.692,1.923,.258,.308,3.248,stone,'stone',14);
      for(const y of [4.421,6.819,6.947,7.084])cyl(p,y,1.923,.379,.41,.146,trim,'stone');
      for(let i=0;i<5;i++)for(let t=0;t<2;t++){
        const v=t+1;
        box(x+(i-2)*.696,4.538+.381*v,2.081-.749*v,.503,.623,.167,velvet,'fabric');
        box(x+(i-2)*.696,4.316+.381*v,2.28-.749*v,.502,.091,.464,velvet,'fabric');
      }
    });
  });
  box(0,.398,stage-3.328,w,.796,6.682,0xaf7749,'boards');
  block(0,stage-3.268,w,6.927);
  at(0,0,-Z,0,()=>{
    a.archFrame(0,.721,3.212,12.807,12.203,5.887,.282,trim,'stone',false);
    a.archFrame(0,.721,3.302,12.306,11.92,5.644,.083,shade,'stone',false);
    for(const s of sides){
      cyl(s*6.557,3.819,3.279,.436,.501,6.768,stone,'stone',16);
      for(const y of [.989,1.254,6.634,6.796,7.034])cyl(s*6.557,y,3.279,.627,.649,.211,trim,'stone',16);
      a.archPane(s*8.197,3.178,.061,2.648,5.441,1.298,'wall',0x352117,false);
      a.archFrame(s*8.197,3.178,.164,2.677,5.482,1.356,.153,trim,'stone',false);
      for(let j=-6;j<=6;j++)cyl(s*8.197+j*.169,5.133,.294,.063,.064,3.21-.197*Math.abs(j),0x997554,'metal');
    }
    for(let j=0;j<4;j++){
      const p=j*HALF;
      concertRose(ctx,1.397*Math.sin(p),9.86+1.397*Math.cos(p),.201,.886);
    }
    concertRose(ctx,0,9.86,.206,.277);
    for(let j=-1;j<=1;j++)at(j*3.841,0,.541+.56*j*j,-j*.251,()=>{
      box(0,3.998,0,4.117,6.451,.253,rich,'marble');
      for(const t of sides)box(t*1.954,4.218,.178,.201,5.822,.221,0xc58c49,'stone');
      a.frames(0,5.443,.25,3.638,2.894,0xe4b465,.143,'metal');
      plane(0,5.443,.249,3.487,2.714,0xffffff,k.textured('golden mosaic'+j,()=>goldPanel(j+1)));
      a.lightCard(0,5.491,.293,4.43,3.867,0xf7bd6a,0,0,.104);
      box(0,3.759,.157,4.118,.181,.212,0xae7538,'marble');
    });
    for(let j=0;j<3;j++){
      const depth=3.255-.69*j;
      box(0,.918+.267*j,depth/2+1.284,11.215,.277,depth,rich,'marble');
      box(0,1.071+.267*j,depth+1.288,11.33,.051,.153,0xe7d4b7,'marble');
    }
  });
  // A diamond-grid acoustic reflector, hung over the stage.
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const x=i*2.121,z=stage-3.254+j*2.119,y=7.161-.167*Math.abs(i);
    box(x,y,z,2.034,.069,2.034,0xb8c8c7,'metal',0,0,-.089*i);
    for(const t of sides){
      beam([x-1.061,y+.094*i,z-1.062*t],[x+1.061,y-.094*i,z+1.062*t],.062,ink,'metal');
      box(x,y-.066,z+1.024*t,2.116,.107,.084,ink,'metal',0,0,-.089*i);
    }
    cyl(x,(h+y)/2,z,.013,.013,h-y,ink,'metal');
    cyl(x,y-.134,z,.113,.113,.067,0xffedcb,'lit');
  }
  grandPiano(k,-1.127,.808,stage-1.133,.608);
  houseSeats(ctx,'richardson',stage+2.678,13,1.082,.054,.019,velvet);
  curvedCircle(ctx,'音乐厅楼座',4.139,7.399,.037,'richardson',velvet);
  a.views(['音乐厅',0,6.511,0,5.303,-Z+1.925],['舞台',-.073,stage+1.061,-1.119,2.943,-Z+2.116],
    ['圆拱',7.924,1.784,-7.112,6.441,-6.349],null,['镶嵌画',-.419,stage+1.868,.619,5.235,-Z+.219]);
};
STUDY_BUILDERS.matthews=function matthews(ctx){
  const {k,info,a,block,arch}=ctx,{W,Z}=a,{w,d,h}=info;
  const {box,cyl,at,orb}=k;
  const red=0xa7262c,cream=0xe7cdab,wood=0x6e412b,brass=0xaa7642,stage=-Z+5.086;
  ctx.fov=64;ctx.lightRig=[.877,.476,.494,1.374];
  a.slab(0x67332b,'rug',0xd2b691,cream);
  a.sidesAt(()=>{
    a.panels(d,0,1.687,21,wood,0x845539);
    a.cornice(0,h-.06,0,d,.396,0xd0aa7f,'roof',1.66);
    a.baysAt(7,d,(x,b,j)=>{
      box(x+b/2,5.185,.049,.448,8.232,.257,0xd1b390,'wall');
      for(const y of [2.82,7.105]){
        a.frames(x,y,.103,b*.72,y>5?3.164:2.492,0xc7a278,.083,'roof');
        arch.sconce(x,y,.163);
        a.lightCard(x,y+.154,.313,1.612,2.367,0xffb456,0,0,.27);
      }
      if(j===1||j===5){
        box(x,1.227,.281,1.676,2.454,.165,wood,'wood');
        box(x,2.613,.253,.58,.186,.137,0xd83529,'lit');
      }
    });
  });
  box(0,.416,stage-2.554,w,.832,5.114,0x885131,'boards');
  block(0,stage-2.553,w,5.212);
  box(0,4.241,-Z+.144,w,8.492,.239,0x281720,'lining');
  // Narrow, pleated velour wings and a scalloped valance.
  for(let j=-31;j<=31;j++){
    const x=j*.241;
    cyl(x,4.14,-Z+1.052+.114*Math.cos(j),.19,.23,6.663,j%2?0x791523:0x8b1c29,'fabric',10);
    const y=7.32-.321*Math.cos(x*1.981);
    orb(x,y,stage-.648,.249,.667,.274,0x7c1422,'fabric');
    orb(x,y-.596,stage-.637,.188,.132,.244,brass,'metal');
  }
  for(const s of sides){
    for(let j=0;j<8;j++)cyl(s*(5.23+j*.23),4.239,stage-.92+.151*Math.sin(j),.167,.221,6.749,red,'fabric',12);
    for(let v=0;v<3;v++){
      const x=6.962+.383*v;
      box(s*x,4.368,stage-.151,.328,8.734,.388,0xd6ad78,'marble');
      box(s*x,4.412,stage+.061,.092,8.723,.065,brass,'metal');
    }
    for(const y of [1.137,7.161,7.561])box(s*7.407,y,stage,1.368,.217,.659,0xe6c296,'marble');
  }
  box(0,8.989,stage-.312,w,2.335,.79,0xc4a278,'marble');
  a.cornice(0,8.273,stage,w*.82,.484,0xe5c394,'roof',1.276);
  for(const z of [-3.671,4.516])for(const x of [-4.54,4.54])crystalLamp(ctx,x,z,6.697,h,1.092);
  houseSeats(ctx,'matthews',stage+2.931,14,1.043,.046,.021,red);
  curvedCircle(ctx,'剧场楼座',4.278,6.295,.027,'matthews',red);
  a.views(['剧场',0,5.319,0,3.584,stage-.481],['台口',0,stage+1.73,1.953,4.666,stage],
    ['壁灯',8.832,1.2,9.71,3.159,-4.5],null,['观众席',-1.317,stage+1.106,.224,3.44,6.407]);
};
