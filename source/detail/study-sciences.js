STUDY_BUILDERS.peyton=function peyton(ctx){
  const {a,k,f,block,info}=ctx,{h,d,w,aw,ad,ah}=info,{Z,W}=a;
  const {at,box,cyl,ring,beam,plane}=k;
  const rail=0x303236,trim=0x786856,ceiling=0xe4dfd9,y=3.924;
  ctx.lightRig=[1.149,.726,.68,.779];ctx.fov=65;
  a.slab(0x6c6463,'rug',ceiling,0xe9e7de);
  box(0,h-.062,0,5.448,.081,8.336,0xe1f1ff,'sky');
  for(const s of sides){
    box(2.768*s,h-.332,0,.198,.673,8.452,ceiling,'roof');
    box(0,h-.281,s*4.27,5.611,.559,.249,ceiling,'roof');
  }
  for(let j=-3;j<=3;j++)box(0,h-.137,j*1.151,5.481,.102,.117,0x787976,'metal');
  box(0,h-.211,0,.21,.243,8.531,0x826853,'metal');
  a.lightCard(0,h-.344,0,7.35,11.29,0xfff1cf,HALF,0,.19);
  a.sidesAt(s=>{
    box(0,y-.191,.957,d,.382,1.914,0xd8d2c7,'roof');
    box(0,y-.207,1.905,d,.375,.086,rail,'metal');
    a.railing(d-3.866,y,1.918,rail,true,true);
    for(let j=-1;j<=1;j++){
      const u=j*4.134;
      a.windowGrid(u,y+.481,.055,3.329,2.461,2,2,rail,j+1);
      a.windowGrid(u,1.109,.021,3.206,1.985,3,1,rail,j+2);
      box(u+1.774,1.797,.129,.157,3.594,.268,trim,'wood');
      cyl(u,h-.079,1.363,.137,.128,.161,0xffffeb,'lit');
      cyl(u,y-.378,1.321,.106,.106,.051,0xffedcf,'lit');
    }
    for(const v of sides)box(v*3.987,y*.469,1.647,.144,y*.952,.168,rail,'metal');
    for(const v of sides)block(s*(W-1.623),v*3.987,.294,.285);
  });
  a.ends(s=>{
    box(0,y-.184,1.067,w-3.635,.368,1.865,0xeee5ce,'roof');
    box(0,y-.227,1.993,w-3.734,.211,.093,rail,'metal');
    a.railing(w-3.78,y,2.014,rail,true,true);
    for(const v of sides){
      a.windowGrid(v*2.29,y+.392,.021,3.856,2.477,3,1,rail,1);
      if(s<0)a.windowGrid(v*3.293,1.675,.099,2.383,1.389,2,1,rail,'sky',.049,0xcac5b6);
    }
    box(0,h-1.158,.078,w,.131,.223,0xbba998,'metal');
  });
  lectureDisplay(ctx,0,2.144,-Z+.127,2.711);
  box(0,.422,-Z+.508,3.931,.844,.608,0xa26740,'wood');
  block(0,-Z+.501,3.988,.69);
  for(const s of sides){
    modernSofa(ctx,s*3.059,-2.961,2.818,-s*HALF,0x794733);
    modernSofa(ctx,s*2.964,2.158,2.477,-s*HALF,0x88503a);
    f.plant(s*4.638,-Z+1.113,1.676);
    f.plant(s*4.355,Z-1.324,1.799);
    const x=s*1.451;
    box(x,.424,-.317,1.307,.098,2.097,0xba855b,'paleOak');
    for(const v of sides)box(x,.211,-.317+v*.827,1.211,.427,.151,0x835639,'wood');
    f.book(x,.48,-.342,.369,s>0);block(x,-.317,1.337,2.181);
  }
  const x=W-.963,z=Z-1.166;
  a.simpleDeck('天窗回廊',y,[[x,0,1.422,d-1.232],[-x,0,1.422,d-1.232],[0,-z,w-1.156,1.314],[0,z-.109,w-1.156,1.367]],[
    ['天窗厅',0,z-.392,0,1.921,-4.522],['西廊',-x,2.672,1.532,1.35,-2.741],
    ['天窗',x,1.132,0,h,0],['北廊',0,-z,.161,3.728,4.417],['玻璃栏杆',x,-3.558,-.553,3.034,-1.766]
  ]);
  // The separate circular monitor and suspended display instrument are
  // inspired by the smaller meeting room, not the outdoor observatory.
  ctx.customAnnex=true;
  const az=Z+ad*.509;
  box(0,ah+.089,az,aw+.126,.183,ad+.476,ceiling,'roof');
  cyl(0,ah-.069,az,1.993,1.993,.102,0xd6e8fb,'sky',48);
  for(let j=0;j<=4;j++)ring(0,ah-.145-j*.044,az,1.972+j*.023,.041,0xeceade,'roof',0,HALF,0,48);
  for(let j=-3;j<=3;j++)box(.573*j,ah-.176,az,.063,.075,Math.sqrt(1.943**2-(.573*j)**2)*2,0x63686b,'metal');
  at(0,3.477,az,.231,()=>{
    cyl(0,0,0,.134,.136,3.812,0x264771,'metal',24,0,0,HALF);
    for(const s of sides){
      cyl(s*1.76,0,0,.147,.147,.158,brass,'metal',24,0,0,HALF);
      for(const v of sides)beam([s*1.231,.112,0],[s*1.411,ah-3.589,.827*v],.009,bronze,'metal');
      cyl(s*.812,0,0,.146,.146,.056,brass,'metal',22,0,0,HALF);
    }
    cyl(1.969,0,0,.137,.196,.288,brass,'metal',24,0,0,HALF);
    cyl(-2.019,0,0,.047,.071,.368,brass,'metal',16,0,0,HALF);
    cyl(2.112,0,0,.162,.168,.023,0x3b586f,'metal',20,0,0,HALF);
    k.curve([[-.952,.113,0],[-.811,.308,0],[-.113,.333,0]],.021,brass,'metal');
  });
  for(const t of sides){
    const x=t*2.161;
    box(x,.758,az,1.421,.082,2.861,0xd9a76a,'paleOak');
    for(const s of sides){
      box(x,.367,az+s*1.167,1.169,.735,.167,0xba8551,'wood');
      f.chair(x+t*.939,az+s*.677,-t*HALF,0x942e25);
    }
    block(x+t*.261,az,2.092,2.987);
  }
  a.views(['休息厅',.449,4.84,.052,3.188,-3.129],['望远镜',-.616,Z+.735,.172,3.861,az],
    ['皮沙发',.19,-1.938,3.177,.932,-3.54],['会议室',0,Z+ad-.917,0,2.124,Z+1.8]);
};

// Articulated, interpretive Allosaurus mount. Pairs of attached elements
// share endpoints with the axial skeleton. The downstream tail tapers.
function fossilMount(ctx){
  const {k}=ctx,{at,orb,beam,curve,box,cyl}=k;
  const bone=0x544235,dark=0x3c312a,high=0x695344,iron=0x37302a;
  function limb(a,b,r,c=bone){
    beam(a,b,r,c,'solid');
    for(const p of [a,b])orb(...p,r*1.32,r*1.28,r*1.22,c);
  }
  function axis(u){
    const tail=Math.max(0,-u-.36);
    return [.083*Math.sin(1.813*u)+.058*tail*tail,
      2.704+.171*Math.cos((u-.097)*1.514)-.388*tail+.311*Math.exp(-((u-2.429)**2)*3.892),u];
  }
  for(let j=0;j<=53;j++){
    const u=2.771-j*.148,p=axis(u),q=axis(u-.148);
    const t=Math.min(1,1.197+j*-.0196),r=.128*t;
    beam(p,q,r,bone);
    orb(...p,r*1.343,r*1.11,.071,j%3?bone:dark);
    beam(p,[p[0],p[1]+r*(j<6?1.496:2.946),p[2]-.065],r*.38,high);
    if(j>=24)beam(p,[p[0],p[1]-r*1.937,p[2]-.085],r*.254,high);
    for(const s of sides){
      beam(p,[p[0]+s*r*1.64,p[1]+r*.098,p[2]-.041],r*.314,high);
      if(j>=6&&j<=20){
        const q=(j-6)/14,w=.325+.294*Math.sin(q*PI),depth=.542+.593*Math.sin(PI*q);
        const path=[];
        for(let i=0;i<9;i++){
          const v=i/8;
          path.push([p[0]+s*w*(.23+.807*Math.sin(v*PI*.862)),p[1]-.034-depth*v**1.441,p[2]-.247*v]);
        }
        curve(path,.028*(1.201-q*.393),bone);
      }
    }
  }
  // Skull: separate upper and lower jaw arcs, visible eye and temporal fenestrae.
  at(-.102,2.848,3.159,.163,()=>{
    for(const s of sides){
      const x=.17*s;
      curve([[x,.302,-.427],[x,.363,-.214],[x,.289,.191],[x*.754,.148,.576],[x*.656,-.041,.581],[x,-.044,.061],[x,-.146,-.398],[x,.302,-.427]],.048,bone);
      curve([[x,-.115,-.392],[x,-.322,-.021],[x*.614,-.28,.469],[x*.578,-.216,.529]],.052,high);
      limb([x,.258,-.052],[x,-.027,.109],.049,bone);
      limb([x,.181,.279],[x*.868,.013,.416],.034);
      limb([x,.311,-.344],[x,.026,-.087],.049);
      k.ring(x,.143,-.167,.129,.029,high,'solid',HALF);
      for(let j=0;j<12;j++){
        const z=.012+j*.045;
        cyl(x*(1-j*.025),-.086,z,.022,.005,.101-.026*Math.abs(j-6)/6,0x9b8062,'solid',7);
        cyl(x*(1-j*.025),-.238,z,.006,.018,.061,0x8e785a,'solid',7);
      }
      beam([x,.251,-.393],[-x,.251,-.393],.071,bone);
      beam([x*.652,.096,.556],[-x*.652,.096,.556],.071,high);
    }
  });
  for(const s of sides){
    const hip=[s*.336,2.581,-.179],knee=[s*.453,1.617,.436+s*.237],ankle=[s*.521,.757,-.464+s*.398];
    const foot=[s*.522,.221,-.083+s*.404];
    limb([s*.221,2.718,-.861],[s*.257,2.698,.267],.126);
    limb(hip,[s*.166,1.723,-.932],.073);limb(hip,[s*.191,1.736,.229],.087);
    limb([s*.166,1.723,-.932],[s*.191,1.736,.229],.031);
    limb(hip,knee,.135);limb(knee,ankle,.092);
    limb([knee[0]+s*.128,knee[1],knee[2]],[ankle[0]+s*.07,ankle[1],ankle[2]],.043);
    limb(ankle,foot,.063);
    for(const t of [-1,0,1]){
      const toe=[foot[0]+t*.167,.168,foot[2]+.296-.045*Math.abs(t)];
      limb(foot,toe,.039);limb(toe,[toe[0]+t*.084,.143,toe[2]+.173],.031,dark);
    }
    const shoulder=[s*.402,2.448,1.547],elbow=[s*.574,2.051,1.427],wrist=[s*.491,1.971,1.903];
    limb([s*.449,2.533,.916],shoulder,.072);
    limb(shoulder,elbow,.065);limb(elbow,wrist,.041);
    for(let i=-1;i<=1;i++)curve([wrist,[s*(.456+i*.078),1.927,2.133],[s*(.453+i*.084),1.807,2.163]],.021,dark);
  }
  for(const z of [-3.467,-.117,1.726,3.142]){
    const [x,y]=axis(z);
    cyl(x,y*.503,z,.019,.02,y-.016,iron,'metal',7);box(x,.129,z,.197,.027,.184,iron,'metal');
  }
}
STUDY_BUILDERS.guyot=function guyot(ctx){
  const {a,k,info,block,f}=ctx,{w,d,h}=info,{W,Z}=a;
  const {at,box,cyl,beam}=k,wood=0x4f3126,rail=0x353439,stone=0xd1c6ae,y=4.349;
  ctx.lightRig=[.938,.694,.78,.567];ctx.fov=64;
  a.slab(0xc9bca8,'terrazzo',0xf0e8db,stone);
  ctx.reflect(0,.007,0,w,d,[0,1,0],.147,2.346);
  a.sidesAt(s=>{
    a.baysAt(6,d,(u,b,j)=>{
      for(const h of [.427,4.636])a.windowGrid(u,h,.077,b-.177,3.287,3,2,wood,j,.062,0xc1c6cc);
      box(u+b/2,4.132,1.363,.49,8.302,.592,stone,'roof');
      block(s*(W-1.363),s*(u+b/2),.59,.527);
      for(let j=0;j<3;j++)box(u+b*.5,7.875+j*.116,1.372,.667+.156*j,.126,.771+j*.119,0xdbd4c6,'roof');
    });
    box(0,y-.172,.955,d,.344,1.948,wood,'wood');
    at(-s*1.062,0,0,0,()=>a.railing(d-2.153,y,1.858,rail));
    for(const u of [0,1,2,3])box(0,.014,2.988+.165*u,d,.012,.063,0x6f6558,'solid');
  });
  box(0,y-.169,Z-1.263,w-3.512,.338,2.162,wood,'wood');
  a.railing(w-3.682,y,Z-2.248,rail);
  for(let j=-3;j<=3;j++){
    const z=j*3.027;
    box(0,h-.179,z,w,.346,.472,0xe2d8c9,'roof');
    for(const s of sides)ribbonLight(ctx,s*2.384,h-.183,z+1.211,2.436);
  }
  for(const s of sides){
    const x=s*3.722;
    f.picture(x,2.788,-Z+.283,2.939,2.248,2+s,'landscape');
    box(x,.578,-Z+.847,2.967,1.156,1.072,wood,'wood');
    box(x,1.789,-Z+.798,2.858,1.279,.88,0xa4c9ce,'glass');
    for(let j=-2;j<=2;j++)k.orb(x+j*.46,1.393,-Z+.767,.18,.246,.19,j%2?0x85674d:0x6c7572,'leaf');
    block(x,-Z+.774,3.06,1.326);
  }
  box(0,.052,-.59,3.688,.104,11.225,0x978670,'stone');
  // Low glass perimeter with semicircular ends.
  const z1=-4.889,z2=3.436,r=1.933;
  for(const s of sides){
    const path=[];
    for(let j=0;j<=10;j++){
      const t=PI*j/10;
      path.push([Math.cos(t)*r,(s<0?z1:z2)+s*Math.sin(t)*r]);
    }
    for(let j=1;j<=9;j++)path.push([-r,(s<0?z1:z2)-s*j*(z2-z1)/9]);
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[a,b]=path[j];
      const angle=Math.atan2(z-b,a-x),len=Math.hypot(a-x,b-z);
      const sx=j>10&&s>0?-1:1;
      at(sx*(x+a)/2,0,(z+b)/2,sx===1?angle:PI-angle,()=>{
        box(0,.117,0,len+.018,.234,.117,wood,'wood');
        box(0,.612,0,len,.781,.024,0xb3c1bc,'glass');
        box(0,1.046,0,len+.033,.077,.09,wood,'wood');
        box(-len*.497,.604,0,.047,.922,.058,rail,'metal');
      });
    }
  }
  block(0,(z1+z2)/2,r*2+.07,z2-z1+r*2+.057);
  fossilMount(ctx);
  // Posts occupy the inward edge. The loop follows the clear outer strip.
  const x=W-.713,z=Z-1.195;
  // Between the columns, visitors can step up to the rail for a clear view.
  const bays=[];
  a.baysAt(6,d,(cz,len)=>{for(const s of sides)bays.push([s*(W-1.041),cz,1.391,len-.819]);});
  a.simpleDeck('标本楼廊',y,[[x,0,.791,d-.961],[-x,0,.791,d-.961],[0,z,w-.747,1.593],...bays],[
    ['俯瞰',0,z-.401,0,1.537,.712],['骨架',W-1.308,1.821,0,2.389,-.64],
    ['方柱',-x,5.401,4.961,6.691,-1.773],['背面',-x,-6.855,0,1.484,-1.285],['尾椎',W-1.278,-5.364,.864,1.431,-4.001]
  ]);
  a.views(['展厅',-3.875,6.214,.492,2.448,-.545],['头骨',-.813,5.971,0,2.767,3.324],
    ['肋骨',3.336,1.874,0,2.221,.649],null,['尾椎',2.962,-6.677,.646,1.55,-3.174]);
};
