function athleticsTitle(ctx,key,sub=''){
  return ctx.k.textured('stadium header '+key+sub,()=>canvasMap(1280,240,(g,w,h)=>{
    g.fillStyle='#17191d';g.fillRect(0,0,w,h);
    g.fillStyle='#f28234';g.font='bold 132px Georgia, serif';g.textAlign='center';g.fillText(key,w/2,sub?139:164,1220);
    if(sub){g.font='bold 47px Arial';g.fillStyle='#f5f3de';g.fillText(sub,w/2,213);}
  }),{unlit:true});
}
function hoop(ctx,x,z,s,ceiling=false){
  const {k,info,block}=ctx,{box,cyl,at,beam,ring}=k;
  at(x,0,z,s<0?0:PI,()=>{
    if(ceiling){
      for(const v of sides){
        box(v*.531,5.629,-.154,.063,4.328,.068,0xe4dfd6,'metal');
        beam([v*.531,3.689,-.147],[v*1.432,7.662,-1.412],.046,0xe3ded7,'metal');
      }
    }else{
      box(0,.691,-2.342,1.349,1.38,2.436,0x222025,'fabric');
      box(0,1.877,-2.061,.354,2.674,.372,0x2c2d31,'metal');
      beam([0,2.812,-2.074],[0,3.419,0],.162,0x39363a,'metal');
      for(const v of sides)beam([0,2.982,-1.884],[v*.764,3.715,0],.051,0xb6b2a9,'metal');
    }
    box(0,3.475,0,1.836,1.08,.076,0xc3d6df,'glass');
    ctx.a.frames(0,3.475,.046,1.842,1.096,0xf3f2f1,.042,'metal');
    ctx.a.frames(0,3.314,.065,.614,.493,0xffffff,.043,'metal');
    box(0,3.041,.183,.136,.058,.334,0xc25029,'metal');
    ring(0,3.052,.427,.235,.021,0xdc5b26,'metal',0,HALF);
    for(let j=0;j<14;j++)for(const v of sides){
      const ang=j*TAU/14;
      beam([.225*Math.sin(ang),3.046,.427+.225*Math.cos(ang)],
        [.148*Math.sin(ang+.419*v),2.671,.427+.148*Math.cos(ang+.419*v)],.006,0xf7efe5,'solid');
    }
  });
  if(!ceiling)block(x,z+s*2.304,1.442,2.657);
}
function tieredStand(ctx,x,z,angle,len,rows,depth,seat,scale=1){
  const {block,k}=ctx;
  k.at(x,0,z,angle,()=>{
    for(let i=0;i<rows;i++){
      const ht=(.328+i*.32)*scale;
      k.box(0,ht/2,-depth*i,len,ht,depth+.007,0x4d4540,'solid');
      k.box(0,ht+.052,-depth*i,len,.094,depth-.041,seat,'wood');
      if(scale>.801){
        const n=Math.round(len/.526);
        for(let j=0;j<n;j++){
          if(j%13===0)continue;
          const px=(j-(n-1)/2)*len/n;
          k.box(px,ht+.115,-depth*i,.431,.079,.347,seat,'fabric');
          k.box(px,ht+.267,-depth*(i+.333),.439,.379,.056,i%5===0?0x333033:seat,'fabric',0,-.19);
        }
      }
    }
    for(let j=-1;j<=1;j++){
      const p=j*len*.45;
      k.beam([p,.422*scale,depth/2],[p,(rows*.32+.22)*scale,-rows*depth],.034,0x2c2826,'metal');
    }
  });
  const c=(rows-1)*depth*.5;
  block(x-c*Math.sin(angle),z-c*Math.cos(angle),len,rows*depth+.114,angle);
}
STUDY_BUILDERS.dillon=function dillon(ctx){
  const {a,k,block,info}=ctx,{W,Z}=a,{h,d,w}=info;
  const {box,cyl,at,ring}=k;
  const stripe=0x282325,orange=0xd0642b,light=0xf1e6cf;
  ctx.lightRig=[1.282,.39,.831,.397];ctx.fov=61;
  a.slab(0xd3a96f,'boards',false,0xe9e1cb);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.314,1.886);
  const line=(x,z,width,depth,c=stripe)=>box(x,.013,z,width,.009,depth,c);
  for(const s of sides){
    const drop=2.567,angle=Math.atan(drop/W);
    box(s*W/2,h-drop/2,0,Math.hypot(W,drop)+.257,.17,d+.273,0xb8a680,'roof',0,0,-s*angle);
    for(let j=0;j<11;j++)box(s*(j+.5),h-drop*(j+.5)/W-.132,0,.023,.036,d,0xae9b78,'metal');
    for(let j=-7;j<=7;j++)box(s*W/2,h-drop/2-.118,j*2.431,Math.hypot(W,drop),.083,.046,0xad9e83,'roof',0,0,-s*angle);
    for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
      const x=s*(j+.519)*2.041,y=h-Math.abs(x)*drop/W-.213,z=i*3.088;
      box(x,y,z,.659,.113,.885,0xfffcf0,'lit',0,0,-s*angle);
      a.lightCard(x,y-.127,z,1.58,1.71,0xffeed0,HALF,0,.317);
    }
    line(s*4.511,0,.055,18.078);
    line(0,s*9.012,9.076,.051);line(0,s*3.026,9.033,.052);
    line(s*7.371,0,.06,27.682,orange);line(0,s*13.846,14.775,.054,orange);
    k.curve(archPoints(0,0,0,1.23,1.116).map(([x,y])=>[x,.023,(12.73-y)*s]),.018,orange);
    for(const t of sides){
      box(s*2.034,.022,t*10.183,.043,.01,5.126,stripe);
      tieredStand(ctx,s*8.232,t*6.634,-s*HALF,11.452,5,.587,0x50555a,.78);
    }
    line(0,s*7.618,4.156,.036);
    ring(0,.024,s*7.611,1.772,.021,stripe,'solid',0,HALF);
    hoop(ctx,0,13.29*s,s,true);
    at(s*W,0,0,-s*HALF,()=>{
      a.baysAt(7,d,(x,b,j)=>{
        if(j%2===0)box(x,4.358,.042,b-.549,6.761,.118,0xe1ddda,'wall');
        if(j===3){
          box(x,5.274,.203,4.583,2.086,.239,stripe);
          k.plane(x,5.31,.334,4.302,1.321,0xffffff,athleticsTitle(ctx,'00    0:00    00','HOME                      GUEST'));
        }
      });
      for(const y of [3.266,3.515])box(0,y,.189,d,.225,.061,y>3.4?stripe:orange);
    });
  }
  const net=0x211f21;
  for(const s of sides){
    cyl(s*5.371,1.216,0,.056,.054,2.431,0xe4e0d7,'metal',10);
    box(s*5.371,1.012,0,.229,2.021,.242,net,'fabric');
    box(s*4.491,2.336,0,.021,1.875,.021,orange);
  }
  for(let j=-53;j<=53;j++)box(j*.099,1.926,0,.009,1.006,.009,net);
  for(let j=0;j<=10;j++)box(0,1.428+j*.099,0,10.563,.009,.009,net);
  box(0,2.431,0,10.739,.079,.053,0xfff9e4);
  block(0,0,10.97,.261);
  line(0,0,9.076,.052,orange);
  a.greatWindow(0,3.685,-Z+.074,3.166,5.271,3,'clear',0xe3ded4);
  for(const t of sides)tieredStand(ctx,4.314*t,-14.94,0,7.287,5,.53,0x656568,.78);
  a.views(['球场',-4.781,12.216,.721,2.543,-4.271],['球网',-4.54,2.743,1.816,1.941,0],
    ['场边',6.257,1.712,-4.177,3.923,-4.17],null,['回望',2.281,-12.167,-1.749,3.143,6.817]);
};
STUDY_BUILDERS.jadwin=function jadwin(ctx){
  const {info,k,a}=ctx,{h,w,d}=info,{W,Z}=a;
  const {box,at,cyl,beam,ring,curve,plane}=k;
  const black=0x242123,orange=0xe67132,pale=0xedece7;
  ctx.lightRig=[1.351,.493,.804,.566];ctx.fov=62;
  a.slab(0xe1b77e,'boards',false,0x454545);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.253,1.324);
  const line=(x,z,width,depth,c=black)=>box(x,.014,z,width,.008,depth,c);
  const crown=x=>h-.136-9.552*(x/W)**2;
  const len=w/24;
  for(let j=0;j<24;j++){
    const x=(j+.5)*len-W,p=crown(x-len/2),q=crown(x+len/2);
    box(x,(p+q)/2,0,Math.hypot(len,p-q)+.031,.16,d+.211,0xd9dcde,'roof',0,0,Math.atan2(q-p,len));
    box(x,crown(x)-.312,0,.163,.193,d,pale,'metal');
    for(let i=0;i<11;i++){
      const z=d*(i/11-.5);
      for(const s of sides){
        const y=z+(s>0?0:d/11);
        beam([x-len/2,p-.327,y],[x+len/2,q-.327,y+d/11*s],.063,pale,'metal');
      }
      if(j%2===0){
        const y=crown(x)-.74;
        cyl(x,y,z+.991,.173,.302,.282,0x989c9e,'metal');
        cyl(x,y-.145,z+.991,.287,.287,.04,0xfffbed,'lit');
        a.lightCard(x,y-.199,z+.991,1.893,2.273,0xffffff,HALF,0,.442);
      }
    }
  }
  for(let i=0;i<=11;i++){
    const path=[];
    for(let j=-16;j<=16;j++){
      const x=j*W/16;path.push([x,crown(x)-.419,d*(i/11-.5)]);
    }
    curve(path,.184,pale,'roof',.357);
  }
  for(const s of sides){
    for(const j of [-1,1])tieredStand(ctx,s*10.889,j*9.219,-s*HALF,16.286,10,.694,0x884636);
    for(const j of [-1,1])tieredStand(ctx,j*6.754,s*18.818,s<0?0:PI,10.977,6,.702,0x7d3c31);
    line(s*8.326,0,1.081,30.037);
    line(0,s*14.595,17.747,1.418);
    line(0,s*11.279,3.91,5.222);
    for(const t of sides)box(t*1.921,.025,s*11.264,.054,.01,5.223,0xf4e3c7);
    ring(0,.023,s*8.693,1.771,.039,black,'solid',0,HALF);
    const arc=[];
    for(let j=0;j<=40;j++)arc.push([6.571*Math.cos(PI*j/40),.021,s*(13.363-6.548*Math.sin(PI*j/40))]);
    curve(arc,.031,black);
    hoop(ctx,0,s*12.641,s);
    plane(0,.026,14.551*s,7.923,1.347,0xffffff,athleticsTitle(ctx,'P R I N C E T O N'),s<0?0:PI,-HALF);
    for(let j=-5;j<=5;j++){
      const z=j*3.072,x=9.68*s;
      box(x,10.941,z,.05,4.102,1.463,j%3?0xb93f21:black,'fabric');
      for(const y of [9.026,11.999,12.22])box(x,y,z,.056,.061,1.373,linen);
      for(const v of sides)cyl(x,13.817,z+v*.629,.021,.023,2.126,black,'metal',6);
      box(x,11.117,z,.079,.886,.662,0xe98640,'solid');
    }
    box(0,7.48,s*(Z-.264),w-.4,6.254,.136,black);
    for(let j=-5;j<=5;j++)box(j*3.006,6.627,s*(Z-.401),2.622,3.237,.089,j%2?0xc65427:0x3b3633,'fabric');
  }
  line(0,0,15.641,.051);ring(0,.033,0,1.816,.044,black,'solid',0,HALF);
  cyl(0,.018,0,1.448,1.448,.013,orange,'solid',40);
  box(0,10.16,0,4.239,3.103,4.239,black);
  for(let j=0;j<4;j++)at(0,10.16,0,j*HALF,()=>{
    plane(0,.091,2.142,4.032,1.59,0xffffff,athleticsTitle(ctx,'00      00','PRINCETON     /     VISITORS'));
    box(0,-1.391,2.124,4.242,.113,.045,orange);
    box(0,1.391,2.124,4.242,.113,.045,orange);
    beam([1.613,1.413,1.625],[1.436,7.492,1.745],.047,black,'metal');
  });
  a.views(['球馆',-8.755,15.864,.736,5.177,-5.792],['篮架',2.772,-7.861,0,2.971,-12.614],
    ['计分屏',0,11.153,0,9.723,0],null,['场边',9.701,-1.521,-2.327,4.793,4.286]);
};
STUDY_BUILDERS.baker=function baker(ctx){
  const {info,k,a,block}=ctx,{W,Z}=a,{h,d,w}=info;
  const {box,cyl,beam,at}=k,steel=0x55463d,pale=0xc4c5b5,board=0xa17a47;
  ctx.fov=65;ctx.lightRig=[1.236,.654,.89,.672];
  a.slab(0xdbe5ef,'floor',false,0x807568);
  sportsHall(ctx);
  const edge=w*.372,zone=d*.4025;
  for(const s of sides){
    const drop=5.633,len=Math.hypot(W,drop);
    box(s*W/2,h-drop/2,0,len+.124,.211,d+.162,board,'lining',0,0,-s*Math.atan(drop/W));
    for(let i=0;i<12;i++){
      const x=(i+.5)*W/12;
      box(x*s,h-.266-drop*x/W,0,.047,.128,d,0x79593d,'wood');
    }
    for(let j=0;j<=9;j++){
      const z=d*(j/9-.5);
      for(const v of sides)beam([s*W,4.067+v*.062,z],[0,h-.267+.439*v,z],.127,steel,'metal');
      for(let i=0;i<8;i++){
        const x=i*W/8,y=h-.16-(h-4.286)*x/W;
        beam([x*s,y-.455,z],[(x+W/8)*s,y-.482,z],.061,pale,'metal');
        beam([x*s,y-.463,z],[x*s,h-.116-drop*x/W,z],.043,pale,'metal');
        if(i%2===1)cyl(x*s,y-.679,z,.121,.278,.319,0xfff8e6,'lit');
      }
      if(j<9){
        const x=s*6.817;
        box(x,7.822,z+2.876,1.326,2.059,.036,j%2?0xa74427:0x423f39,'fabric');
        box(x,7.111,z+2.906,1.328,.086,.024,linen);
        for(const v of sides)cyl(x+v*.548,9.562,z+2.876,.015,.015,1.432,pale,'metal',7);
      }
    }
    for(let i=-13;i<=13;i++){
      box(s*(edge+.167),1.478,i*zone/13,.042,2.936,.06,steel,'metal');
    }
    for(const t of sides)at(t*(edge*.5+.645),0,s*(zone+.137),0,()=>{
      const len=edge-1.21;
      box(0,.543,0,len,1.082,.147,0xf4f2e5,'solid');
      box(0,1.117,0,len,.112,.165,0x9a4130,'solid');
      box(0,2.016,0,len,1.791,.036,0x94b2c8,'glass');
      for(let i=0;i<=8;i++)box(len*(i/8-.5),1.481,0,.042,2.972,.061,steel,'metal');
    });
    for(const t of sides)block(t*(edge*.5+.645),s*(zone+.137),edge-1.21,.163);
    for(let j=0;j<5;j++)box(s*(edge+.712+j*.507),.552+j*.363,0,.487,.087,zone*1.521,0xc45a2e,'paleOak');
  }
  ctx.reflect(0,.006,0,w,d,[0,1,0],.241,3.881);
  a.views(['冰场',-8.241,17.629,.673,4.233,-6.581],['球门',1.237,-12.173,0,1.266,-17.663],
    ['看台',-7.622,1.118,edge,3.067,-3.34],null,['桁架',-.257,-3.917,0,11.853,4.319]);
};
