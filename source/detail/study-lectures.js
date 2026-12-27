STUDY_BUILDERS.murray=function murray(ctx){
  const {info,k,a,block,arch,f}=ctx,{d,w,h,ad,aw,ah}=info,{W,Z}=a;
  const {box,at,cyl,beam,plane}=k,deep=0x40291c,oak=0x704127,white=0xe7ddcf;
  a.slab(0x966344,'boards',false,white);
  ctx.lightRig=[.92,.551,.76,.951];ctx.fov=63;ctx.upper=[];
  hammerRoof(ctx,deep,0x87553b,oak,2.792);
  for(const t of sides){
    for(const z of [-6.55,0,6.55]){
      const x=3.59*t;
      cyl(x,2.442,z,.091,.116,4.884,deep,'wood',12);
      for(const y of [.146,.316,4.309,4.489])cyl(x,y,z,.162,.168,.109,oak,'wood',10);
      for(const s of sides)beam([x,4.449,z],[x+s*1.465,5.441,z],.067,oak,'wood',.106);
      block(x,z,.329,.329);
    }
    for(let j=0;j<11;j++){
      const z=-4.603+1.067*j;
      at(t*2.037,0,z,PI,()=>carvedPew(k,2.64,oak,deep));
      block(t*2.037,z,2.758,.644);
    }
    at(t*W,0,0,-t*HALF,()=>{
      a.panels(d,0,1.115,18,oak,deep);
      a.baysAt(4,d,(u)=>a.greatWindow(u,1.353,.079,1.597,3.603,2,'clear',oak));
    });
  }
  for(let j=-2;j<=2;j++){
    const x=1.023*j;
    a.archPane(x,3.237,-Z+.051,.835,.934,.374,'sky');
    a.archFrame(x,3.237,-Z+.097,.856,.958,.391,.059,deep,'wood');
  }
  box(0,.316,-Z+1.372,w-.288,.632,2.759,oak,'boards');
  block(0,-Z+1.374,w,2.839);
  box(0,1.166,-Z+1.787,1.374,1.087,.687,deep,'wood');
  box(0,1.728,-Z+1.79,1.493,.117,.896,oak,'wood');
  for(const x of [-2.188,-1.477,1.477,2.188])f.chair(x,-Z+.775,0,0x643322,.642);
  for(let j=-1;j<=1;j++)auditoriumLight(ctx,0,4.841*j,4.449,h,.692,1);
  ctx.customAnnex=true;
  const az=Z+ad/2;
  for(const t of sides)at(t*(aw*.5-.378),0,az,-t*HALF,()=>{
    a.panels(ad-.336,0,ah-.439,6,deep,oak,.104);
    if(t===1){
      box(0,1.923,.345,2.494,1.432,.109,0x55311e,'wood');
      for(let j=0;j<18;j++)box(0,1.329+.067*j,.422,2.361,.023,.043,0x855136,'paleOak');
      box(0,1.239,.511,2.933,.121,.643,0xae7449,'wood');
      f.plaque(0,2.916,.287,1.411,'TICKETS','MURRAY');
    }else for(const u of sides)f.picture(u*.923,2.162,.41,1.087,1.478,4+u,'art');
  });
  f.carpet(0,az,2.654,ad-.422,'#713431');
  for(let j=0;j<12;j++)box((j-5.5)*aw/12,ah-.413,az,.078,.102,ad-.092,deep,'wood');
  a.views(['早期礼堂',0,7.811,0,3.104,-6.277],['讲台',0,-5.46,0,1.773,-Z+1.138],
    ['木柱',4.97,2.469,2.442,3.048,-2.211],['售票处',-.471,az+1.742,4.63,1.842,az]);
};

STUDY_BUILDERS.eastPyne=function eastPyne(ctx){
  const {k,a,f,block,info}=ctx,{Z,W}=a,{w,d,h}=info;
  const {box,cyl,at,rounded}=k,iron=0x262527,pale=0xc6a37b;
  a.slab(0x807b74,'rug',0xc1ae95,0xe2ddcf);
  ctx.upper=[];ctx.fov=64;ctx.lightRig=[1.161,.361,.673,.637];
  // Three softly arched transverse ceiling bays.
  for(let j=-1;j<=1;j++){
    const z=j*d/3;
    for(let i=-9;i<=9;i++){
      const q=i/9,angle=.465*q;
      box(0,h-.103-.477*q*q,z+q*d/6,w,.166,.374,0xb39b82,'roof',0,angle);
    }
    for(let i=-3;i<=3;i++)for(const s of sides){
      const x=i*1.78;
      cyl(x,h-.356,z+s*1.164,.101,.116,.121,0xffefd6,'lit',12);
      a.lightCard(x,h-.447,z+s*1.164,1.127,1.144,0xffd5a4,HALF,0,.184);
    }
    for(const t of sides)box(0,h-.496,z+t*(d/6-.114),w,.39,.222,0xe2d5bc,'roof');
  }
  box(0,h/2,-Z+.073,w,h,.149,pale,'paleOak');
  for(let j=-5;j<=5;j++)box(j*1.121,h/2,-Z+.154,.012,h,.044,0x815f41,'wood');
  for(const s of sides){
    box(1.857*s,2.579,-Z+.217,3.633,2.342,.129,iron);
    for(let j=0;j<2;j++){
      box(1.857*s,2.037+j*1.123,-Z+.298,3.54,1.074,.107,0x404446,'solid');
      box(1.857*s,1.489+j*1.123,-Z+.41,3.633,.063,.166,0xb9b5a6,'metal');
    }
    box(s*(W-.033),.164,0,.077,.327,d,0x906d4a,'wood');
    k.beam([s*(W-.102),.826,-Z+2.725],[s*(W-.102),1.739,Z-1.391],.027,0xb1a89e,'metal');
  }
  box(0,.764,-Z+1.901,4.724,.106,.921,pale,'paleOak');
  for(const t of sides){
    box(t*2.151,.354,-Z+1.901,.113,.716,.851,iron,'metal');
    f.chair(t*1.323,-Z+1.033,0,0x8a2f2d);
  }
  block(0,-Z+1.651,4.892,1.787);
  box(4.219,.681,-Z+1.521,.732,1.363,.57,0xb98a52,'wood');
  box(4.219,1.367,-Z+1.543,.957,.071,.714,0xc7a57c,'paleOak');
  box(4.206,1.644,-Z+1.609,.594,.343,.069,iron,'metal',0,-.221);
  block(4.219,-Z+1.521,1.037,.816);
  const n=8,start=-3.291,pitch=1.248,rise=.122;
  rakedAisles(ctx,start,n,pitch,rise,.919,5.266,false);
  for(const s of sides)for(let j=0;j<n;j++){
    const z=start+pitch*j,y=j*rise;
    box(s*3.028,y/2,z,4.342,y+.029,pitch,0x8b8175,'rug');
    for(let i=0;i<6;i++){
      const x=s*(1.246+i*.717);
      at(x,y,z,PI,()=>{
        box(0,.247,0,.126,.496,.287,iron,'metal');
        rounded(0,.461,0,.516,.091,.501,0x49403a);
        rounded(0,.741,-.227,.545,.421,.069,pale,'paleOak',.093,0,-.101);
        for(const t of sides)box(t*.292,.658,0,.079,.059,.497,0x423c37,'wood');
        box(.187,.699,.197,.205,.028,.358,0x282322);
      });
    }
    block(s*3.028,z,4.398,pitch);
  }
  ctx.customAnnex=true;
  for(const s of sides)modernSofa(ctx,s*info.aw*.313,Z+info.ad/2,2.729,-s*HALF,0x756964);
  a.views(['教室',-5.761,5.541,.517,2.026,-Z+.292],['黑板',.649,-4.924,-1.638,2.542,-Z],
    ['写字板',-.166,.256,-1.955,1.143,1.614],null,['后排',3.258,-4.973,-2.943,2.167,6.014]);
};
STUDY_BUILDERS.robertson=function robertson(ctx){
  const {a,k,info,block}=ctx,{W,Z}=a,{h,w,d}=info;
  const {at,box,cyl}=k;
  a.slab(0xb8b09c,'rug',0xe7d7b9,0xe1dfd4);
  ctx.lightRig=[1.137,.53,.528,.686];ctx.fov=64;
  a.sidesAt(()=>{
    a.panels(d,0,1.126,16,0x643b28,0x88573b);
    for(let j=0;j<4;j++){
      const x=d*(j/4-.41);
      box(x,3.361,.042,d*.237,4.546,.102,0x6d4029,'wood');
      a.frames(x,3.406,.114,d*.222,4.39,0x58321f,.038);
    }
  });
  a.ends(s=>{
    if(s<0){
      box(0,3.117,.118,w,6.234,.239,0x875337,'wood');
      for(let j=-10;j<=10;j++)box(j*.792,3.111,.244,.021,6.21,.012,0x3f281c,'wood');
      box(0,3.112,.256,7.434,4.109,.121,0xe9e7df,'roof');
    }else for(const t of sides)box(t*5.484,3.147,.032,6.382,6.284,.103,0x683c2b,'wood');
  });
  for(let j=0;j<6;j++)for(let t=-4;t<=4;t++){
    const x=t*1.832,z=-Z+1.213+j*3.21-.024*x*x;
    cyl(x,h-.081,z,.129,.116,.168,0xfff5d5,'lit',14);
    a.lightCard(x,h-.193,z,1.619,1.547,0xffddb2,HALF,0,.234);
    if(j%2===0)box(x,h-.017,z-.818,1.85,.046,.088,0x8a7f71,'metal',Math.atan(.048*x));
  }
  const start=-3.221,rise=.291,pitch=1.613,n=7;
  rakedAisles(ctx,start,n,pitch,rise,1.173,7.339,false);
  for(let j=0;j<n;j++)for(const s of sides){
    const z=start+j*pitch,y=j*rise;
    for(let i=0;i<16;i++){
      const x=s*(1.344+i*.397),yaw=Math.atan(.094*x),px=z-.047*x*x,len=.397/Math.cos(yaw);
      at(x,0,px,yaw,()=>{
        box(0,y*.5,0,len+.03,y+.023,pitch+.198,0x988d7d,'rug');
        box(0,y+.357,-.439,len+.041,.713,.103,0x5f3928,'wood');
        box(0,y+.752,-.284,len+.037,.079,.531,0xab7649,'paleOak');
        box(0,y+.818,-.565,len+.052,.058,.093,0x713b20,'wood');
        if(i%2===0)reader(ctx,0,.046,PI,'wheel',0,.797);
      });
    }
    for(let i=0;i<3;i++){
      const u=2.197+i*2.104;
      block(u*s,z-.047*u*u,2.191,pitch+.16*u);
    }
  }
  readingTable(ctx,0,-6.974,3.149,1.053,3,0,true,false);
  a.views(['阶梯席',0,7.688,0,2.919,-5.716],['讲桌',-3.501,-6.494,.234,1.174,-6.867],
    ['弧形桌',.12,1.67,2.837,1.482,.012],null,['讲台视角',-5.811,-7.673,2.023,2.737,2.817]);
};
