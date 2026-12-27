function collegeCommons(ctx,stone){
  const {a,info,k,block,f}=ctx,{W,Z}=a,{h,w,d}=info;
  const charcoal=0x383330,white=0xe4e1d6,iron=0x3c3d43;
  const {box,at,cyl,plane,rounded,beam}=k;
  ctx.fov=63;ctx.lightRig=[1.062,.314,.592,.623];
  a.slab(0xbcb3a4,'terrazzo',0xe7e2d7,white);
  ctx.reflect(0,.006,0,w,d,[0,1,0],.123,2.441);
  for(const s of sides){
    box(s*(W-1.021),h-.203,0,2.074,.409,d,white,'roof');
    ribbonLight(ctx,s*(W-2.094),h-.244,0,d-.159,HALF,.124);
    box(s*(W-.036),.974,0,.103,.073,d,0x453329,'wood');
    box(s*(W-.048),.114,0,.114,.228,d,0x493629,'wood');
    for(let j=0;j<4;j++){
      const z=(j-1.5)*3.179;
      box(s*(W-.096),2.187,z,.144,.695,.371,iron,'metal');
      box(s*(W-.187),2.186,z,.045,.615,.291,0xf9f7ee,'lit');
      a.lightCard(s*(W-.227),2.267,z,1.954,2.147,0xfffff6,0,-s*HALF,.276);
      cyl(s*(W-.898),h-.401,z,.094,.096,.05,0xfff6e5,'lit');
    }
  }
  const wallKey=stone?'ashlar':'collegeBrick';
  if(!stone){
    const m=k.finish(wallKey);m.userData.scan=['brick',2.048,1.789,.028];
    localShader(m,'collegeBrick',`diffuseColor.rgb*=.85+.24*atlasNoise(surf*11.);`);
  }
  box(0,h/2,-Z+.09,w,h,.18,stone?0x948575:0x944e3a,wallKey);
  for(const s of sides)box(s*(W-.109),h/2,-Z+1.164,.218,h,2.328,stone?0x948575:0x944e3a,wallKey);
  if(stone){
    box(0,.637,-Z+.231,2.679,1.274,.119,0x282323,'lining');
    box(0,1.393,-Z+.271,2.951,.229,.221,0x473728,'wood');
    for(const t of sides)box(t*1.487,.657,-Z+.284,.262,1.314,.236,0x695344,'stone');
    block(0,-Z+.268,3.245,.54);
    modernSofa(ctx,-2.057,-2.707,3.147,-HALF,0x2b3e57);
    modernSofa(ctx,-3.361,.031,2.827,HALF,0x293d5d);
    f.table(-3.042,3.576,1.231,2.1,'coffee');
    // Eight removable rods, opposing keepers and two attacking lines.
    at(1.632,0,-2.548,.121,()=>{
      box(0,.813,0,1.025,.224,1.772,0xe7e6e1,'roof');
      box(0,.933,0,.944,.021,1.638,0x546f53);
      for(const s of sides){
        box(.487*s,.955,0,.067,.293,1.776,0xebe9dd,'solid');
        box(0,.951,.864*s,.99,.287,.067,0xd7d6d1);
        box(0,.934,.822*s,.355,.131,.033,0x25272b);
        for(const t of sides)box(.424*s,.373,t*.703,.093,.746,.114,iron,'metal');
      }
      box(0,.948,0,.893,.007,.012,0xf6f5d9);
      k.ring(0,.95,0,.136,.009,0xf0eee2,'solid',0,HALF,0,14);
      for(let i=0;i<8;i++){
        const side=[1,1,-1,1,-1,1,-1,-1][i],n=[1,2,3,5,5,3,2,1][i],z=(i-3.5)*.197;
        cyl(0,1.061,z,.011,.011,1.408,0x77777a,'metal',8,0,0,HALF);
        cyl(.637*side,1.061,z,.032,.029,.18,iron,'metal',10,0,0,HALF);
        for(let j=0;j<n;j++){
          const x=((j+.5)/n-.5)*.787,c=side>0?0x1a1d1b:0xd7a124;
          box(x,1.037,z,.051,.13,.038,c);k.orb(x,1.122,z,.027,.031,.027,c);
        }
      }
      k.orb(-.227,.973,.325,.024,.024,.024,0xf4eadb);
      k.shadow(0,0,2.233,3.217);
    });
    block(1.632,-2.548,1.461,1.794,.121);
    for(const z of [-4.856,1.869,4.211]){
      f.table(3.653,z,.782,1.372,'blank',0,false);
      f.chair(2.926,z,HALF,0x252b2e);
      block(2.926,z,.542,.583);
    }
    a.views(['公共厅',.271,3.518,.129,1.299,-4.611],['桌上足球',.189,-1.683,1.632,.936,-2.458],
      ['石墙',1.463,-4.532,.074,1.36,-Z],['茶水间',-.64,Z+info.ad-.875,3.586,1.303,Z+1.546]);
  }else{
    lectureDisplay(ctx,.023,2.179,-Z+.317,2.724);
    for(const s of sides)for(let j=0;j<3;j++){
      const z=j*4.209-4.363,x=s*2.494;
      at(x,0,z,0,()=>{
        box(0,.744,0,2.193,.071,1.087,0xcabcaa,'roof');
        box(0,.701,0,2.24,.051,1.139,0x673923,'wood');
        for(const t of sides){
          box(t*.886,.363,0,.073,.693,.093,0x777474,'metal');
          box(t*.886,.046,0,.082,.075,.926,0x575655,'metal');
          for(const v of sides)at(t*.498,0,v*.861,v===1?PI:0,()=>{
            rounded(0,.443,0,.532,.071,.456,0x686c72,'solid',.14);
            box(0,.714,-.218,.497,.386,.041,0x757880,'solid',0,-.148);
            for(let l=-4;l<=4;l++)for(let p=0;p<4;p++)
              box(l*.046,.616+p*.055,-.222-.0072*(p-2),.021,.026,.046,0x4f525a);
            for(const u of sides)for(const t of sides)beam([u*.256,.03,.244*t],[u*.201,.416,t*.168],.014,0x505158,'metal');
          });
        }
        k.shadow(0,0,3.711,3.543);
        if(s<0&&j===1)f.book(0,.784,.173,.146,true);
      });
      block(x,z,2.361,2.299);
    }
    a.views(['自习室',.169,5.827,-.568,1.6,-5.154],['自习桌',-.398,1.553,-2.61,.855,-.32],
      ['砖墙',1.631,-2.548,.335,2.062,-Z],['茶水间',-.575,Z+info.ad-.899,3.412,1.529,Z+1.847]);
  }
  teaRoom(ctx,true);
}
STUDY_BUILDERS.blair=ctx=>collegeCommons(ctx,false);
STUDY_BUILDERS.holder=ctx=>collegeCommons(ctx,true);

STUDY_BUILDERS.clio=function clio(ctx){
  const {a,k,f,info,block}=ctx,{w,d,h,aw,ad}=info,{W,Z}=a;
  const {box,cyl,at,ring,orb}=k,trim=0xf3ecd9,base=0xd5ccba;
  ctx.fov=57;ctx.lightRig=[1.234,.481,.626,.692];
  a.slab(0x888473,'rug',0xeae4d6,0xd5cbb5);
  function pilasters(span,n,rear){
    a.cornice(0,h-.211,.037,span,.54,trim,'roof',1.778);
    if(!rear)box(0,.209,.097,span,.418,.207,base,'roof');
    for(let j=0;j<=n;j++){
      const u=span*(j/n-.5);
      if(rear&&Math.abs(u)<2.244)continue;
      cyl(u,(h-.77)*.5,.286,.189,.227,h-.766,trim,'roof',18);
      for(const y of [.142,.361,h-.913,h-.724])
        cyl(u,y,.278,.278,.29,.154,base,'roof',22);
      for(const y of [.129,h-.601])box(u,y,.282,.696,.216,.693,trim,'roof');
      for(const s of sides)ring(u+.187*s,h-.873,.456,.121,.036,trim,'roof',0,0,0,20);
    }
  }
  a.sidesAt(()=>pilasters(d,6,false));a.ends(s=>pilasters(w,4,s>0));
  // Elliptical luminous ceiling with an ornamental surround.
  for(let i=0;i<4;i++){
    const radius=4.213+i*.141;
    const geo=new THREE.TorusGeometry(radius,i===1?.082:.048,8,80);geo.scale(1,1.556,1);
    k.raw(geo,new THREE.MeshStandardMaterial({color:i===1?0xbaad95:0xf6eacf}),0,h-.186-.042*i,0,0,HALF);
  }
  const disc=new THREE.CircleGeometry(4.21,80);disc.scale(1,1.555,1);
  k.raw(disc,new THREE.MeshBasicMaterial({color:0xfff8dc,toneMapped:false}),0,h-.157,0,0,HALF);
  for(const u of [-1,1])for(let j=-1;j<=1;j++){
    const z=2.141*j;
    a.wing(2.647*u,z,-u*HALF,j===0?0x786c67:0x584452,1.177);
    a.wing(1.287*u,z,u*HALF,0x726061,1.156);
    if(j!==1){
      k.box(u*1.897,.433,z+1.013,1.557,.093,.599,0xac7947,'paleOak');
      for(const v of sides)box(u*1.897+v*.659,.208,z+1.013,.095,.416,.468,0x634631,'wood');
      block(u*1.897,z+1.013,1.572,.634);
    }
  }
  modernSofa(ctx,-2.395,5.392,2.571,PI,0x414855);
  for(const u of [-1,1])f.table(u*2.023,-5.449,1.168,2.414,'blank',HALF,true);
  box(0,.508,-Z+1.182,4.081,1.021,.827,0xb47e43,'paleOak');
  box(0,1.059,-Z+1.179,4.279,.112,1.036,0x482c20,'wood');
  block(0,-Z+1.182,4.33,1.056);
  ctx.customAnnex=true;
  for(const s of sides)at(s*(aw/2-.331),0,Z+ad/2,-s*HALF,()=>{
    a.panels(ad,0,1.363,6,0x5d361e,0x87523b);
    a.cornice(0,2.815,0,ad,.194,0x6c462d,'wood');
    f.picture(0,2.101,.176,1.981,1.158,3+s,'landscape');
  });
  a.views(['柱廊',.814,7.711,-.995,2.977,-5.212],['椭圆顶',0,2.877,0,h,-.894],['会客区',-4.279,2.647,-1.684,1.053,-.094]);
};
STUDY_BUILDERS.whig=function whig(ctx){
  const {k,info,a,block,f}=ctx,{w,d,h,ad}=info,{W,Z}=a;
  const {box,cyl,at,rounded}=k,navy=0x273544,white=0xeee9de;
  a.slab(0x777974,'rug',0xeae7e1,white);
  ctx.lightRig=[1.101,.486,.862,.487];ctx.fov=61;
  const y=3.532,zz=Z-1.497;
  box(0,y-.19,zz,w,.38,2.982,white,'roof');
  a.railing(w-.46,y,Z-2.921,0x657275,false,true);
  for(let j=-2;j<=2;j++){
    const x=j*2.385;
    for(let i=-2;i<=2;i++){
      const z=i*3.507;
      cyl(x,h-.091,z,.098,.098,.09,0xfff4df,'lit');
      a.lightCard(x,h-.147,z,.864,.917,0xffe0a4,HALF);
    }
    box(x,h-.163,0,.168,.31,d,white,'roof');
  }
  for(const s of sides){
    at(s*W,0,0,-s*HALF,()=>{
      if(s<0)for(let j=0;j<4;j++)gildedFrame(ctx,(j-1.5)*3.261,3.042,.163,1.861,2.598,j);
      else a.windowGrid(0,.696,.08,d-4.146,2.266,11,1,0x727478,2);
      box(0,.128,.03,d,.256,.151,0x8b815f,'solid');
    });
    const x=4.759*s;
    for(const yy of [0,y]){
      box(x,yy+1.211,Z-.316,1.285,2.422,.131,s===1?0xc76438:0xe0b836,'solid');
      box(x+.492,yy+1.121,Z-.406,.153,.027,.064,bronze,'metal');
    }
    cyl(s*4.023,y/2,Z-2.724,.224,.221,y,white,'wall',18);
    block(s*4.023,Z-2.724,.525,.536);
    for(let j=0;j<10;j++){
      const z=-4.118+.991*j;
      for(let i=0;i<6;i++){
        const u=s*(1.039+.638*i);
        at(u,0,z,PI,()=>{
          rounded(0,.446,0,.491,.094,.422,navy,'fabric',.148);
          rounded(0,.713,-.224,.513,.406,.077,navy,'fabric',.094,0,-.106);
          for(const t of sides){
            box(t*.211,.229,.168,.023,.464,.026,ironGray,'metal');
            box(t*.211,.37,-.19,.026,.75,.027,ironGray,'metal',0,-.076);
          }
        });
      }
      block(s*2.624,z,3.945,.618);
    }
  }
  box(0,.131,-Z+1.436,w-1.56,.262,2.812,0xa87038,'boards');
  box(0,.776,-Z+2.317,3.155,1.062,.726,0xa06635,'wood');
  box(0,1.332,-Z+2.325,3.232,.094,.782,0x463326,'wood');
  block(0,-Z+1.441,w-1.557,2.977);
  lectureDisplay(ctx,0,3.531,-Z+.254,6.323);
  a.simpleDeck('议事厅楼廊',y,[[0,zz,w-.632,2.306]],[
    ['俯瞰',0,zz-.822,0,1.436,-.853],['左侧',-3.678,zz-.706,.127,1.397,-6.376],['高窗',2.619,zz-.752,W,1.971,-.195],
    ['画框',-4.166,zz,-W,3.037,2.791],['讲台',.775,zz-.509,0,2.336,-Z+.309]
  ]);
  ctx.customAnnex=true;
  for(const t of sides){
    readingTable(ctx,t*2.336,Z+ad*.513,3.247,1.165,3,HALF);
    at(t*(info.aw/2-.411),0,Z+ad*.517,-t*HALF,()=>gildedFrame(ctx,0,2.168,.042,1.162,1.535,3+t));
  }
  a.views(['议事厅',.081,5.984,0,2.093,-6.788],['讲台',1.818,-5.219,0,2.338,-Z],
    ['画像',-5.721,2.923,-W,3.051,1.631],null,['楼廊',.614,-5.541,-.552,2.749,Z]);
};
const ironGray=0x393a3c;
