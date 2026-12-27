// Public upper viewpoints are scenic galleries, never claims about a real
// floor number. The dimensions match the rendered decks and guard rails.
function upperGalleries(ctx) {
  const {info,k,wood,dark,f}=ctx,{w,d,h,type}=info;
  const {box,cyl,ring,at}=k,W=w/2,Z=d/2;
  const upper=[];
  function add(name,y,zones,targets,rule=null,loop=null){
    const safe=(x,z,padding=.288)=>{
      if(!Number.isFinite(x)||!Number.isFinite(z))return false;
      if(rule)return rule(x,z,padding);
      return zones.some(([cx,cz,sx,sz])=>Math.abs(x-cx)<=sx/2-padding&&Math.abs(z-cz)<=sz/2-padding);
    };
    const stops=targets.map(([label,x,z,tx,ty,tz])=>({
      label,x,z,yaw:Math.atan2(tx-x,z-tz),
      pitch:clamp(Math.atan2(ty-y-1.61,Math.max(.1,Math.hypot(tx-x,tz-z))),-1.35,1.416)
    }));
    if(stops.some(p=>!safe(p.x,p.z)))throw Error('Unsafe gallery viewpoint '+info.id);
    upper.push({name,y,zones,stops,free:safe,loop});
  }
  function balustrade(width,y,z,c=dark) {
    const n=Math.ceil(width/.226);
    box(0,y+1.049,z,width,.105,.122,c,'wood');
    box(0,y+.12,z,width,.069,.098,wood,'wood');
    for(let j=0;j<=n;j++){
      const x=width*(j/n-.5),r=j%6===0?.106:.038;
      box(x,y+.555,z,r,.979,r,c,'wood');
      if(j%6===0)box(x,y+1.103,z,.121,.045,.121,brass,'metal');
    }
  }
  if(type==='library'){
    const y=3.819,z=Z-1.071,x=W-.981;
    box(0,y-.119,z,w-.266,.238,1.921,wood,'wood');
    box(0,y-.206,z-.92,w-.202,.161,.163,brass,'metal');
    balustrade(w-3.524,y,z-.882);
    for(const a of sides){
      const px=(W-2.097)*a;
      f.picture(px,5.893,Z-.361,1.473,1.832,a+2,'landscape',PI);
      if(info.featured)f.plaque(px,4.764,Z-.362,1.332,'COLLECTIONS',a<0?'WEST':'EAST',PI);
      for(let j=0;j<info.bays;j++){
        const p=-Z+(j+.5)*d/info.bays;
        for(let t=0;t<4;t++)box(a*(W-1.681),y+.589,p+.186*(t-1.5),.09,.69,.077,brass,'metal');
      }
    }
    // The rear crosswalk joins both side galleries and overlooks the reading tables.
    add('阅览高廊',y,[[x,0,1.388,d-1.008],[-x,0,1.388,d-1.008],[0,z,w-.686,1.579]],[
      ['俯瞰',0,z-.38,0,1.29,-1.4],['西廊',-x,d*.182,0,1.462,-d*.159],['东廊',x,d*.222,-1,1.113,-d*.077],
      ['书墙',-x,-Z+1.391,0,2.162,d*.096],['吊灯',x,-d*.192,0,4.51,1.861]
    ]);
  }
  if(type==='chemistry'||type==='science'){
    const shore=W-1.156;
    for(const j of [0,1]){
      const z=d*(j?.339:-.27),y=h*(j?.675:.345)+.172;
      const bay=d/info.bays;
      add(j?'高层连桥':'中层连桥',y,[[shore,0,1.771,d-.92],[-shore,0,1.771,d-.92],[0,z,w-.918,1.763]],[
        ['桥心',0,z+(info.study?(j?-.548:.548):0),0,h*(info.study?.room==='frick'?.404:.461),-.277],['西廊',-shore,-d/2+1.5*bay,0,h*.432,-.28],
        ['东廊',shore,d/2-1.5*bay,0,h*.436,-.281],['俯瞰',-2.375,z,.051,0,0],['采光顶',shore,-d/2+2.5*bay,-1,h,3.613]
      ]);
      // The suspended centre exhibit can intersect the gallery plane.
      upper.at(-1).voidPoint=[w*.193,0];
    }
  }
  if(type==='rotunda'){
    const r=w*.494,inner=r-1.308,outer=r-.291,mid=(inner+outer)/2;
    const test=(x,z,pad)=>{const t=Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))/Math.SQRT2);return t<=outer-pad&&t>=inner+pad;};
    add('八角环廊',3.782,[],[
      ['俯瞰',0,mid-.147,0,1.914,-2.519],['穹顶',-mid,0,0,h,0],['彩窗',mid,0,-r*.621,6.128,-r*.683],
      [info.study?'扇窗':'吊灯',0,-mid,0,info.study?8.429:5.832,info.study?r:0],['转角',mid*.62,mid*.78,0,2.011,0]
    ],test,[inner,outer]);
  }
  if(['chapel','theater','concert'].includes(type)){
    const chapel=type==='chapel',y=chapel?5.28:Math.min(h*.555,5.16);
    // Keep enough room over the door and let the nave columns define the span.
    const width=chapel?w*.516:w*.849,length=chapel?3.647:4.08,center=Z-length/2;
    box(0,y-.18,center,width,.36,length,dark,'wood');
    box(0,y-.122,center-length/2,width+.058,.175,.149,brass,'metal');
    box(0,y-.349,center-length/2,width+.129,.161,.21,wood,'wood');
    balustrade(width,y,center-length/2+.081);
    for(const a of sides){
      at(a*(width/2-.057),0,center,HALF,()=>balustrade(length,y,0));
      for(let j=0;j<3;j++)k.beam([a*width*(.238+j*.101),y-1.241,Z-.169],[a*width*(.238+j*.101),y-.309,Z-length+.43],.108,wood,'wood');
    }
    const v=width*.32,zz=Z-length+.826;
    add(chapel?'中殿楼廊':'楼座',y,[[0,center,width-.409,length-.467]],[
      ['俯瞰',0,zz,0,2.215,-d*.176],['左侧',-v,zz,.761,1.925,-d*.291],
      ['右侧',v,zz,-1.152,1.554,-d*.337],[chapel?'拱顶':'灯架',.233,center,0,h-.26,0],
      [chapel?(info.study?'东窗':'玫瑰窗'):'舞台',1.432,zz,0,chapel?h*.7:2.521,-Z]
    ]);
  }
  return upper;
}
