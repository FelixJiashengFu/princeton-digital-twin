// A reading table, including the loose items visible at a reader's eye level.
function reader(ctx,x,z,angle,kind,items,y=.789){
  const {k,f,random:r}=ctx,{box,cyl,rounded,at,shadow}=k;
  const oak=0x925632,iron=0x262930,wheel=kind==='wheel';
  at(x,0,z,angle,()=>{
    const dz=r()*.174;
    at(.024*(r()-.5),0,-.351-dz,(r()-.5)*.251,()=>{
      shadow(0,.026,1.01,1.061);
      if(wheel){
        cyl(0,.279,0,.049,.046,.379,iron,'metal');
        for(let j=0;j<5;j++)at(0,0,0,j*TAU/5,()=>{
          box(.137,.117,0,.289,.043,.049,0x464444,'metal',0,0,-.133);
          cyl(.27,.048,0,.049,.049,.042,iron,'solid',9,0,HALF);
        });
        rounded(0,.457,0,.536,.104,.483,iron);
        rounded(0,.771,-.224,.529,.439,.068,iron,'fabric',.24,0,-.143);
        for(const s of sides){
          box(.223*s,.628,-.221,.031,.406,.036,iron,'metal',0,-.141);
          rounded(.251*s,.632,0,.051,.053,.391,iron);
          box(.251*s,.538,0,.034,.197,.064,iron);
        }
      }else{
        box(0,.456,0,.491,.067,.455,oak,'paleOak');
        for(const s of sides){
          box(s*.207,.218,.19,.048,.437,.053,oak,'wood',0,-.091);
          box(s*.203,.461,-.221,.049,.919,.056,oak,'wood',0,-.065);
          box(s*.205,.242,-.031,.038,.053,.432,oak,'wood');
        }
        box(0,.891,-.251,.458,.084,.056,oak,'wood',0,-.065);
        for(let j=-2;j<=2;j++)box(j*.076,.677,-.238,.036,.392,.021,oak,'wood',0,-.068);
      }
      if(items===4){
        rounded(.335,.24,.025,.247,.441,.338,0x283043,'fabric',.21,0,.092,-.133);
        rounded(.442,.208,.016,.092,.291,.289,0x3f4a59);
        k.ring(.368,.451,0,.061,.008,0x322826,'fabric',HALF);
      }
    });
    if(items===2||items===4){
      at(0,y,.314,.158*(r()-.5),()=>{
        box(0,.012,0,.348,.019,.233,0x898c8e,'metal');
        box(0,.023,.043,.304,.005,.091,iron);
        box(0,.026,-.05,.111,.004,.068,0xbec4c6,'metal');
        box(0,.127,.144,.345,.225,.011,iron,'metal',0,.26);
        box(0,.129,.137,.323,.196,.006,0x82a3ba,'sky',0,.26);
        box(0,.128,.132,.187,.17,.003,0xfdfbf1,'lit',0,.26);
        for(let j=0;j<6;j++)box(-.016,.185-j*.019,.142-j*.005,.119+r()*.038,.006,.003,0x789199,'lit',0,.26);
      });
      if(items===2)f.mug(.276,y,.214,0x636d72);
    }else if(items===1||items===3){
      f.book(.003,y,.329,PI-.146,items===1);
      if(items===3){f.book(0,y+.067,.337,.11);f.mug(.226,y,.256);}
    }
  });
}
function readingTable(ctx,x,z,width,depth,num,axis,modern=false,lamps=true){
  const {k,a,block,random:r}=ctx,{at,box,cyl,shadow}=k;
  const leg=modern?0x39383b:0x6e4329,timber=modern?0xd49b55:0xb2713e;
  at(x,0,z,axis,()=>{
    shadow(0,0,width*1.53,depth*2.66,.018,.61);
    box(0,.738,0,width,.092,depth,timber,'paleOak');
    box(0,.679,0,width-.107,.068,depth-.151,leg,'wood');
    for(const s of sides)for(const t of sides)
      box(s*(width*.5-.098),.335,t*(depth*.5-.093),.123,.67,.128,leg,modern?'metal':'wood');
    if(!modern)box(0,.252,0,width-.199,.091,.071,leg,'wood');
    for(const s of sides)a.baysAt(num,width-.127,(u,b,j)=>{
      reader(ctx,u,-s*depth*.5,s===1?0:PI,modern?'wheel':'oak',Math.floor(r()*5));
    });
    if(lamps)a.baysAt(Math.max(1,Math.floor(num/2)),width,(u)=>{
      cyl(u,.812,0,.086,.121,.047,0x73665b,'metal',18);
      cyl(u,.999,0,.018,.018,.361,0xbca987,'metal');
      cyl(u,1.212,0,.086,.248,.215,0xfff3d3,'roof',26);
      cyl(u,1.106,0,.233,.227,.011,0xffecc4,'lit',24);
      cyl(u,1.325,0,.081,.081,.012,0x877867,'metal',24);
      a.lightCard(u,.789,0,1.519,.997,0xffd9a2,-HALF);
    });
  });
  block(x,z,width+.103,depth+1.57,axis);
}
STUDY_BUILDERS.trustee=function trustee(ctx){
  const {info,k,f,a,block}=ctx,{w,d,h,aw,ad,ah}=info,{W,Z}=a;
  const {box,cyl,at,beam,shadow}=k;
  const maple=0x9f6236,walnut=0x744528,cream=0xeadfcc,edge=0x725138;
  const level=3.377,walk=2.393,side=W-walk;
  ctx.lightRig=[1.18,.806,.824,.836];ctx.fov=60;
  a.slab(0xc99862,'parquet',0xe6dac3,cream);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.163,3.2);
  // Recessed square bays, each with its own shallow louvred pendant.
  const wd=w-2*walk,pitch=wd/6,n=12;
  for(let j=0;j<=n;j++)box(0,h-.147,-Z+j*d/n,wd+.16,.297,.133,0xf8f4e8,'roof');
  for(let j=0;j<=6;j++)box((j-3)*pitch,h-.151,0,.118,.301,d,0xfcf8e9,'roof');
  a.baysAt(n,d,(z,dz,i)=>a.baysAt(6,wd,(x,dx,j)=>{
    a.lightCard(x,h-.018,z,dx*1.33,dz*1.29,0xffd394,HALF,0,.367);
    cyl(x,h-.288,z,.01,.01,.566,0xddd8cc,'metal',6);
    cyl(x,h-.572,z,.35,.35,.076,0xf4e9d4,'roof',24);
    for(let q=0;q<4;q++){
      const radius=.35-.066*q,y=h-.622-.033*q;
      cyl(x,y,z,radius,radius,.043,0xefe0c7,'roof',24);
      cyl(x,y-.022,z,radius-.019,radius-.019,.012,0xffedce,'lit',24);
    }
    if(j===1&&i%3===0)cyl(x+.74,h-.011,z-.68,.163,.163,.029,0xbdb2a1,'metal',14);
  }));
  function stacks(x,z,width,yaw,y,ht){
    const qty=Math.max(2,Math.round(width/1.26));
    a.baysAt(qty,width,(u,span)=>{
      f.shelf(x+Math.cos(yaw)*u,z-Math.sin(yaw)*u,span-.012,ht,yaw,y,false);
    });
    at(x,y,z,yaw,()=>{
      for(const yy of [.091,ht+.125])box(0,yy,.037,width+.024,.152,.536,maple,'paleOak');
      for(let i=0;i<=qty;i++)box(width*(i/qty-.5),ht/2,.215,.068,ht,.083,maple,'wood');
      for(let j=0;j<qty;j++){
        const px=width*((j+.5)/qty-.5);
        beam([px,ht+.146,.069],[px,ht+.26,.487],.014,edge,'metal');
        box(px,ht+.233,.488,width/qty*.94,.049,.066,edge,'metal');
        box(px,ht+.205,.468,width/qty*.93,.021,.052,0xfff1c7,'lit');
        a.lightCard(px,ht-.238,.278,width/qty*1.65,1.469,0xffdd92,0,0,.273);
      }
    });
  }
  a.sidesAt(s=>{
    box(0,h-.164,walk/2,d,.354,walk+.124,0xeae9e1,'roof');
    box(0,level-.132,walk/2,d,.264,walk,maple,'paleOak');
    box(0,level-.164,walk,d,.321,.121,0xa46a40,'paleOak');
    // A real gap is left in the railing at the rear crossover.
    at(-s*1.084,0,0,0,()=>a.railing(d-2.229,level,walk,edge,false,true));
    a.baysAt(22,d,(u)=>{
      box(u,level-.138,walk+.067,.53,.145,.018,0x53392d);
      for(let j=-2;j<=2;j++)box(u,level-.138+.028*j,walk+.08,.519,.009,.012,0x926448);
      for(const y of [level-.286,h-.35])cyl(u,y,1.559,.064,.064,.022,0xfff3d7,'lit');
    });
    a.baysAt(7,d,(u,span,j)=>{
      const z=u*s;
      if((j===1||j===5)&&s===1){
        a.windowGrid(u,.774,.039,span-.341,h-1.29,4,6,maple,j);
      }else{
        box(u,level+1.496,.012,span,2.984,.022,0xccc0a8,'chalk');
        stacks(u,.271,span-.192,0,level,2.681);
      }
      if(j%2===0){
        box(u,level/2-.117,walk/2,.294,level-.221,walk-.036,maple,'wood');
        block(s*(W-walk/2),z,walk,.335);
      }
      if(j===3){
        a.windowGrid(u,.493,.045,span-.26,2.439,4,4,maple,1);
        for(let i=0;i<16;i++){
          const rise=(i+1)*level/16,px=u-span/2+.385+i*.217;
          box(px,rise/2,.982,.219,rise,1.511,0x4f4336,'solid');
          box(px,rise,1.018,.239,.027,1.541,0x787467,'fabric');
        }
        beam([u-1.676,1.032,1.784],[u+1.693,4.322,1.784],.036,brass,'metal');
        for(let i=0;i<5;i++)box(u-1.675+.819*i,.552+.789*i,1.784,.042,1.037,.043,edge,'metal');
        block(s*(W-.994),z,1.856,span-.114);
      }else{
        stacks(u,1.868,span-(j%2?.123:.38),0,0,2.727);
        block(s*(W-1.089),z,2.183,span-.06);
      }
    });
  });
  a.ends(s=>{
    const clear=6.284;
    if(s<0){
      a.windowGrid(0,.561,.078,clear,h-.953,9,8,walnut,1,.048);
      for(const t of sides)box(t*1.124,3.35,.149,.141,6.34,.172,maple,'wood');
      box(0,.292,.267,clear,.567,.497,maple,'paleOak');
      for(let j=-24;j<=24;j++)box(j*.122,.264,.524,.037,.424,.016,0x5e3e2b);
      a.lightCard(0,3.509,.25,9.33,9.13,0xfffff3,0,0,.216);
    }
    for(const t of sides){
      const x=t*5.089;
      stacks(x,.376,3.669,0,0,2.762);
      block(-s*x,s*(Z-.496),3.72,.662);
      if(s<0){
        cyl(x,4.71,.079,.321,.321,.121,brass,'metal',28,0,HALF);
        cyl(x,4.71,.147,.291,.291,.028,0xeee9da,'solid',28,0,HALF);
        for(let n=0;n<12;n++)box(x+Math.sin(n*PI/6)*.241,4.71+.241*Math.cos(n*PI/6),.169,.022,.04,.017,edge,'solid',0,0,-n*PI/6);
        beam([x,4.71,.18],[x+.183,4.765,.18],.009,edge);
        beam([x,4.71,.18],[x-.058,4.833,.18],.014,edge);
      }
    }
  });
  // The rail and the floor use the same physical limits.
  box(0,level-.143,Z-1.25,side*2,.286,2.213,maple,'paleOak');
  a.railing(side*2,level,Z-2.281,edge,false,true);
  const mid=W-1.461;
  a.simpleDeck('阅览高廊',level,[[0,Z-1.288,w-1.722,1.91],...[1,-1].map(s=>[s*mid,0,1.498,d-1.101])],[
    ['阅览室',0,Z-1.716,0,1.037,-3.722],['书墙',mid,4.782,W,4.693,1.125],['窗边',-mid,-10.224,1,2.443,-Z],
    ['灯盘',mid,0,0,h-.621,-4.351],['长桌',-mid,5.964,1,.768,2.339]
  ]);
  for(const s of sides)for(let j=0;j<6;j++)
    readingTable(ctx,s*3.377,-10.526+4.094*j,4.2,1.278,4,0,false,j!==4);
  shadow(.3,-Z+1.104,10,1.677);
  ctx.customAnnex=true;
  const midz=Z+ad*.5;
  box(0,ah-.428,midz,aw-.432,.17,ad-.37,0xe3f5ff,'sky');
  for(let i=-5;i<=5;i++)box(i*.083*aw,ah-.621,midz,.078,.293,ad-.22,0xe0ded5,'metal');
  for(let j=-2;j<=2;j++)box(0,ah-.652,midz+j*.19*ad,aw-.27,.245,.085,0xd1ccc2,'metal');
  for(const s of sides){
    for(const j of [-1,1])a.wing(s*aw*.331,midz+j*1.477,-s*HALF,0x9c5334,.95);
    f.plant(s*aw*.382,midz,1.81);
  }
  a.views(['阅览室',-5.811,11.725,.514,2.286,-6.388],['桌灯',.662,.077,3.45,1.026,1.667],
    ['藏书',5.972,9.491,7.843,1.523,6.447],null,['回望',0,-11.242,-1.181,2.529,7.424]);
};
